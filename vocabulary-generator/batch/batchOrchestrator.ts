import pLimit from 'p-limit';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs/promises';
import { 
  BatchGenerationRequest, 
  BatchGenerationResult, 
  BatchGenerationOptions,
  GenerationSuccess,
  GenerationFailure,
  VocabularyBatchItem,
  ProgressCallback
} from './batchTypes';
import { ProgressTracker } from './progressTracker';
import { withRetry, withTimeout, createFailureRecord, getErrorStage } from './errorHandler';
import { orchestrator } from '../orchestrator';
import { fileManager } from '../utils/fileManager';

const DEFAULT_OPTIONS: BatchGenerationOptions = {
  maxConcurrent: 3, // Reduced to avoid overwhelming the API
  retryAttempts: 3,
  retryDelay: 10000, // 10 seconds between retries
  timeout: 480000, // 8 minutes per word
  saveIncremental: true
};

export class BatchOrchestrator {
  private options: BatchGenerationOptions;
  private progressTracker?: ProgressTracker;
  private successful: GenerationSuccess[] = [];
  private failed: GenerationFailure[] = [];
  
  constructor(options: Partial<BatchGenerationOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async generateBatch(
    request: BatchGenerationRequest
  ): Promise<BatchGenerationResult> {
    const batchId = request.batchId || `batch-${Date.now()}-${uuidv4().slice(0, 8)}`;
    const items = request.words.map(word => ({
      ...word,
      id: word.id || uuidv4()
    }));
    
    // Initialize progress tracker
    this.progressTracker = new ProgressTracker(batchId, items);
    
    // Report initial progress
    this.reportProgress();
    
    // Create batch output directory
    const batchDir = await this.createBatchDirectory(batchId);
    
    // Create concurrency limiter
    const limit = pLimit(request.maxConcurrent || this.options.maxConcurrent);
    
    // Process all words with controlled concurrency and staggered starts
    const promises = items.map((item, index) => 
      limit(async () => {
        // Stagger the start of each word by 2 seconds to avoid API overload
        if (index > 0) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        return this.processItem(item, batchDir);
      })
    );
    
    // Wait for all to complete
    await Promise.allSettled(promises);
    
    // Generate summary
    const summary = this.progressTracker.getSummary(this.successful, this.failed);
    
    // Save summary
    await this.saveBatchSummary(batchDir, summary);
    
    return {
      successful: this.successful,
      failed: this.failed,
      summary
    };
  }

  private async processItem(
    item: VocabularyBatchItem,
    batchDir: string
  ): Promise<void> {
    const startTime = Date.now();
    this.progressTracker!.startItem(item.id);
    this.reportProgress();
    
    try {
      // Generate with retry logic
      const lesson = await withRetry(
        () => withTimeout(
          orchestrator.generateVocabularyLesson({
            word: item.word,
            gradeLevel: item.gradeLevel,
            tier: item.tier
          }),
          this.options.timeout,
          `Generation timeout for word: ${item.word}`
        ),
        {
          maxAttempts: this.options.retryAttempts,
          delay: this.options.retryDelay,
          onRetry: (attempt, error) => {
            console.log(`Retry attempt ${attempt} for word "${item.word}":`, error.message);
          }
        }
      );
      
      // Validate the lesson response
      if (!lesson || !lesson.lesson || !lesson.lesson.id) {
        throw new Error('Invalid lesson response: missing lesson data');
      }
      
      // Save to batch directory
      if (this.options.saveIncremental) {
        await this.saveLessonToBatch(lesson.lesson, item.gradeLevel, batchDir);
      }
      
      // Record success
      const duration = Date.now() - startTime;
      this.successful.push({
        item,
        lesson: lesson.lesson,
        duration,
        retries: 0 // TODO: Track actual retries
      });
      
      this.progressTracker!.completeItem(item.id, duration, item.gradeLevel);
      console.log(`✓ Generated lesson for "${item.word}" (${Math.round(duration / 1000)}s)`);
      
    } catch (error: any) {
      // Record failure
      const stage = getErrorStage(error);
      this.failed.push(createFailureRecord(item, error, stage, this.options.retryAttempts));
      
      this.progressTracker!.failItem(item.id, item.gradeLevel);
      console.error(`✗ Failed to generate lesson for "${item.word}":`, error.message);
    }
    
    this.reportProgress();
  }

  private reportProgress(): void {
    if (!this.progressTracker || !this.options.progressCallback) return;
    
    const progress = this.progressTracker.getProgress();
    this.options.progressCallback(progress);
  }

  private async createBatchDirectory(batchId: string): Promise<string> {
    const batchDir = path.join(
      process.cwd(),
      'src/app/data/vocabulary-lessons',
      batchId
    );
    
    await fs.mkdir(batchDir, { recursive: true });
    return batchDir;
  }

  private async saveLessonToBatch(
    lesson: any,
    gradeLevel: number,
    batchDir: string
  ): Promise<void> {
    const gradeDir = path.join(batchDir, `grade-${gradeLevel}`);
    await fs.mkdir(gradeDir, { recursive: true });
    
    const lessonPath = path.join(gradeDir, `${lesson.id}.json`);
    await fs.writeFile(lessonPath, JSON.stringify(lesson, null, 2));
  }

  private async saveBatchSummary(
    batchDir: string,
    summary: any
  ): Promise<void> {
    const summaryPath = path.join(batchDir, 'batch-summary.json');
    const detailedSummary = {
      ...summary,
      successful: this.successful.map(s => ({
        word: s.item.word,
        gradeLevel: s.item.gradeLevel,
        duration: s.duration,
        lessonId: s.lesson.id
      })),
      failed: this.failed.map(f => ({
        word: f.item.word,
        gradeLevel: f.item.gradeLevel,
        error: f.error,
        stage: f.stage
      }))
    };
    
    await fs.writeFile(summaryPath, JSON.stringify(detailedSummary, null, 2));
  }
}

export const batchOrchestrator = new BatchOrchestrator();

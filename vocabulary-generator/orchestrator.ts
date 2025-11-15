import { 
  VocabularyLessonRequest, 
  GenerationResult, 
  GenerationStatus,
  VocabularyLesson,
  LessonEvaluation 
} from './types';
import { 
  VocabularyLessonRequestSchema, 
  OrchestratorResponseSchema 
} from './schemas';
import { sourceContextService } from './sourceContextService';
import { planningService } from './planningService';
import { generationService } from './generationService';
import { evaluationService } from './evaluationService';
import { remediationService } from './remediationService';

export class VocabularyLessonOrchestrator {
  private statusMap = new Map<string, GenerationStatus>();
  
  async generateVocabularyLesson(request: VocabularyLessonRequest): Promise<GenerationResult> {
    // Validate the input request
    const validatedRequest = VocabularyLessonRequestSchema.parse(request);
    const lessonId = `vocabulary-${validatedRequest.word.toLowerCase().replace(/\s+/g, '-')}`;
    
    // Initialize status
    this.updateStatus(lessonId, 'retrieving_context', 10, 'Finding source context...');
    
    try {
      // Stage 0: Retrieve source context
      console.log('\n=== Stage 0: Source Context Retrieval ===');
      const sourceContext = await sourceContextService.findContext(
        validatedRequest.word, 
        validatedRequest.gradeLevel
      );
      console.log(`Selected context: "${sourceContext.selectedContext.text}"`);
      
      // Stage 1: Create lesson plan
      this.updateStatus(lessonId, 'planning', 25, 'Creating lesson plan...');
      console.log('\n=== Stage 1: Planning ===');
      const plan = await planningService.createPlan(validatedRequest, sourceContext);
      console.log(`Plan created with logical structure: ${plan.coreMeaning.logicalStructure}`);
      
      // Stage 2: Generate initial lesson
      this.updateStatus(lessonId, 'generating', 50, 'Generating lesson script...');
      console.log('\n=== Stage 2: Generation ===');
      let lesson = await generationService.generateLesson(plan);
      console.log(`Generated lesson with ${lesson.steps.length} steps`);
      
      // Stage 3-4: Evaluation and remediation loop
      let evaluation: LessonEvaluation;
      let attempts = 0;
      const remediationNotes: string[] = [];
      
      do {
        // Evaluate
        this.updateStatus(
          lessonId, 
          'evaluating', 
          70 + (attempts * 5), 
          `Evaluating lesson quality${attempts > 0 ? ` (attempt ${attempts + 1})` : ''}...`
        );
        console.log(`\n=== Stage 3: Evaluation (Attempt ${attempts + 1}) ===`);
        evaluation = await evaluationService.evaluate(lesson, validatedRequest.gradeLevel);
        
        if (!evaluation.overallPass && attempts < 3) {
          // Remediate
          this.updateStatus(
            lessonId, 
            'remediating', 
            75 + (attempts * 5), 
            `Improving lesson based on evaluation feedback...`
          );
          console.log(`\n=== Stage 4: Remediation (Attempt ${attempts + 1}) ===`);
          
          const remediation = await remediationService.improve({
            lesson,
            evaluation,
            attemptNumber: attempts + 1
          });
          
          remediationNotes.push(...remediation.remediationNotes);
          
          if (remediation.success && remediation.improvedLesson) {
            lesson = remediation.improvedLesson;
            attempts++;
            console.log('Remediation successful, re-evaluating...');
          } else {
            console.log('Remediation failed, stopping attempts');
            break;
          }
        } else if (evaluation.overallPass) {
          console.log('Lesson passed all evaluation criteria!');
          break;
        }
      } while (!evaluation.overallPass && attempts < 3);
      
      // Final status
      this.updateStatus(lessonId, 'complete', 100, 'Lesson generation complete');
      
      // Log final results
      console.log('\n=== Final Results ===');
      console.log(`Overall Pass: ${evaluation.overallPass}`);
      console.log(`Remediation Attempts: ${attempts}`);
      if (!evaluation.overallPass) {
        console.log('Failed Categories:', evaluation.failureReasons.map(f => f.category).join(', '));
      }
      
      return {
        success: true,
        lessonId,
        lesson,
        plan,
        sourceContext,
        evaluation,
        remediationAttempts: attempts,
        remediationNotes
      };
      
    } catch (error) {
      console.error('Error in lesson generation:', error);
      this.updateStatus(
        lessonId, 
        'error', 
        0, 
        error instanceof Error ? error.message : 'Unknown error'
      );
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
  
  private updateStatus(
    lessonId: string, 
    status: GenerationStatus['status'], 
    progress: number, 
    currentStage: string
  ): void {
    this.statusMap.set(lessonId, {
      lessonId,
      status,
      progress,
      currentStage,
      error: status === 'error' ? currentStage : undefined
    });
  }
  
  getStatus(lessonId: string): GenerationStatus | null {
    return this.statusMap.get(lessonId) || null;
  }
  
  // Generate multiple lessons in batch
  async generateBatch(requests: VocabularyLessonRequest[]): Promise<GenerationResult[]> {
    console.log(`\nGenerating batch of ${requests.length} vocabulary lessons...`);
    
    // Process in parallel with concurrency limit
    const concurrency = 3; // Process 3 at a time to avoid rate limits
    const results: GenerationResult[] = [];
    
    for (let i = 0; i < requests.length; i += concurrency) {
      const batch = requests.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map(req => this.generateVocabularyLesson(req))
      );
      results.push(...batchResults);
      
      // Add delay between batches to avoid rate limits
      if (i + concurrency < requests.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    return results;
  }
}

export const orchestrator = new VocabularyLessonOrchestrator();

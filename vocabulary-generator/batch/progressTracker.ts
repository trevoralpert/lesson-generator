import { BatchProgress, BatchSummary, GenerationSuccess, GenerationFailure, VocabularyBatchItem } from './batchTypes';

export class ProgressTracker {
  private startTime: Date;
  private completed: Set<string> = new Set();
  private failed: Set<string> = new Set();
  private inProgress: Set<string> = new Set();
  private durations: number[] = [];
  private byGradeLevel: Record<number, { total: number; success: number; failed: number }> = {};

  constructor(
    private batchId: string,
    private items: VocabularyBatchItem[]
  ) {
    this.startTime = new Date();
    
    // Initialize grade level tracking
    items.forEach(item => {
      if (!this.byGradeLevel[item.gradeLevel]) {
        this.byGradeLevel[item.gradeLevel] = { total: 0, success: 0, failed: 0 };
      }
      this.byGradeLevel[item.gradeLevel].total++;
    });
  }

  startItem(itemId: string): void {
    this.inProgress.add(itemId);
  }

  completeItem(itemId: string, duration: number, gradeLevel: number): void {
    this.inProgress.delete(itemId);
    this.completed.add(itemId);
    this.durations.push(duration);
    this.byGradeLevel[gradeLevel].success++;
  }

  failItem(itemId: string, gradeLevel: number): void {
    this.inProgress.delete(itemId);
    this.failed.add(itemId);
    this.byGradeLevel[gradeLevel].failed++;
  }

  getProgress(): BatchProgress {
    const total = this.items.length;
    const completed = this.completed.size;
    const failed = this.failed.size;
    const inProgress = this.inProgress.size;
    
    const averageDuration = this.durations.length > 0
      ? this.durations.reduce((a, b) => a + b, 0) / this.durations.length
      : 0;
    
    const remaining = total - completed - failed;
    const estimatedTimeRemaining = remaining * averageDuration;
    
    const currentWords = Array.from(this.inProgress).map(id => {
      const item = this.items.find(i => i.id === id);
      return item ? item.word : 'unknown';
    });

    return {
      batchId: this.batchId,
      total,
      completed,
      inProgress,
      failed,
      startTime: this.startTime,
      estimatedTimeRemaining: estimatedTimeRemaining > 0 ? estimatedTimeRemaining : undefined,
      currentWords
    };
  }

  getSummary(successful: GenerationSuccess[], failed: GenerationFailure[]): BatchSummary {
    const endTime = new Date();
    const totalDuration = endTime.getTime() - this.startTime.getTime();
    
    const averageGenerationTime = successful.length > 0
      ? successful.reduce((sum, s) => sum + s.duration, 0) / successful.length
      : 0;
    
    const successRate = this.items.length > 0
      ? (successful.length / this.items.length) * 100
      : 0;

    return {
      batchId: this.batchId,
      startTime: this.startTime,
      endTime,
      totalDuration,
      totalWords: this.items.length,
      successCount: successful.length,
      failureCount: failed.length,
      averageGenerationTime,
      successRate,
      byGradeLevel: this.byGradeLevel
    };
  }

  formatProgressBar(width: number = 40): string {
    const total = this.items.length;
    const completed = this.completed.size;
    const failed = this.failed.size;
    const done = completed + failed;
    
    const filledWidth = Math.round((done / total) * width);
    const emptyWidth = width - filledWidth;
    
    const bar = '█'.repeat(filledWidth) + '░'.repeat(emptyWidth);
    const percentage = Math.round((done / total) * 100);
    
    return `[${bar}] ${percentage}% (${completed} ✓, ${failed} ✗, ${this.inProgress.size} ⟳)`;
  }

  formatTimeRemaining(): string {
    const progress = this.getProgress();
    if (!progress.estimatedTimeRemaining) {
      return 'Calculating...';
    }
    
    const seconds = Math.round(progress.estimatedTimeRemaining / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
      return `~${minutes}m ${remainingSeconds}s remaining`;
    } else {
      return `~${remainingSeconds}s remaining`;
    }
  }
}

import { VocabularyLesson, VocabularyLessonRequest } from '../types';

export interface VocabularyBatchItem extends VocabularyLessonRequest {
  id: string; // Unique identifier for tracking
}

export interface BatchGenerationRequest {
  words: VocabularyBatchItem[];
  maxConcurrent?: number; // Default: 5
  retryAttempts?: number; // Default: 3
  saveIncremental?: boolean; // Default: true
  batchId?: string; // For resuming
}

export interface GenerationSuccess {
  item: VocabularyBatchItem;
  lesson: VocabularyLesson;
  duration: number; // milliseconds
  retries: number;
}

export interface GenerationFailure {
  item: VocabularyBatchItem;
  error: string;
  stage: 'context' | 'planning' | 'generation' | 'evaluation' | 'remediation';
  retryCount: number;
  lastAttempt: Date;
}

export interface BatchProgress {
  batchId: string;
  total: number;
  completed: number;
  inProgress: number;
  failed: number;
  startTime: Date;
  estimatedTimeRemaining?: number; // milliseconds
  currentWords: string[]; // Words currently being processed
}

export interface BatchSummary {
  batchId: string;
  startTime: Date;
  endTime: Date;
  totalDuration: number; // milliseconds
  totalWords: number;
  successCount: number;
  failureCount: number;
  averageGenerationTime: number; // milliseconds
  successRate: number; // percentage
  byGradeLevel: Record<number, {
    total: number;
    success: number;
    failed: number;
  }>;
}

export interface BatchGenerationResult {
  successful: GenerationSuccess[];
  failed: GenerationFailure[];
  summary: BatchSummary;
}

export type ProgressCallback = (progress: BatchProgress) => void;

export interface BatchGenerationOptions {
  maxConcurrent: number;
  retryAttempts: number;
  retryDelay: number; // milliseconds
  timeout: number; // milliseconds per word
  saveIncremental: boolean;
  progressCallback?: ProgressCallback;
}

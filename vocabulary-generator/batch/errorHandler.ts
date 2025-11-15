import { GenerationFailure, VocabularyBatchItem } from './batchTypes';

export class BatchError extends Error {
  constructor(
    message: string,
    public stage: GenerationFailure['stage'],
    public originalError?: any
  ) {
    super(message);
    this.name = 'BatchError';
  }
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts: number;
    delay: number;
    backoffMultiplier?: number;
    onRetry?: (attempt: number, error: any) => void;
  }
): Promise<T> {
  const { maxAttempts, delay, backoffMultiplier = 1.5, onRetry } = options;
  
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt < maxAttempts) {
        if (onRetry) {
          onRetry(attempt, error);
        }
        
        const waitTime = delay * Math.pow(backoffMultiplier, attempt - 1);
        await sleep(waitTime);
      }
    }
  }
  
  throw lastError;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage = 'Operation timed out'
): Promise<T> {
  const timeoutPromise = new Promise<T>((_, reject) => {
    setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
  });
  
  return Promise.race([promise, timeoutPromise]);
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function getErrorStage(error: any): GenerationFailure['stage'] {
  const errorMessage = error.message?.toLowerCase() || '';
  
  if (errorMessage.includes('context') || errorMessage.includes('source')) {
    return 'context';
  } else if (errorMessage.includes('plan')) {
    return 'planning';
  } else if (errorMessage.includes('generat')) {
    return 'generation';
  } else if (errorMessage.includes('evaluat')) {
    return 'evaluation';
  } else if (errorMessage.includes('remediat')) {
    return 'remediation';
  }
  
  // Default to generation if we can't determine
  return 'generation';
}

export function formatError(error: any): string {
  if (error instanceof Error) {
    return error.message;
  } else if (typeof error === 'string') {
    return error;
  } else if (error?.message) {
    return error.message;
  } else {
    return JSON.stringify(error);
  }
}

export function createFailureRecord(
  item: VocabularyBatchItem,
  error: any,
  stage: GenerationFailure['stage'],
  retryCount: number
): GenerationFailure {
  return {
    item,
    error: formatError(error),
    stage,
    retryCount,
    lastAttempt: new Date()
  };
}

// Main exports for the Vocabulary Lesson Generator

export * from './types';
export { orchestrator as vocabularyLessonOrchestrator } from './orchestrator';
export { sourceContextService } from './sourceContextService';
export { planningService } from './planningService';
export { generationService } from './generationService';
export { evaluationService } from './evaluationService';
export { remediationService } from './remediationService';
export { getGeminiClient } from './geminiClient';

// Re-export utilities
export { fileManager } from './utils/fileManager';
export { validateLesson, getValidationErrors } from './utils/lessonValidator';
export { webSearchService } from './utils/webSearch';

// For convenience, export a simple function to generate a lesson
export async function generateVocabularyLesson(
  word: string,
  gradeLevel: number,
  tier: 1 | 2 | 3
) {
  const { orchestrator } = await import('./orchestrator');
  return orchestrator.generateVocabularyLesson({
    word,
    gradeLevel,
    tier
  });
}

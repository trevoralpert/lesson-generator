import { VocabularyLesson, LessonEvaluation } from './types';
import { getGeminiClient } from './geminiClient';
import { getEvaluationPrompt } from './prompts/evaluationPrompts';
import { fileManager } from './utils/fileManager';

export class EvaluationService {
  private geminiClient = getGeminiClient();

  async evaluate(lesson: VocabularyLesson, gradeLevel: number): Promise<LessonEvaluation> {
    console.log(`Evaluating lesson for "${lesson.id}"...`);
    
    try {
      // Convert lesson to JSON string for the prompt
      const lessonJson = JSON.stringify(lesson, null, 2);
      
      // Generate evaluation prompt
      const prompt = getEvaluationPrompt(lessonJson, gradeLevel);
      
      // Get evaluation from Gemini
      const evaluation = await this.geminiClient.generateJSON<LessonEvaluation>(prompt, 0.2);
      
      // Ensure evaluation has required fields
      evaluation.lessonId = lesson.id;
      evaluation.word = this.extractWordFromLesson(lesson);
      evaluation.evaluationDate = new Date().toISOString();
      
      // Calculate overall pass (all scores must be 1)
      evaluation.overallPass = Object.values(evaluation.scores).every(score => score === 1);
      
      // Set production readiness
      evaluation.readyForProduction = evaluation.overallPass;
      
      // Log evaluation results
      console.log(`Evaluation complete. Overall pass: ${evaluation.overallPass}`);
      if (!evaluation.overallPass) {
        console.log('Failed categories:', evaluation.failureReasons.map(f => f.category).join(', '));
      }
      
      // Save evaluation
      await fileManager.saveEvaluation(evaluation);
      
      return evaluation;
    } catch (error) {
      console.error('Error evaluating lesson:', error);
      
      // Return a conservative failure evaluation
      return this.createFailureEvaluation(lesson, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  private extractWordFromLesson(lesson: VocabularyLesson): string {
    // Extract word from lesson ID or title
    const idMatch = lesson.id.match(/vocabulary-(.+)/);
    if (idMatch) {
      return idMatch[1].replace(/-/g, ' ');
    }
    
    const titleMatch = lesson.title.match(/['"](.+?)['"]/);
    if (titleMatch) {
      return titleMatch[1];
    }
    
    return 'unknown';
  }

  private createFailureEvaluation(lesson: VocabularyLesson, errorMessage: string): LessonEvaluation {
    return {
      lessonId: lesson.id,
      word: this.extractWordFromLesson(lesson),
      evaluationDate: new Date().toISOString(),
      scores: {
        grammaticalCorrectness: 0,
        ageAppropriateness: 0,
        conceptualAccuracy: 0,
        instructionalClarity: 0,
        boundaryPrecision: 0,
        visualAlignment: 0
      },
      failureReasons: [
        {
          category: 'grammaticalCorrectness',
          description: `Evaluation failed: ${errorMessage}`,
          suggestedFix: 'Review and regenerate the lesson'
        }
      ],
      overallPass: false,
      readyForProduction: false
    };
  }

  // Helper method to check if a lesson needs specific improvements
  async suggestImprovements(
    lesson: VocabularyLesson, 
    evaluation: LessonEvaluation
  ): Promise<string[]> {
    const suggestions: string[] = [];
    
    for (const failure of evaluation.failureReasons) {
      switch (failure.category) {
        case 'grammaticalCorrectness':
          suggestions.push(`Fix grammar in steps: ${failure.stepIds?.join(', ') || 'multiple'}`);
          break;
        
        case 'ageAppropriateness':
          suggestions.push('Simplify language and examples for the target grade level');
          break;
        
        case 'conceptualAccuracy':
          suggestions.push('Ensure definition and examples accurately represent the word meaning');
          break;
        
        case 'instructionalClarity':
          suggestions.push('Improve step transitions and clarify instructions');
          break;
        
        case 'boundaryPrecision':
          suggestions.push('Add missing logical cases or improve minimal difference examples');
          break;
        
        case 'visualAlignment':
          suggestions.push('Ensure all visuals directly support the instruction');
          break;
      }
    }
    
    return suggestions;
  }
}

export const evaluationService = new EvaluationService();

import { 
  VocabularyLesson, 
  LessonEvaluation, 
  RemediationRequest, 
  RemediationResult 
} from './types';
import { getGeminiClient } from './geminiClient';
import { getRemediationPrompt } from './prompts/remediationPrompts';
import { validateLesson, getValidationErrors } from './utils/lessonValidator';

export class RemediationService {
  private geminiClient = getGeminiClient();

  async improve(request: RemediationRequest): Promise<RemediationResult> {
    console.log(`Attempting remediation (attempt ${request.attemptNumber}/3) for lesson...`);
    
    const notes: string[] = [];
    notes.push(`Remediation attempt ${request.attemptNumber} started`);
    
    try {
      // Check if remediation is needed
      if (request.evaluation.overallPass) {
        notes.push('Lesson already passes all criteria - no remediation needed');
        return {
          success: true,
          improvedLesson: request.lesson,
          finalEvaluation: request.evaluation,
          remediationNotes: notes
        };
      }
      
      // Log what needs to be fixed
      const failedCategories = request.evaluation.failureReasons.map(f => f.category);
      notes.push(`Failed categories: ${failedCategories.join(', ')}`);
      
      // Generate remediation prompt
      const lessonJson = JSON.stringify(request.lesson, null, 2);
      const prompt = getRemediationPrompt(lessonJson, request.evaluation, request.attemptNumber);
      
      // Get improved lesson from Gemini
      console.log('Requesting improvements from Gemini...');
      const improvedLesson = await this.geminiClient.generateJSON<VocabularyLesson>(
        prompt, 
        0.5 // Slightly higher temperature for creative fixes
      );
      
      // Validate the improved lesson
      if (!validateLesson(improvedLesson)) {
        const errors = getValidationErrors(improvedLesson);
        notes.push(`Improved lesson failed validation: ${errors.join(', ')}`);
        
        // Try one more time with stricter instructions
        const strictPrompt = `
${prompt}

CRITICAL: The previous attempt failed validation with these errors:
${errors.join('\n')}

You MUST produce a valid JSON lesson that passes all validation checks.
Ensure all required fields are present and properly formatted.
`;
        
        const secondAttempt = await this.geminiClient.generateJSON<VocabularyLesson>(
          strictPrompt, 
          0.3
        );
        
        if (validateLesson(secondAttempt)) {
          notes.push('Second validation attempt successful');
          return {
            success: true,
            improvedLesson: secondAttempt,
            remediationNotes: notes
          };
        } else {
          notes.push('Second validation attempt also failed');
          return {
            success: false,
            remediationNotes: notes
          };
        }
      }
      
      // Check if improvements were made
      const improvementsMade = this.checkImprovements(
        request.lesson, 
        improvedLesson, 
        request.evaluation
      );
      
      if (improvementsMade.length > 0) {
        notes.push(`Improvements made: ${improvementsMade.join(', ')}`);
        return {
          success: true,
          improvedLesson,
          remediationNotes: notes
        };
      } else {
        notes.push('No significant improvements detected');
        return {
          success: false,
          remediationNotes: notes
        };
      }
      
    } catch (error) {
      console.error('Remediation error:', error);
      notes.push(`Remediation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      return {
        success: false,
        remediationNotes: notes
      };
    }
  }

  private checkImprovements(
    original: VocabularyLesson,
    improved: VocabularyLesson,
    evaluation: LessonEvaluation
  ): string[] {
    const improvements: string[] = [];
    
    // Check if the number of steps changed (might indicate added logical cases)
    if (improved.steps.length > original.steps.length) {
      improvements.push(`Added ${improved.steps.length - original.steps.length} steps`);
    }
    
    // Check if correction procedure was updated
    if (improved.correctionProcedure !== original.correctionProcedure) {
      improvements.push('Updated correction procedure');
    }
    
    // Check specific improvements based on failures
    for (const failure of evaluation.failureReasons) {
      switch (failure.category) {
        case 'boundaryPrecision':
          // Check if negative boundary steps increased
          const originalNegSteps = original.steps.filter(s => 
            s.part === 'Step 3: Negative Boundary'
          ).length;
          const improvedNegSteps = improved.steps.filter(s => 
            s.part === 'Step 3: Negative Boundary'
          ).length;
          
          if (improvedNegSteps > originalNegSteps) {
            improvements.push('Added negative boundary examples');
          }
          break;
          
        case 'grammaticalCorrectness':
          // Check if specified steps were modified
          if (failure.stepIds) {
            const modified = failure.stepIds.some(id => {
              const origStep = original.steps.find(s => s.id === id);
              const impStep = improved.steps.find(s => s.id === id);
              return origStep?.teacher !== impStep?.teacher;
            });
            if (modified) {
              improvements.push('Fixed grammatical issues');
            }
          }
          break;
          
        case 'visualAlignment':
          // Check if visuals were updated
          const visualsChanged = improved.steps.some((step, i) => {
            const origStep = original.steps[i];
            return origStep && 
              JSON.stringify(step.visual) !== JSON.stringify(origStep.visual);
          });
          if (visualsChanged) {
            improvements.push('Updated visual alignments');
          }
          break;
      }
    }
    
    return improvements;
  }
}

export const remediationService = new RemediationService();

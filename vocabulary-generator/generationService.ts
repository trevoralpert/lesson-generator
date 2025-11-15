import { VocabularyLesson, VocabularyLessonPlan } from './types';
import { VocabularyLessonSchema, VocabularyLessonPlanSchema } from './schemas';
import { getGeminiClient } from './geminiClient';
import { getGenerationPrompt } from './prompts/generationPrompts';
import { fileManager } from './utils/fileManager';
import { validateLesson, getValidationErrors } from './utils/lessonValidator';

export class GenerationService {
  private geminiClient = getGeminiClient();

  async generateLesson(plan: VocabularyLessonPlan): Promise<VocabularyLesson> {
    // Validate input plan
    const validatedPlan = VocabularyLessonPlanSchema.parse(plan);
    console.log(`Generating lesson script for "${validatedPlan.word}"...`);
    
    try {
      // Convert plan back to markdown for the prompt
      const planMarkdown = await this.planToMarkdown(validatedPlan);
      
      // Generate the lesson using Gemini
      const prompt = getGenerationPrompt(planMarkdown, validatedPlan.word);
      const lessonJson = await this.geminiClient.generateJSON<VocabularyLesson>(prompt, 0.7);
      
      // Ensure the lesson has the correct ID format
      lessonJson.id = `vocabulary-${validatedPlan.word.toLowerCase().replace(/\s+/g, '-')}`;
      
      // First try Zod validation
      try {
        const zodValidated = VocabularyLessonSchema.parse(lessonJson);
        // Save and return if Zod validation passes
        await fileManager.saveLesson(zodValidated);
        return zodValidated;
      } catch (zodError) {
        // Extract just the error messages, not the full Zod error object
        const errorMessages = zodError instanceof Error ? zodError.message : 'Zod validation failed';
        console.log('Zod validation failed, falling back to custom validation:', errorMessages);
      }
      
      // Fall back to custom validation if Zod fails
      if (!validateLesson(lessonJson)) {
        const errors = getValidationErrors(lessonJson);
        console.error('Generated lesson failed validation:', errors);
        
        // Try to fix common issues
        const fixedLesson = await this.attemptAutoFix(lessonJson, errors, validatedPlan);
        
        // Try Zod validation on the fixed lesson
        const finalLesson = VocabularyLessonSchema.parse(fixedLesson);
        console.log('Auto-fix successful and validated');
        
        // Save the lesson
        await fileManager.saveLesson(finalLesson);
        return finalLesson;
      }
      
      // If we got here, custom validation passed but Zod didn't
      // Try to parse with Zod one more time
      const finalLesson = VocabularyLessonSchema.parse(lessonJson);
      
      // Save the lesson
      await fileManager.saveLesson(finalLesson);
      
      return finalLesson;
    } catch (error) {
      console.error('Error generating lesson:', error);
      throw new Error(`Failed to generate lesson: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async planToMarkdown(plan: VocabularyLessonPlan): string {
    // Convert the plan to markdown format for the generation prompt
    return `# Vocabulary Lesson Plan: ${plan.word}

## Core Meaning
- **Definition**: ${plan.coreMeaning.studentFriendlyDefinition}
- **Logical Rule**: ${plan.coreMeaning.logicalStructure}
${plan.coreMeaning.ruleComponents.map(comp => 
  `  - ${comp.label}: ${comp.description}`
).join('\n')}
${plan.coreMeaning.gestureDescription ? `- **Gesture**: ${plan.coreMeaning.gestureDescription}` : ''}

## Variations to Apply
${plan.irrelevantVariations
  .filter(v => v.isApplicableToThisWord)
  .map(v => `- **${v.feature}**: ${v.whyVary}`)
  .join('\n')}

## Positive Examples (All demonstrate ${plan.coreMeaning.logicalStructure})
${plan.positiveBoundaryPlan.map((ex, i) => 
  `${i + 1}. ${ex.context}\n   - Teacher says: "${ex.teacherPhrasing}"`
).join('\n')}

## Negative Examples (Systematic violations)
${plan.negativeBoundaryPlan.map((ex, i) => 
  `${i + 1}. **${ex.logicalCase}**:\n   - Positive: ${ex.positiveExample}\n   - Negative: ${ex.negativeExample}\n   - Why it fails: ${ex.whyThisFailsRule}`
).join('\n')}

## Test Items
${plan.testItemsPlan.map((item, i) => 
  `${i + 1}. ${item.context}\n   - Answer: ${item.isPositive ? 'Yes' : 'No'} (${item.reasoning})`
).join('\n')}

## Source Connection
- Original text: "${plan.sourceConnection.originalText}"
- Source: ${plan.sourceConnection.source}
`;
  }

  private async attemptAutoFix(
    lesson: any, 
    errors: string[], 
    plan: VocabularyLessonPlan
  ): Promise<VocabularyLesson> {
    console.log('Attempting to auto-fix validation errors...');
    
    const fixPrompt = `
Fix the following validation errors in this vocabulary lesson JSON:

ERRORS:
${errors.join('\n')}

LESSON WITH ERRORS:
${JSON.stringify(lesson, null, 2)}

Requirements:
1. Fix ONLY the validation errors listed
2. Maintain all existing content that is valid
3. Ensure the lesson follows the correct structure
4. Keep the same word: "${plan.word}"

OUTPUT: Complete fixed JSON lesson
`;

    try {
      const fixedLesson = await this.geminiClient.generateJSON<VocabularyLesson>(fixPrompt, 0.3);
      return fixedLesson;
    } catch (error) {
      console.error('Auto-fix failed:', error);
      // Return original with basic fixes
      return {
        id: lesson.id || `vocabulary-${plan.word}`,
        title: lesson.title || `Faultless Vocabulary Instruction: '${plan.word}'`,
        description: lesson.description || `A vocabulary lesson teaching the word '${plan.word}' using structural precision methods.`,
        prerequisites: lesson.prerequisites || [
          "Basic English comprehension",
          "Ability to follow multi-step directions"
        ],
        correctionProcedure: lesson.correctionProcedure || `Remember: ${plan.word} means ${plan.coreMeaning.studentFriendlyDefinition}`,
        steps: lesson.steps || []
      };
    }
  }
}

export const generationService = new GenerationService();

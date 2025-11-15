import { SourceContextResult } from './types';
import { SourceContextResultSchema } from './schemas';
import { getGeminiClient } from './geminiClient';
import { getSourceContextPrompt } from './prompts/sourceContextPrompts';
import { webSearchService, generateFallbackContext } from './utils/webSearch';
import { fileManager } from './utils/fileManager';

export class SourceContextService {
  private geminiClient = getGeminiClient();

  async findContext(word: string, gradeLevel: number): Promise<SourceContextResult> {
    console.log(`Finding source context for "${word}" at grade ${gradeLevel}...`);
    
    try {
      // Skip the fake web search since it's just placeholder code
      // In production, you would implement real Wikipedia API and web search here
      
      // Use Gemini to find/generate appropriate contexts
      console.log('Using Gemini to find source contexts...');
      const prompt = getSourceContextPrompt(word, gradeLevel);
      const contextResult = await this.geminiClient.generateJSON<SourceContextResult>(prompt);
      
      // Validate the response
      const validatedResult = SourceContextResultSchema.parse(contextResult);
      console.log(`Selected context: "${validatedResult.selectedContext.text}"`);
      
      // Save the source context
      await fileManager.saveSourceContext(validatedResult);
      
      return validatedResult;
    } catch (error) {
      console.error('Error finding source context:', error);
      
      // Fallback: generate a simple context
      console.log('Using fallback context generation...');
      const fallback = generateFallbackContext(word, gradeLevel);
      
      const fallbackResult: SourceContextResult = {
        word,
        contexts: [fallback],
        selectedContext: {
          text: fallback.text,
          source: fallback.source
        }
      };
      
      // Validate even the fallback
      const validatedFallback = SourceContextResultSchema.parse(fallbackResult);
      await fileManager.saveSourceContext(validatedFallback);
      return validatedFallback;
    }
  }

  private async selectBestContext(
    word: string, 
    gradeLevel: number,
    contexts: Array<{
      text: string;
      source: string;
      relevanceScore: number;
      gradeAppropriate: boolean;
    }>
  ): Promise<SourceContextResult> {
    // Use Gemini to select the best context from our search results
    const selectionPrompt = `
You are an expert at selecting educational contexts for vocabulary instruction.

WORD: "${word}"
GRADE LEVEL: ${gradeLevel}

Select the BEST context from these options for teaching this word:

${contexts.map((ctx, i) => `
Option ${i + 1}:
Text: "${ctx.text}"
Source: ${ctx.source}
Relevance Score: ${ctx.relevanceScore}
Grade Appropriate: ${ctx.gradeAppropriate}
`).join('\n')}

Select the context that:
1. Best demonstrates the word's meaning in a clear, natural way
2. Is most appropriate for grade ${gradeLevel} students
3. Provides enough context clues to understand the word
4. Is engaging and memorable

OUTPUT JSON:
{
  "word": "${word}",
  "contexts": [/* all contexts provided */],
  "selectedContext": {
    "text": "the selected context text",
    "source": "the source"
  }
}
`;

    try {
      const result = await this.geminiClient.generateJSON<SourceContextResult>(selectionPrompt);
      // Validate the selected context
      const validatedResult = SourceContextResultSchema.parse(result);
      await fileManager.saveSourceContext(validatedResult);
      return validatedResult;
    } catch (error) {
      console.error('Error selecting best context:', error);
      // Return the first context as fallback
      const fallbackSelection = {
        word,
        contexts,
        selectedContext: {
          text: contexts[0].text,
          source: contexts[0].source
        }
      };
      return SourceContextResultSchema.parse(fallbackSelection);
    }
  }
}

export const sourceContextService = new SourceContextService();

// Web search utilities for finding vocabulary source contexts
// This is a placeholder implementation - in production, you would integrate with
// actual Wikipedia API and web search services

export interface SearchResult {
  text: string;
  source: string;
  url?: string;
  relevanceScore: number;
  gradeAppropriate: boolean;
}

export class WebSearchService {
  // Simulate Wikipedia search
  async searchWikipedia(word: string, gradeLevel: number): Promise<SearchResult[]> {
    // In production, this would use the Wikipedia API
    // For now, return simulated results
    console.log(`Searching Wikipedia for "${word}" at grade ${gradeLevel} level`);
    
    // Placeholder implementation
    const simulatedResults: SearchResult[] = [
      {
        text: `The term "${word}" has been used throughout history in various contexts, demonstrating its importance in human communication.`,
        source: "Wikipedia - Etymology and Usage",
        url: `https://en.wikipedia.org/wiki/${word}`,
        relevanceScore: 0.8,
        gradeAppropriate: gradeLevel >= 6
      }
    ];

    return simulatedResults;
  }

  // Simulate web search for quotes and literature
  async searchLiterature(word: string, gradeLevel: number): Promise<SearchResult[]> {
    // In production, this would use a real search API
    console.log(`Searching literature for "${word}" at grade ${gradeLevel} level`);
    
    // Placeholder implementation
    const simulatedResults: SearchResult[] = [
      {
        text: `In classic literature, the word "${word}" appears frequently, particularly in works that explore human nature and behavior.`,
        source: "Classic Literature Database",
        relevanceScore: 0.7,
        gradeAppropriate: gradeLevel >= 4
      }
    ];

    return simulatedResults;
  }

  // Filter results by grade appropriateness
  filterByGradeLevel(results: SearchResult[], gradeLevel: number): SearchResult[] {
    return results.filter(result => {
      // Simple heuristic for grade appropriateness
      if (gradeLevel <= 3 && result.text.length > 50) return false;
      if (gradeLevel <= 5 && result.text.includes('complex')) return false;
      return result.gradeAppropriate !== false;
    });
  }

  // Calculate reading level (simplified)
  estimateReadingLevel(text: string): number {
    const words = text.split(' ');
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    const sentenceCount = text.split(/[.!?]/).length - 1;
    const wordsPerSentence = words.length / Math.max(sentenceCount, 1);
    
    // Simplified Flesch-Kincaid grade level approximation
    return Math.round(0.39 * wordsPerSentence + 11.8 * (avgWordLength / 5) - 15.59);
  }

  // Main search function
  async findSourceContexts(word: string, gradeLevel: number): Promise<SearchResult[]> {
    try {
      const wikipediaResults = await this.searchWikipedia(word, gradeLevel);
      const literatureResults = await this.searchLiterature(word, gradeLevel);
      
      const allResults = [...wikipediaResults, ...literatureResults];
      const filteredResults = this.filterByGradeLevel(allResults, gradeLevel);
      
      // Sort by relevance
      return filteredResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
    } catch (error) {
      console.error('Error searching for source contexts:', error);
      return [];
    }
  }
}

export const webSearchService = new WebSearchService();

// Helper function to generate fallback context using the word
export function generateFallbackContext(word: string, gradeLevel: number): SearchResult {
  const contexts = {
    low: `When we use the word "${word}", we are talking about something special in our everyday life.`,
    medium: `The word "${word}" helps us describe important ideas and experiences that we encounter.`,
    high: `Understanding the word "${word}" allows us to express complex concepts and engage in sophisticated communication.`
  };

  const level = gradeLevel <= 3 ? 'low' : gradeLevel <= 8 ? 'medium' : 'high';
  
  return {
    text: contexts[level],
    source: "Generated Context",
    relevanceScore: 0.5,
    gradeAppropriate: true
  };
}

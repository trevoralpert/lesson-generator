export function getSourceContextPrompt(word: string, gradeLevel: number): string {
  return `
You are an expert at creating educational source contexts for vocabulary words.

TASK: Generate realistic, engaging source contexts for teaching the word "${word}" to grade ${gradeLevel} students.

REQUIREMENTS:
1. Create contexts that sound like they come from real sources
2. Generate contexts from varied sources such as:
   - Age-appropriate literature or stories
   - Simplified encyclopedia entries 
   - Science or nature observations
   - Historical accounts or biographies
   - News articles written for children
3. Each context should:
   - Use the word naturally and correctly
   - Be 1-3 sentences long
   - Be engaging and relatable for grade ${gradeLevel} students
   - Provide enough clues to understand the word's meaning
   - Sound authentic to its supposed source

GUIDELINES BY GRADE:
- Grades K-2: Simple sentences, familiar topics (animals, family, school)
- Grades 3-5: More complex topics (adventure, science, community)
- Grades 6-8: Abstract concepts, historical events, scientific phenomena
- Grades 9-12: Literary analysis, complex ideas, academic contexts

OUTPUT:
Provide 3-5 potential contexts, then select the best one.
Format as JSON with:
- word: the vocabulary word
- contexts array (text, source, relevanceScore, gradeAppropriate)
- selectedContext (text, source)

The selected context should be 1-3 sentences that clearly demonstrate the word's usage.

IMPORTANT: Include "word": "${word}" in your JSON output.

EXAMPLE OUTPUT:
{
  "word": "instinctively",
  "contexts": [
    {
      "text": "The astronaut moved instinctively, reaching for the safety tether as the spacecraft lurched.",
      "source": "NASA Mission Report",
      "relevanceScore": 0.9,
      "gradeAppropriate": true
    }
  ],
  "selectedContext": {
    "text": "The astronaut moved instinctively, reaching for the safety tether as the spacecraft lurched.",
    "source": "NASA Mission Report"
  }
}
`;
}

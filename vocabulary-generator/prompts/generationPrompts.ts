import { VocabularyLesson } from '../types';

export function getGenerationPrompt(lessonPlanMarkdown: string, word: string): string {
  return `
You are an expert at creating Direct Instruction vocabulary lessons in JSON format.

TASK: Convert the following lesson plan into a complete JSON lesson script for the word "${word}".

LESSON PLAN:
${lessonPlanMarkdown}

REQUIREMENTS:
1. Follow the exact JSON structure from the schema
2. Create natural, grade-appropriate teacher language
3. Include specific expected responses
4. Add correction procedures and notes
5. Design appropriate visuals for each step
6. Maintain instructional precision throughout

STRUCTURE GUIDELINES & REQUIRED PART NAMES:
- Introduction: 1-2 steps with source context
  - Use part: "Introduction: Context from Source"
- Core Meaning: 2-3 steps including gesture practice and rule explanation  
  - Use part: "Step 1: Core Meaning"
- Positive Boundary: 6-8 steps (3-4 examples, all showing complete rule)
  - Use part: "Step 2: Positive Boundary" 
- Negative Boundary: 6-9 steps (covering all logical violations systematically)
  - Use part: "Step 3: Negative Boundary"
- Test Understanding: 8-10 steps (with reasoning tables showing component analysis)
  - Use part: "Step 4: Test Understanding"
- Connect to Source: 2-3 steps returning to original text
  - Use part: "Step 5: Connect to Source"

IMPORTANT: Use EXACTLY these part names. Do not create variations like "Core Meaning: Definition" or "Positive Boundary: Example 1". All steps in a section use the same part name.

CRITICAL REQUIREMENTS:
- Maintain logical consistency from the plan
- Each test item must include WHY it passes/fails (e.g., "No (Planning)")
- Negative examples must systematically cover rule violations
- Track which rule components are present/absent in each example
- ALWAYS provide a value for "action" field (e.g., "Listen attentively", "Wait for response", "Observe student") - NEVER use null

VISUAL TYPES:
- text_only: For definitions, examples, questions
- demo: For gesture practice
- worksheet: For written exercises (if needed)

JSON STRUCTURE:
{
  "id": "vocabulary-[word]",
  "title": "Faultless Vocabulary Instruction: '[Word]'",
  "description": "A vocabulary lesson teaching the word '[word]' using structural precision methods.",
  "prerequisites": [
    "Basic English comprehension",
    "Ability to follow multi-step directions",
    "Understanding of gestures and actions"
  ],
  "correctionProcedure": "Remember: [word] means [definition]. Let's practice with the gesture for '[key concept]'.",
  "steps": [
    {
      "id": 1,
      "teacher": "...",
      "expectedResponse": "...",
      "responseType": "none|exact|contains|action",
      "keywords": ["word1", "word2"],
      "action": "Listen attentively", // Always provide a string, never null
      "part": "Introduction: Context from Source | Step 1: Core Meaning | Step 2: Positive Boundary | Step 3: Negative Boundary | Step 4: Test Understanding | Step 5: Connect to Source",
      "linkedToNext": true/false,
      "note": "optional note",
      "isDemo": true/false,
      "visual": {
        "type": "text_only",
        "content": {
          "text": "Main text",
          "subtitle": "Optional subtitle"
        }
      }
    }
  ]
}

OUTPUT: Complete JSON lesson following the exact schema provided.
`;
}

export function getExampleLessonStructure(): Partial<VocabularyLesson> {
  return {
    id: "vocabulary-example",
    title: "Faultless Vocabulary Instruction: 'Example'",
    description: "A vocabulary lesson teaching the word 'example' using structural precision methods.",
    prerequisites: [
      "Basic English comprehension",
      "Ability to follow multi-step directions",
      "Understanding of gestures and actions"
    ],
    correctionProcedure: "Remember: example means... Let's practice with the gesture.",
    steps: []
  };
}

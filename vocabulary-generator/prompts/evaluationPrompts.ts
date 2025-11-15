export function getEvaluationPrompt(jsonLesson: string, gradeLevel: number): string {
  return `
You are a strict educational content evaluator specializing in Direct Instruction.

TASK: Evaluate this vocabulary lesson using BINARY scoring (pass/fail).

LESSON: ${jsonLesson}
GRADE LEVEL: ${gradeLevel}

EVALUATION CRITERIA (Score 1 for pass, 0 for ANY failure):

1. GRAMMATICAL CORRECTNESS (0 or 1)
   PASS only if:
   - ALL teacher language is grammatically perfect
   - ALL expected responses are accurately specified
   - NO ambiguous instructions exist
   
2. AGE APPROPRIATENESS (0 or 1)
   PASS only if:
   - ALL language is appropriate for grade ${gradeLevel}
   - ALL examples are relatable to this age group
   - Cognitive load is perfectly matched to grade level

3. CONCEPTUAL ACCURACY (0 or 1)
   PASS only if:
   - Definition captures ALL critical attributes
   - NO misleading information
   - Boundaries are 100% precise

4. INSTRUCTIONAL CLARITY (0 or 1)
   PASS only if:
   - EVERY step flows logically
   - ALL correction procedures are clear
   - NO confusing transitions

5. BOUNDARY PRECISION (0 or 1)
   PASS only if:
   - ALL positive examples demonstrate the complete rule
   - Negative examples systematically test ALL logical violations
   - Each logical case (A&~B, ~A&B, etc.) is covered
   - Minimal difference principle is maintained
   - Reasoning for each example is explicit

6. VISUAL ALIGNMENT (0 or 1)
   PASS only if:
   - EVERY visual supports the instruction
   - NO mismatched or confusing visuals
   - Visual types are appropriate

BE CONSERVATIVE: When in doubt, score 0 (fail).

OUTPUT JSON:
{
  "lessonId": "vocabulary-[word]",
  "word": "[word]",
  "evaluationDate": "[ISO date]",
  "scores": {
    "grammaticalCorrectness": 0 or 1,
    "ageAppropriateness": 0 or 1,
    "conceptualAccuracy": 0 or 1,
    "instructionalClarity": 0 or 1,
    "boundaryPrecision": 0 or 1,
    "visualAlignment": 0 or 1
  },
  "failureReasons": [
    {
      "category": "category name from scores",
      "description": "detailed description of the failure",
      "stepIds": [1, 2, 3],
      "suggestedFix": "specific fix to apply"
    }
  ],
  "overallPass": true/false,
  "readyForProduction": true/false
}
`;
}

import { LessonEvaluation } from '../types';

export function getRemediationPrompt(
  jsonLesson: string, 
  evaluationReport: LessonEvaluation,
  attemptNumber: number
): string {
  const failureDetails = evaluationReport.failureReasons.map(fr => 
    `\n${fr.category.toUpperCase()}:
   Issue: ${fr.description}
   Fix: ${fr.suggestedFix}
   Affected Steps: ${fr.stepIds?.join(', ') || 'General'}`
  ).join('\n');

  const focusAreas = evaluationReport.failureReasons.map(fr => 
    `- ${fr.category}: ${fr.description}`
  ).join('\n');

  return `
You are an expert at improving Direct Instruction vocabulary lessons.

TASK: Fix the identified issues in this vocabulary lesson.

ORIGINAL LESSON: ${jsonLesson}

EVALUATION REPORT SUMMARY:
- Word: ${evaluationReport.word}
- Overall Pass: ${evaluationReport.overallPass}
- Failed Categories: ${evaluationReport.failureReasons.map(fr => fr.category).join(', ')}

ATTEMPT NUMBER: ${attemptNumber} of 3

FOCUS AREAS:
${focusAreas}

REQUIREMENTS:
1. Address EACH failure reason specifically
2. Maintain all aspects that passed evaluation
3. Keep the same overall structure and flow
4. Apply the suggested fixes from the evaluation
5. If logical coverage is incomplete:
   - Add missing logical cases
   - Ensure systematic testing of rule violations
   - Add reasoning for each example's classification

SPECIFIC FIXES NEEDED:
${failureDetails}

CRITICAL: 
- Do NOT change parts that already passed
- Focus ONLY on fixing the identified failures
- Maintain the same JSON structure
- Keep the lesson coherent and flowing naturally

OUTPUT: Complete corrected JSON lesson with all issues resolved.
`;
}

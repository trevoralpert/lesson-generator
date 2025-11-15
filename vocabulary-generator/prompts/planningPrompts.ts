export function getPlanningPrompt(
  word: string, 
  gradeLevel: number, 
  tier: number,
  sourceContext: { text: string; source: string }
): string {
  return `
You are an expert Direct Instruction curriculum designer specializing in vocabulary instruction.

TASK: Create a comprehensive lesson plan for teaching the word "${word}" to grade ${gradeLevel} students.

CONTEXT:
- Word Tier: ${tier}
- Subject Area: vocabulary
- Source Text: "${sourceContext.text}"
- Source: ${sourceContext.source}

METHODOLOGY: Follow the Direct Instruction approach with positive and negative boundaries.

REQUIRED ANALYSIS:

1. CORE MEANING IDENTIFICATION
   - Identify critical attributes (the "rules" that define the word)
   - EXPRESS THE RULE AS A LOGICAL FORMULA (e.g., "A & B", "A | B", "A & ~B")
   - Define each component (A, B, C, etc.) precisely
   - Determine which components are necessary vs sufficient
   - Create a student-friendly definition
   - Design an embodied cognition gesture if applicable

2. LOGICAL STRUCTURE ANALYSIS
   - Map out all possible combinations of rule components
   - Example for rule "A & B":
     * A & B → Positive (meets rule)
     * A & ~B → Negative (missing B)
     * ~A & B → Negative (missing A) 
     * ~A & ~B → Negative (missing both)
   - Ensure coverage of all logical cases

3. VARIATION PLANNING
   Identify irrelevant features to vary (these may differ by word):
   | Feature to Vary | Example Variations | Why Vary | Applicable? |
   |-----------------|-------------------|----------|-------------|
   | Actor/Subject   | ...               | ...      | Yes/No      |
   | Context         | ...               | ...      | Yes/No      |
   | Time/Duration   | ...               | ...      | Yes/No      |
   | Intensity       | ...               | ...      | Yes/No      |
   | Purpose/Intent  | ...               | ...      | Yes/No      |
   | [Other relevant]| ...               | ...      | Yes/No      |

4. POSITIVE BOUNDARY EXAMPLES
   Design 4-5 examples that:
   - ALL demonstrate the complete rule (e.g., A & B)
   - Vary irrelevant features widely
   - Use consistent teacher phrasing
   - Track which logical case each demonstrates

5. NEGATIVE BOUNDARY EXAMPLES
   Systematically test rule violations:
   - Create examples for EACH negative logical case
   - For rule "A & B", must include:
     * A & ~B example
     * ~A & B example  
     * ~A & ~B example (if instructionally valuable)
   - Use minimal difference from positive examples
   - Clearly label which component is missing

6. TEST ITEMS WITH REASONING
   Design test scenarios covering all logical cases:
   | Context | Rule Applied | Logical Case | Reasoning |
   |---------|--------------|--------------|-----------|
   | ...     | Yes/No       | A & B        | Component analysis |
   - Include clear evidence for presence/absence of each component
   - Balance positive and negative examples
   - Ensure complete logical coverage

7. SOURCE CONNECTION
   - How to return to the original text
   - What understanding to confirm
   - Connection to learned concept

OUTPUT FORMAT:
Provide a detailed markdown document with all sections clearly labeled.
Include rationale for each instructional decision.

EXAMPLE LOGICAL ANALYSIS (for "instinctively"):
- Rule: A & B where:
  * A = "without thinking/conscious thought"
  * B = "automatic/natural response"
- Positive cases: A & B (all positive examples)
- Negative cases to test:
  * A & ~B: Done without thinking but NOT automatic (rare/hard to find)
  * ~A & B: Automatic but WITH thinking (e.g., practiced routine)
  * ~A & ~B: Neither without thinking nor automatic (deliberate actions)
`;
}

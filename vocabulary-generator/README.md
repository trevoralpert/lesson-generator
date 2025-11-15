# Vocabulary Lesson Generator

An AI-powered system that generates Direct Instruction vocabulary lessons using Google's Gemini-2.5-pro model. The system follows a systematic approach with automatic source context retrieval, logical analysis, and iterative quality improvement.

## Features

- **Automatic Source Context Retrieval**: Finds appropriate contexts from literature, Wikipedia, or generates contextually relevant examples
- **Logical Rule Analysis**: Breaks down word meanings into logical components (A & B, A | B, etc.)
- **Systematic Boundary Testing**: Ensures complete coverage of positive and negative examples
- **Binary Quality Evaluation**: Strict pass/fail criteria across 6 dimensions
- **Automatic Remediation**: Up to 3 attempts to fix any quality issues
- **Grade-Level Appropriate**: Content tailored to K-12 grade levels

## Usage

### API Endpoint

```bash
POST /api/vocabulary-generator

Request Body:
{
  "word": "instinctively",
  "gradeLevel": 4,    // 0-12 (K-12)
  "tier": 2           // 1, 2, or 3
}

Response:
{
  "lessonId": "vocabulary-instinctively",
  "lesson": { /* Full lesson JSON */ },
  "plan": { /* Lesson plan details */ },
  "sourceContext": { /* Selected context */ },
  "evaluation": { /* Quality scores */ },
  "remediationAttempts": 0,
  "remediationNotes": []
}
```

### Programmatic Usage

```typescript
import { generateVocabularyLesson } from '@/app/vocabulary-generator';

// Generate a single lesson
const result = await generateVocabularyLesson(
  'transparent',  // word
  6,             // grade level
  2              // tier
);

if (result.success) {
  console.log('Lesson generated:', result.lesson);
  console.log('Quality passed:', result.evaluation.overallPass);
}
```

### Using Individual Services

```typescript
import { 
  sourceContextService,
  planningService,
  generationService,
  evaluationService
} from '@/app/vocabulary-generator';

// Find source context
const context = await sourceContextService.findContext('whisper', 3);

// Create lesson plan
const plan = await planningService.createPlan(
  { word: 'whisper', gradeLevel: 3, tier: 1 },
  context
);

// Generate lesson
const lesson = await generationService.generateLesson(plan);

// Evaluate quality
const evaluation = await evaluationService.evaluate(lesson, 3);
```

## Lesson Structure

Generated lessons include:

1. **Introduction**: Context from source material
2. **Core Meaning**: Definition, gesture, and logical rule explanation
3. **Positive Boundary**: 3-4 examples demonstrating the complete rule
4. **Negative Boundary**: Systematic testing of all logical violations
5. **Test Understanding**: Application with reasoning for each answer
6. **Source Connection**: Return to original context

## Quality Criteria

Lessons are evaluated on:

- **Grammatical Correctness**: Perfect grammar and clear instructions
- **Age Appropriateness**: Language and examples suitable for grade level
- **Conceptual Accuracy**: Precise definition and boundaries
- **Instructional Clarity**: Logical flow and clear procedures
- **Boundary Precision**: Complete logical coverage with minimal difference
- **Visual Alignment**: Supporting visuals for each step

## File Storage

Generated artifacts are saved to:

- `src/app/data/vocabulary-lessons/` - Final lesson JSON files
- `src/app/data/vocabulary-plans/` - Lesson plan markdown files
- `src/app/data/vocabulary-evaluations/` - Evaluation reports
- `src/app/data/vocabulary-sources/` - Retrieved source contexts

## Examples

### Simple Word (A & B rule)
- **Word**: instinctively
- **Rule**: Without thinking (A) & Automatic response (B)
- **Negatives**: A&~B, ~A&B, ~A&~B

### Complex Word (A | B rule)
- **Word**: transparent  
- **Rule**: Physically see-through (A) | Clear in meaning (B)
- **Positives**: A&B, A&~B, ~A&B
- **Negative**: ~A&~B

## Environment Variables

```env
GEMINI_API_KEY=your_api_key_here
```

## Error Handling

The system handles errors gracefully with:
- Fallback source context generation
- Validation auto-fix attempts  
- Conservative failure evaluation
- Detailed error messages

## Rate Limiting

When processing batches:
- Maximum 3 concurrent requests
- 2-second delay between batches
- Exponential backoff on API failures

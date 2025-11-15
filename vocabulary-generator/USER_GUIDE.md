# Vocabulary Lesson Generator - User Guide

## 🎯 Overview

The Vocabulary Lesson Generator is an AI-powered system that creates high-quality Direct Instruction vocabulary lessons. It uses Google's Gemini-2.5-pro model to generate lessons that follow systematic teaching methods with logical analysis and quality assurance.

## 🚀 Quick Start

### 1. Basic Usage - Generate a Single Lesson

The simplest way to generate a vocabulary lesson is through the API:

```bash
# Generate a lesson for the word "meticulous" for 8th grade
curl -X POST http://localhost:3000/api/vocabulary-generator \
  -H "Content-Type: application/json" \
  -d '{
    "word": "meticulous",
    "gradeLevel": 8,
    "tier": 2
  }'
```

### 2. Understanding the Input Parameters

- **word**: The vocabulary word to teach (string)
- **gradeLevel**: K-12 grade level (0 = Kindergarten, 1-12 = grades)
- **tier**: Word complexity tier
  - Tier 1: Basic words (e.g., "happy", "run")
  - Tier 2: High-frequency academic words (e.g., "analyze", "summarize")
  - Tier 3: Domain-specific words (e.g., "photosynthesis", "democracy")

### 3. Running the Test Script

```bash
# From project root
npx tsx src/app/vocabulary-generator/test-generator.ts
```

This will generate a test lesson and show you the complete process.

## 📋 Step-by-Step Tutorial

### Step 1: Choose Your Vocabulary Word

Consider:
- Student grade level
- Subject area context
- Word frequency and utility
- Curriculum alignment

Example selection:
- Grade 3: "observe" (Tier 2)
- Grade 6: "transparent" (Tier 2)
- Grade 10: "ubiquitous" (Tier 2)

### Step 2: Make the API Request

#### Using cURL:
```bash
curl -X POST http://localhost:3000/api/vocabulary-generator \
  -H "Content-Type: application/json" \
  -d '{
    "word": "transparent",
    "gradeLevel": 6,
    "tier": 2
  }'
```

#### Using JavaScript/TypeScript:
```typescript
const response = await fetch('http://localhost:3000/api/vocabulary-generator', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    word: 'transparent',
    gradeLevel: 6,
    tier: 2
  })
});

const result = await response.json();
```

#### Using the Module Directly:
```typescript
import { generateVocabularyLesson } from '@/app/vocabulary-generator';

const result = await generateVocabularyLesson('transparent', 6, 2);
```

### Step 3: Understanding the Response

The response includes multiple components:

```json
{
  "lessonId": "vocabulary-transparent",
  "lesson": {
    // Complete lesson with 20-30 steps
  },
  "plan": {
    // Detailed planning document
  },
  "sourceContext": {
    // Source text where word was found
  },
  "evaluation": {
    // Quality assessment results
  },
  "remediationAttempts": 0,
  "remediationNotes": []
}
```

### Step 4: Check the Evaluation

Look at the `evaluation` object to see quality scores:

```json
"evaluation": {
  "overallPass": true,
  "scores": {
    "grammaticalCorrectness": 1,
    "ageAppropriateness": 1,
    "conceptualAccuracy": 1,
    "instructionalClarity": 1,
    "boundaryPrecision": 1,
    "visualAlignment": 1
  }
}
```

- **1** = Pass
- **0** = Fail (with detailed reasons in `failureReasons`)

### Step 5: Access Generated Files

Files are saved automatically:

1. **Lesson JSON**: 
   ```
   src/app/data/vocabulary-lessons/vocabulary-[word].json
   ```

2. **Plan Markdown**: 
   ```
   src/app/data/vocabulary-plans/vocabulary-[word]-plan.md
   ```

3. **Evaluation Report**: 
   ```
   src/app/data/vocabulary-evaluations/vocabulary-[word]-eval-[timestamp].json
   ```

## 📚 Understanding the Lesson Structure

Each generated lesson contains:

### 1. Introduction (1-2 steps)
- Introduces word from source context
- Engages student interest

### 2. Core Meaning (2-3 steps)
- Student-friendly definition
- Logical rule explanation (e.g., A & B)
- Gesture practice

### 3. Positive Boundary (6-8 steps)
- 3-4 examples showing the complete rule
- Varied contexts
- Consistent teacher phrasing

### 4. Negative Boundary (6-9 steps)
- Systematic testing of rule violations
- Minimal difference examples
- Clear reasoning

### 5. Test Understanding (8-10 steps)
- Yes/No questions
- Reasoning practice
- Component analysis

### 6. Connect to Source (2-3 steps)
- Return to original context
- Confirm understanding

## 🔧 Advanced Features

### Batch Processing

Generate multiple lessons at once:

```typescript
import { orchestrator } from '@/app/vocabulary-generator/orchestrator';

const requests = [
  { word: 'analyze', gradeLevel: 6, tier: 2 },
  { word: 'synthesize', gradeLevel: 6, tier: 2 },
  { word: 'evaluate', gradeLevel: 6, tier: 2 }
];

const results = await orchestrator.generateBatch(requests);
```

### Status Checking

Check generation progress:

```bash
# Get status of a lesson being generated
curl http://localhost:3000/api/vocabulary-generator?lessonId=vocabulary-analyze
```

Response:
```json
{
  "lessonId": "vocabulary-analyze",
  "status": "evaluating",
  "progress": 75,
  "currentStage": "Evaluating lesson quality..."
}
```

### Direct Service Access

Use individual services for custom workflows:

```typescript
import { 
  sourceContextService,
  planningService,
  generationService,
  evaluationService
} from '@/app/vocabulary-generator';

// Custom workflow
const context = await sourceContextService.findContext('whisper', 3);
const plan = await planningService.createPlan(request, context);
const lesson = await generationService.generateLesson(plan);
const evaluation = await evaluationService.evaluate(lesson, 3);
```

## 📊 Logical Rule Types

The system supports various logical structures:

### Simple AND Rule (A & B)
- **Example**: "instinctively" = Without thinking (A) AND Automatic (B)
- **Tests**: A&B ✓, A&~B ✗, ~A&B ✗, ~A&~B ✗

### OR Rule (A | B)
- **Example**: "transparent" = See-through (A) OR Clear meaning (B)
- **Tests**: A&B ✓, A&~B ✓, ~A&B ✓, ~A&~B ✗

### Complex Rules (A & B & C)
- **Example**: "whisper" = Quiet (A) AND Intentional (B) AND Communication (C)
- **Tests**: All 8 combinations

## 🛠️ Troubleshooting

### Common Issues

1. **"Lesson validation failed"**
   - The system will attempt auto-fix
   - Check logs for specific validation errors

2. **"Evaluation failed"**
   - System will attempt remediation (up to 3 times)
   - Check `remediationNotes` for details

3. **"Source context not found"**
   - System will generate appropriate context
   - Web search integration can be enhanced

### Environment Setup

Ensure your `.env` file contains:
```
GEMINI_API_KEY=your_api_key_here
```

### Rate Limits

- API calls are rate-limited
- Batch processing includes delays
- Maximum 3 concurrent requests

## 📈 Quality Metrics

Monitor lesson quality through:

1. **Evaluation Scores**: Binary pass/fail on 6 criteria
2. **Remediation Attempts**: 0 = perfect first try
3. **Logical Coverage**: Complete = all cases tested
4. **File Sizes**: Typical lesson is 15-25 KB

## 🎓 Best Practices

1. **Word Selection**
   - Choose words students will encounter frequently
   - Consider cross-curricular utility
   - Match tier to student needs

2. **Grade Level Accuracy**
   - Be precise with grade level
   - System adjusts complexity automatically
   - K = 0, grades 1-12 = 1-12

3. **Review Generated Content**
   - Check source context relevance
   - Verify examples are age-appropriate
   - Confirm logical coverage is complete

4. **Integration Tips**
   - Cache generated lessons
   - Implement progress tracking
   - Add student performance metrics

## 📝 Example Workflows

### Curriculum Planning
```typescript
// Generate lessons for a unit vocabulary list
const unitWords = [
  { word: 'hypothesis', gradeLevel: 7, tier: 3 },
  { word: 'variable', gradeLevel: 7, tier: 3 },
  { word: 'constant', gradeLevel: 7, tier: 3 },
  { word: 'conclusion', gradeLevel: 7, tier: 2 }
];

const lessons = await orchestrator.generateBatch(unitWords);
```

### Quality Assurance
```typescript
// Generate and verify lesson quality
const result = await generateVocabularyLesson('meticulous', 8, 2);

if (!result.evaluation.overallPass) {
  console.log('Quality issues found:');
  result.evaluation.failureReasons.forEach(reason => {
    console.log(`- ${reason.category}: ${reason.description}`);
  });
}
```

### Custom Lesson Enhancement
```typescript
// Add custom examples to a generated lesson
const result = await generateVocabularyLesson('collaborate', 5, 2);
const lesson = result.lesson;

// Modify or add steps as needed
lesson.steps.push({
  id: lesson.steps.length + 1,
  teacher: "Let's practice using 'collaborate' in your own sentence.",
  expectedResponse: "[Student creates sentence with 'collaborate']",
  responseType: "action",
  part: "Step 4: Test Understanding",
  visual: {
    type: "text_only",
    content: {
      text: "Create your own sentence:",
      subtitle: "Use 'collaborate' correctly"
    }
  }
});
```

## 📚 Resources

- **Example Files**: See `src/app/vocabulary-generator/examples/`
- **API Documentation**: See `src/app/vocabulary-generator/README.md`
- **Type Definitions**: See `src/app/vocabulary-generator/types.ts`

## 🤝 Support

For issues or questions:
1. Check the logs in console
2. Review evaluation failure reasons
3. Examine remediation notes
4. Check example files for reference

Happy teaching! 🎉

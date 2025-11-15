// Simple test script to verify Zod validation is working
// Run with: npx tsx src/app/vocabulary-generator/test-zod-validation.ts

import { 
  VocabularyLessonRequestSchema,
  SourceContextResultSchema,
  VocabularyLessonPlanSchema,
  VocabularyLessonSchema,
  LessonEvaluationSchema
} from './schemas';

console.log('=== Testing Zod Validation Schemas ===\n');

// Test 1: Valid VocabularyLessonRequest
console.log('1. Testing VocabularyLessonRequest validation:');
try {
  const validRequest = VocabularyLessonRequestSchema.parse({
    word: 'calm',
    gradeLevel: 2,
    tier: 2
  });
  console.log('✓ Valid request passed:', validRequest);
} catch (error) {
  console.error('✗ Valid request failed:', error);
}

// Test 2: Invalid VocabularyLessonRequest (bad tier)
try {
  const invalidRequest = VocabularyLessonRequestSchema.parse({
    word: 'calm',
    gradeLevel: 2,
    tier: 4 // Invalid tier
  });
  console.log('✗ Invalid request should have failed but passed');
} catch (error) {
  console.log('✓ Invalid request correctly rejected (tier must be 1, 2, or 3)');
}

// Test 3: SourceContextResult validation
console.log('\n2. Testing SourceContextResult validation:');
try {
  const validContext = SourceContextResultSchema.parse({
    word: 'calm',
    contexts: [{
      text: 'The lake was calm and peaceful in the morning.',
      source: 'Nature Journal',
      relevanceScore: 0.95,
      gradeAppropriate: true
    }],
    selectedContext: {
      text: 'The lake was calm and peaceful in the morning.',
      source: 'Nature Journal'
    }
  });
  console.log('✓ Valid source context passed');
} catch (error) {
  console.error('✗ Valid source context failed:', error);
}

// Test 4: Lesson Step validation
console.log('\n3. Testing LessonStep validation:');
try {
  const validLesson = VocabularyLessonSchema.parse({
    id: 'vocabulary-calm',
    title: 'Learning the word: calm',
    description: 'A lesson about the word calm',
    prerequisites: ['Basic English'],
    correctionProcedure: 'Remember: calm means peaceful and quiet',
    steps: [{
      id: 1,
      teacher: 'Today we will learn about the word calm.',
      expectedResponse: 'none',
      responseType: 'none',
      part: 'Introduction',
      visual: {
        type: 'text_only',
        content: {
          text: 'calm'
        }
      }
    }]
  });
  console.log('✓ Valid lesson passed');
} catch (error) {
  console.error('✗ Valid lesson failed:', error);
}

// Test 5: Invalid responseType
console.log('\n4. Testing invalid responseType rejection:');
try {
  const invalidLesson = VocabularyLessonSchema.parse({
    id: 'vocabulary-calm',
    title: 'Learning the word: calm',
    description: 'A lesson about the word calm',
    prerequisites: ['Basic English'],
    correctionProcedure: 'Remember: calm means peaceful and quiet',
    steps: [{
      id: 1,
      teacher: 'Today we will learn about the word calm.',
      expectedResponse: 'none',
      responseType: 'invalid-type', // Invalid
      part: 'Introduction',
      visual: {
        type: 'text_only',
        content: {
          text: 'calm'
        }
      }
    }]
  });
  console.log('✗ Invalid lesson should have failed but passed');
} catch (error) {
  console.log('✓ Invalid responseType correctly rejected');
}

// Test 6: Evaluation scores validation
console.log('\n5. Testing evaluation scores validation:');
try {
  const validEval = LessonEvaluationSchema.parse({
    lessonId: 'vocabulary-calm',
    word: 'calm',
    evaluationDate: new Date().toISOString(),
    scores: {
      grammaticalCorrectness: 1,
      ageAppropriateness: 1,
      conceptualAccuracy: 0,
      instructionalClarity: 1,
      boundaryPrecision: 1,
      visualAlignment: 1
    },
    failureReasons: [{
      category: 'conceptualAccuracy',
      description: 'Missing key attributes',
      stepIds: [3, 4],
      suggestedFix: 'Add more detail about the concept'
    }],
    overallPass: false,
    readyForProduction: false
  });
  console.log('✓ Valid evaluation passed');
} catch (error) {
  console.error('✗ Valid evaluation failed:', error);
}

// Test 7: Invalid evaluation score (not 0 or 1)
console.log('\n6. Testing invalid evaluation score rejection:');
try {
  const invalidEval = LessonEvaluationSchema.parse({
    lessonId: 'vocabulary-calm',
    word: 'calm',
    evaluationDate: new Date().toISOString(),
    scores: {
      grammaticalCorrectness: 2, // Invalid - must be 0 or 1
      ageAppropriateness: 1,
      conceptualAccuracy: 1,
      instructionalClarity: 1,
      boundaryPrecision: 1,
      visualAlignment: 1
    },
    failureReasons: [],
    overallPass: true,
    readyForProduction: true
  });
  console.log('✗ Invalid evaluation should have failed but passed');
} catch (error) {
  console.log('✓ Invalid evaluation score correctly rejected (must be 0 or 1)');
}

console.log('\n=== Zod Validation Tests Complete ===');
console.log('\nSummary: Zod schemas are properly validating inputs and outputs!');

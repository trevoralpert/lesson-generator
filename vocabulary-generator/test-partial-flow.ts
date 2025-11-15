// Test just the source context retrieval with validation
// Run with: GEMINI_API_KEY=your_key npx tsx src/app/vocabulary-generator/test-partial-flow.ts

// Load environment variables
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import { VocabularyLessonRequestSchema } from './schemas';
import { sourceContextService } from './sourceContextService';

async function testPartialFlow() {
  console.log('=== Testing Partial Vocabulary Generation Flow ===\n');
  
  // Test request
  const request = {
    word: 'calm',
    gradeLevel: 2,
    tier: 2
  };
  
  try {
    // Validate request
    console.log('1. Validating request...');
    const validatedRequest = VocabularyLessonRequestSchema.parse(request);
    console.log('✓ Request validated:', validatedRequest);
    
    // Test source context retrieval
    console.log('\n2. Testing source context retrieval...');
    const sourceContext = await sourceContextService.findContext(
      validatedRequest.word,
      validatedRequest.gradeLevel
    );
    
    console.log('✓ Source context retrieved successfully!');
    console.log('  Word:', sourceContext.word);
    console.log('  Contexts found:', sourceContext.contexts.length);
    console.log('  Selected context:', sourceContext.selectedContext.text);
    console.log('  Source:', sourceContext.selectedContext.source);
    
    console.log('\n✅ Partial flow test successful! Zod validation is working correctly.');
    console.log('The system validated inputs and successfully retrieved source context.');
    
  } catch (error) {
    if (error instanceof Error) {
      console.error('❌ Test failed:', error.message);
      if (error.message.includes('GEMINI_API_KEY')) {
        console.log('\nNote: The Gemini API key is required for this test.');
      }
    } else {
      console.error('❌ Test failed:', error);
    }
  }
}

// Run the test
if (require.main === module) {
  testPartialFlow().catch(console.error);
}

export { testPartialFlow };

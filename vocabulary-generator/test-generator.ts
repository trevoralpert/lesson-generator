// Simple test script for the vocabulary lesson generator
// Run with: npx tsx src/app/vocabulary-generator/test-generator.ts

// Load environment variables
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env file from project root
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import { orchestrator } from './orchestrator';
import { VocabularyLessonRequest } from './types';
import { VocabularyLessonRequestSchema } from './schemas';

async function testGenerator() {
  console.log('=== Vocabulary Lesson Generator Test ===\n');
  
  // Test word - Let's use a simple word from grade 2
  const request: VocabularyLessonRequest = {
    word: 'calm',
    gradeLevel: 2,
    tier: 2
  };
  
  // Validate the request
  try {
    const validated = VocabularyLessonRequestSchema.parse(request);
    console.log('✓ Request validated successfully');
  } catch (error) {
    console.error('✗ Request validation failed:', error);
    return;
  }
  
  console.log(`Testing with word: "${request.word}"`);
  console.log(`Grade Level: ${request.gradeLevel}`);
  console.log(`Tier: ${request.tier}\n`);
  
  try {
    // Generate lesson
    const result = await orchestrator.generateVocabularyLesson(request);
    
    if (result.success) {
      console.log('\n✅ GENERATION SUCCESSFUL!');
      console.log('=====================================');
      
      // Show source context
      console.log('\n📚 Source Context:');
      console.log(`Text: "${result.sourceContext?.selectedContext.text}"`);
      console.log(`Source: ${result.sourceContext?.selectedContext.source}`);
      
      // Show plan summary
      console.log('\n📋 Plan Summary:');
      console.log(`Logical Rule: ${result.plan?.coreMeaning.logicalStructure}`);
      console.log(`Definition: ${result.plan?.coreMeaning.studentFriendlyDefinition}`);
      console.log(`Components:`);
      result.plan?.coreMeaning.ruleComponents.forEach(comp => {
        console.log(`  - ${comp.label}: ${comp.description}`);
      });
      
      // Show lesson summary
      console.log('\n📖 Lesson Summary:');
      console.log(`Total Steps: ${result.lesson?.steps.length}`);
      console.log(`Step Breakdown:`);
      const stepCounts = result.lesson?.steps.reduce((acc, step) => {
        acc[step.part] = (acc[step.part] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      Object.entries(stepCounts || {}).forEach(([part, count]) => {
        console.log(`  - ${part}: ${count} steps`);
      });
      
      // Show evaluation results
      console.log('\n✔️ Evaluation Results:');
      console.log(`Overall Pass: ${result.evaluation?.overallPass ? '✅ YES' : '❌ NO'}`);
      console.log('Scores:');
      Object.entries(result.evaluation?.scores || {}).forEach(([category, score]) => {
        console.log(`  - ${category}: ${score ? '✅' : '❌'}`);
      });
      
      if (result.evaluation && !result.evaluation.overallPass) {
        console.log('\nFailure Reasons:');
        result.evaluation.failureReasons.forEach(failure => {
          console.log(`  - ${failure.category}: ${failure.description}`);
        });
      }
      
      // Show remediation info
      if (result.remediationAttempts && result.remediationAttempts > 0) {
        console.log(`\n🔧 Remediation: ${result.remediationAttempts} attempts`);
        result.remediationNotes?.forEach(note => {
          console.log(`  - ${note}`);
        });
      }
      
      // Save location
      console.log('\n💾 Files Saved:');
      console.log(`  - Lesson: src/app/data/vocabulary-lessons/${result.lessonId}.json`);
      console.log(`  - Plan: src/app/data/vocabulary-plans/vocabulary-${request.word}-plan.md`);
      
    } else {
      console.log('\n❌ GENERATION FAILED!');
      console.log(`Error: ${result.error}`);
    }
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
  }
  
  console.log('\n=== Test Complete ===');
}

// Run test if this file is executed directly
if (require.main === module) {
  testGenerator().catch(console.error);
}

export { testGenerator };

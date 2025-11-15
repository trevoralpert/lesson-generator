// Test script to generate a small sample of logical fallacies
// Load environment variables FIRST before any other imports
import dotenv from 'dotenv';
import { resolve, join } from 'path';
dotenv.config({ path: resolve(process.cwd(), '.env') });

import * as fs from 'fs/promises';
import { orchestrator } from './orchestrator';
import { VocabularyLessonRequest } from './types';

/**
 * Test with a small set of logical fallacies
 */
async function testSmallBatch() {
  console.log('=== Testing Logical Fallacies Generation (Small Batch) ===\n');
  
  // Test with 5 representative fallacies from different categories
  const testFallacies: VocabularyLessonRequest[] = [
    {
      word: 'Ad hominem',
      gradeLevel: 10,
      tier: 3
    },
    {
      word: 'Straw man fallacy',
      gradeLevel: 10,
      tier: 3
    },
    {
      word: 'Slippery slope',
      gradeLevel: 10,
      tier: 3
    },
    {
      word: 'Appeal to authority',
      gradeLevel: 10,
      tier: 3
    },
    {
      word: 'False dilemma',
      gradeLevel: 10,
      tier: 3
    }
  ];
  
  console.log('Testing with 5 common fallacies:');
  testFallacies.forEach(f => console.log(`  - ${f.word}`));
  console.log('\nThis will take approximately 25 minutes...\n');
  
  const results = [];
  
  for (let i = 0; i < testFallacies.length; i++) {
    const fallacy = testFallacies[i];
    console.log(`\n[${i + 1}/${testFallacies.length}] Generating: ${fallacy.word}`);
    console.log('─'.repeat(50));
    
    try {
      const startTime = Date.now();
      const result = await orchestrator.generateVocabularyLesson(fallacy);
      const duration = Math.round((Date.now() - startTime) / 1000);
      
      if (result.success && result.lesson) {
        console.log(`✓ Success! (${duration}s)`);
        console.log(`  - Lesson ID: ${result.lessonId}`);
        console.log(`  - Steps: ${result.lesson.steps.length}`);
        console.log(`  - Evaluation: ${result.evaluation?.overallPass ? 'PASSED' : 'NEEDS WORK'}`);
        
        results.push({
          word: fallacy.word,
          success: true,
          duration,
          lessonId: result.lessonId,
          passed: result.evaluation?.overallPass
        });
      } else {
        console.log(`✗ Failed: ${result.error}`);
        results.push({
          word: fallacy.word,
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      console.log(`✗ Error: ${error}`);
      results.push({
        word: fallacy.word,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('=== Test Summary ===');
  console.log('='.repeat(50) + '\n');
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  const passed = results.filter(r => r.success && r.passed);
  
  console.log(`Total: ${results.length}`);
  console.log(`Successful: ${successful.length} (${Math.round(successful.length / results.length * 100)}%)`);
  console.log(`Passed Evaluation: ${passed.length} (${Math.round(passed.length / results.length * 100)}%)`);
  console.log(`Failed: ${failed.length}`);
  
  if (successful.length > 0) {
    const avgDuration = successful.reduce((sum, r) => sum + (r.duration || 0), 0) / successful.length;
    console.log(`\nAverage generation time: ${Math.round(avgDuration)}s (${Math.round(avgDuration / 60)} minutes)`);
  }
  
  if (failed.length > 0) {
    console.log('\n=== Failed Fallacies ===');
    failed.forEach(f => {
      console.log(`- ${f.word}: ${f.error}`);
    });
  }
  
  // Save test results
  const testResultsPath = join(process.cwd(), 'test-fallacies-results.json');
  await fs.writeFile(testResultsPath, JSON.stringify(results, null, 2));
  console.log(`\n✓ Test results saved to: ${testResultsPath}`);
  
  // If all successful, show next steps
  if (failed.length === 0) {
    console.log('\n🎉 All tests passed! You can now run the full batch with:');
    console.log('   npm run generate-fallacies');
  } else {
    console.log('\n⚠️  Some tests failed. Please review the errors before running the full batch.');
  }
}

testSmallBatch()
  .then(() => {
    console.log('\n✅ Test completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });


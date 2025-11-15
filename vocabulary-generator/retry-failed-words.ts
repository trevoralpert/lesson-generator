// Load environment variables
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env file from project root
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import { batchOrchestrator } from './batch/batchOrchestrator';
import { VocabularyBatchItem } from './batch/batchTypes';

// Failed words from previous runs
const failedWords: VocabularyBatchItem[] = [
  // 4th grade failures
  { id: '4-usually', word: 'usually', gradeLevel: 4, tier: 2 },
  { id: '4-ascend', word: 'ascend', gradeLevel: 4, tier: 2 },
  { id: '4-jagged', word: 'jagged', gradeLevel: 4, tier: 2 },
  { id: '4-invisible', word: 'invisible', gradeLevel: 4, tier: 2 },
  
  // 5th grade failures
  { id: '5-identical', word: 'identical', gradeLevel: 5, tier: 2 },
  { id: '5-persuade', word: 'persuade', gradeLevel: 5, tier: 2 },
  { id: '5-independent', word: 'independent', gradeLevel: 5, tier: 2 }
];

async function retryFailedWords() {
  console.log('=== Retrying Failed Words ===\n');
  console.log(`Attempting to generate ${failedWords.length} previously failed words:`);
  failedWords.forEach(w => console.log(`  - ${w.word} (Grade ${w.gradeLevel})`));
  console.log('\nStarting generation with reduced concurrency...\n');

  try {
    const result = await batchOrchestrator.generateBatch({
      words: failedWords,
      maxConcurrent: 2, // Even lower concurrency for retries
      retryAttempts: 3,
      progressCallback: (progress) => {
        process.stdout.write('\x1b[2K\r');
        process.stdout.write(
          `Progress: ${progress.completed}/${progress.total} ` +
          `(${Math.round((progress.completed / progress.total) * 100)}%) ` +
          `Failed: ${progress.failed} ` +
          `Current: [${progress.currentWords.join(', ')}]`
        );
      }
    });
    
    process.stdout.write('\x1b[2K\r');
    
    console.log('\n=== Retry Results ===\n');
    console.log(`Success Rate: ${result.summary.successRate.toFixed(1)}%`);
    console.log(`Successful: ${result.summary.successCount}`);
    console.log(`Failed: ${result.summary.failureCount}`);
    
    if (result.successful.length > 0) {
      console.log('\n✓ Successfully generated:');
      result.successful.forEach(s => 
        console.log(`  - ${s.item.word} (${Math.round(s.duration / 1000)}s)`));
    }
    
    if (result.failed.length > 0) {
      console.log('\n✗ Still failed:');
      result.failed.forEach(f => 
        console.log(`  - ${f.item.word}: ${f.error} [${f.stage}]`));
    }
    
    console.log(`\n✓ Results saved to: src/app/data/vocabulary-lessons/${result.summary.batchId}/`);
    
  } catch (error) {
    console.error('\n❌ Retry process failed:', error);
    process.exit(1);
  }
}

// Run the retry
retryFailedWords()
  .then(() => {
    console.log('\n✅ Retry process completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Retry process error:', error);
    process.exit(1);
  });


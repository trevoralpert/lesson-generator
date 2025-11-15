// Load environment variables
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs/promises';

// Load .env file from project root
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import { batchOrchestrator } from './batch/batchOrchestrator';
import { VocabularyBatchItem } from './batch/batchTypes';
import { getAllVocabularyLists } from '../data/vocabulary-tier-lists/loader';

interface CLIOptions {
  grades?: number[];
  count: number;
  maxConcurrent: number;
}

function parseArgs(): CLIOptions {
  const args = process.argv.slice(2);
  const options: CLIOptions = {
    count: 5,
    maxConcurrent: 5
  };
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--grades':
        if (args[i + 1]) {
          options.grades = args[i + 1].split(',').map(g => {
            // Handle 'K' for kindergarten
            return g.toUpperCase() === 'K' ? 0 : parseInt(g);
          });
          i++;
        }
        break;
      case '--count':
        if (args[i + 1]) {
          options.count = parseInt(args[i + 1]);
          i++;
        }
        break;
      case '--concurrent':
        if (args[i + 1]) {
          options.maxConcurrent = parseInt(args[i + 1]);
          i++;
        }
        break;
    }
  }
  
  return options;
}

async function getGeneratedWords(): Promise<Set<string>> {
  const generatedWords = new Set<string>();
  const lessonsDir = path.join(__dirname, '../../data/vocabulary-lessons');
  
  try {
    const files = await fs.readdir(lessonsDir);
    for (const file of files) {
      if (file.endsWith('.json')) {
        // Extract word from filename (e.g., 'vocabulary-calm.json' -> 'calm')
        const match = file.match(/vocabulary-(.+)\.json$/);
        if (match) {
          generatedWords.add(match[1]);
        }
      }
    }
  } catch (error) {
    // Directory might not exist yet
  }
  
  return generatedWords;
}

async function selectWords(options: CLIOptions): Promise<VocabularyBatchItem[]> {
  const vocabularyLists = getAllVocabularyLists();
  const generatedWords = await getGeneratedWords();
  const selectedWords: VocabularyBatchItem[] = [];
  
  // Determine which grades to process
  const gradesToProcess = options.grades || Array.from(vocabularyLists.keys()).sort((a, b) => {
    // Sort grades numerically, with K (0) first
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'string') return -1;
    if (typeof b === 'string') return 1;
    return 0;
  });
  
  console.log('\n=== Word Selection ===');
  console.log(`Selecting ${options.count} words from each grade level...`);
  console.log(`Grades to process: ${gradesToProcess.map(g => g === 0 ? 'K' : g).join(', ')}`);
  console.log(`Already generated: ${generatedWords.size} words\n`);
  
  for (const gradeLevel of gradesToProcess) {
    const list = vocabularyLists.get(gradeLevel);
    if (!list) continue;
    
    // Filter out already generated words
    const availableWords = list.words.filter(word => !generatedWords.has(word));
    
    if (availableWords.length === 0) {
      console.log(`Grade ${gradeLevel === 0 ? 'K' : gradeLevel}: No new words available (all ${list.words.length} already generated)`);
      continue;
    }
    
    // Randomly select words
    const shuffled = [...availableWords].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(options.count, availableWords.length));
    
    console.log(`Grade ${gradeLevel === 0 ? 'K' : gradeLevel}: Selected ${selected.length} words from ${availableWords.length} available`);
    console.log(`  Words: ${selected.join(', ')}`);
    
    // Add to batch
    selected.forEach(word => {
      selectedWords.push({
        id: `${gradeLevel}-${word}`,
        word,
        gradeLevel: typeof gradeLevel === 'string' ? 0 : gradeLevel,
        tier: list.tier
      });
    });
  }
  
  return selectedWords;
}

async function runBatchGeneration() {
  console.log('=== Vocabulary Batch Generator ===\n');
  
  const options = parseArgs();
  const words = await selectWords(options);
  
  if (words.length === 0) {
    console.log('\nNo words to generate. All words may have already been processed.');
    return;
  }
  
  console.log(`\nTotal words to generate: ${words.length}`);
  console.log(`Max concurrent: ${options.maxConcurrent}`);
  console.log(`\nStarting batch generation...\n`);
  
  // Progress display
  let progressInterval: NodeJS.Timeout;
  const startTime = Date.now();
  
  try {
    const result = await batchOrchestrator.generateBatch({
      words,
      maxConcurrent: options.maxConcurrent,
      progressCallback: (progress) => {
        // Clear previous line and show progress
        process.stdout.write('\x1b[2K\r');
        process.stdout.write(
          `Progress: ${progress.completed}/${progress.total} ` +
          `(${Math.round((progress.completed / progress.total) * 100)}%) ` +
          `Failed: ${progress.failed} ` +
          `In Progress: ${progress.inProgress} ` +
          `[${progress.currentWords.slice(0, 3).join(', ')}${progress.inProgress > 3 ? '...' : ''}]`
        );
      }
    });
    
    // Clear progress line
    process.stdout.write('\x1b[2K\r');
    
    // Display results
    console.log('\n=== Batch Generation Complete ===\n');
    console.log(`Total Duration: ${Math.round((Date.now() - startTime) / 1000)}s`);
    console.log(`Success Rate: ${result.summary.successRate.toFixed(1)}%`);
    console.log(`Successful: ${result.summary.successCount}`);
    console.log(`Failed: ${result.summary.failureCount}`);
    console.log(`Average Generation Time: ${Math.round(result.summary.averageGenerationTime / 1000)}s per word`);
    
    // Grade level breakdown
    console.log('\n=== By Grade Level ===');
    Object.entries(result.summary.byGradeLevel).forEach(([grade, stats]) => {
      const displayGrade = grade === '0' ? 'K' : grade;
      console.log(`Grade ${displayGrade}: ${stats.success}/${stats.total} successful`);
    });
    
    // Failed words details
    if (result.failed.length > 0) {
      console.log('\n=== Failed Words ===');
      result.failed.forEach(failure => {
        console.log(`- ${failure.item.word} (Grade ${failure.item.gradeLevel}): ${failure.error} [${failure.stage}]`);
      });
    }
    
    console.log(`\n✓ Results saved to: src/app/data/vocabulary-lessons/${result.summary.batchId}/`);
    
  } catch (error) {
    console.error('\n\n❌ Batch generation failed:', error);
    process.exit(1);
  }
}

// Run the batch generator
runBatchGeneration()
  .then(() => {
    console.log('\n✅ Batch generation process completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Batch generation process failed:', error);
    process.exit(1);
  });

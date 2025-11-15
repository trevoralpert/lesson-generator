// Load environment variables FIRST before any other imports
import dotenv from 'dotenv';
import { resolve, join } from 'path';
dotenv.config({ path: resolve(process.cwd(), '.env') });

import * as fs from 'fs/promises';
import { batchOrchestrator } from './batch/batchOrchestrator';
import { VocabularyBatchItem } from './batch/batchTypes';

interface LogicalFallacy {
  name: string;
  definition: string;
  category: string;
}

/**
 * Parse the logical fallacies markdown file
 */
async function parseLogicalFallacies(filePath: string): Promise<LogicalFallacy[]> {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.split('\n');
  
  const fallacies: LogicalFallacy[] = [];
  let currentFallacy: Partial<LogicalFallacy> = {};
  let insideFallacy = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Check if this is a fallacy name (starts with * **)
    if (line.match(/^\*\s+\*\*(.+)\*\*$/)) {
      // Save previous fallacy if exists
      if (currentFallacy.name && currentFallacy.definition && currentFallacy.category) {
        fallacies.push(currentFallacy as LogicalFallacy);
      }
      
      // Start new fallacy
      const nameMatch = line.match(/^\*\s+\*\*(.+)\*\*$/);
      if (nameMatch) {
        currentFallacy = { name: nameMatch[1] };
        insideFallacy = true;
      }
    }
    // Check for definition line
    else if (insideFallacy && line.match(/^\*\s+\*Definition:\*/)) {
      const definitionMatch = line.match(/^\*\s+\*Definition:\*\s+(.+)$/);
      if (definitionMatch) {
        currentFallacy.definition = definitionMatch[1];
      }
    }
    // Check for category line
    else if (insideFallacy && line.match(/^\*\s+\*Category:\*/)) {
      const categoryMatch = line.match(/^\*\s+\*Category:\*\s+(.+)$/);
      if (categoryMatch) {
        currentFallacy.category = categoryMatch[1];
      }
    }
  }
  
  // Don't forget the last fallacy
  if (currentFallacy.name && currentFallacy.definition && currentFallacy.category) {
    fallacies.push(currentFallacy as LogicalFallacy);
  }
  
  return fallacies;
}

/**
 * Convert fallacies to batch items
 */
function createBatchItems(
  fallacies: LogicalFallacy[], 
  gradeLevel: number = 10
): VocabularyBatchItem[] {
  return fallacies.map(fallacy => ({
    id: `fallacy-${fallacy.name.toLowerCase().replace(/\s+/g, '-')}`,
    word: fallacy.name,
    gradeLevel: gradeLevel, // Logical fallacies are high school level
    tier: 3 as (1 | 2 | 3) // Academic vocabulary
  }));
}

/**
 * Export results to a portable format
 */
async function exportResults(batchId: string, outputDir: string): Promise<void> {
  const batchDir = join(
    process.cwd(),
    'src/app/data/vocabulary-lessons',
    batchId
  );
  
  // Create export directory
  await fs.mkdir(outputDir, { recursive: true });
  
  // Copy all JSON files
  const gradeDir = join(batchDir, `grade-10`);
  
  try {
    const files = await fs.readdir(gradeDir);
    
    // Create subdirectories in export
    const exportLessonsDir = join(outputDir, 'lessons');
    const exportPlansDir = join(outputDir, 'plans');
    const exportEvaluationsDir = join(outputDir, 'evaluations');
    const exportSourcesDir = join(outputDir, 'sources');
    
    await Promise.all([
      fs.mkdir(exportLessonsDir, { recursive: true }),
      fs.mkdir(exportPlansDir, { recursive: true }),
      fs.mkdir(exportEvaluationsDir, { recursive: true }),
      fs.mkdir(exportSourcesDir, { recursive: true })
    ]);
    
    // Copy lesson files
    for (const file of files) {
      if (file.endsWith('.json')) {
        const sourcePath = join(gradeDir, file);
        const destPath = join(exportLessonsDir, file);
        await fs.copyFile(sourcePath, destPath);
      }
    }
    
    // Copy batch summary
    const summaryPath = join(batchDir, 'batch-summary.json');
    const summaryDestPath = join(outputDir, 'batch-summary.json');
    try {
      await fs.copyFile(summaryPath, summaryDestPath);
    } catch (error) {
      console.log('Note: No batch summary found');
    }
    
    // Also check for plans, evaluations, and sources in the main data directories
    const dataDir = join(process.cwd(), 'src/app/data');
    
    // Copy plans
    try {
      const plansDir = join(dataDir, 'vocabulary-plans');
      const planFiles = await fs.readdir(plansDir);
      for (const file of planFiles) {
        if (file.includes('fallacy') || file.includes('fallacies')) {
          await fs.copyFile(
            join(plansDir, file),
            join(exportPlansDir, file)
          );
        }
      }
    } catch (error) {
      // Directory may not exist
    }
    
    // Copy evaluations
    try {
      const evalDir = join(dataDir, 'vocabulary-evaluations');
      const evalFiles = await fs.readdir(evalDir);
      for (const file of evalFiles) {
        if (file.includes('fallacy') || file.includes('fallacies')) {
          await fs.copyFile(
            join(evalDir, file),
            join(exportEvaluationsDir, file)
          );
        }
      }
    } catch (error) {
      // Directory may not exist
    }
    
    // Copy source contexts
    try {
      const sourcesDir = join(dataDir, 'vocabulary-sources');
      const sourceFiles = await fs.readdir(sourcesDir);
      for (const file of sourceFiles) {
        if (file.includes('fallacy') || file.includes('fallacies')) {
          await fs.copyFile(
            join(sourcesDir, file),
            join(exportSourcesDir, file)
          );
        }
      }
    } catch (error) {
      // Directory may not exist
    }
    
    // Create a README for the export
    const readme = `# Logical Fallacies Vocabulary Lessons

This directory contains automatically generated vocabulary lessons for logical fallacies.

## Contents

- **lessons/**: Complete lesson scripts with step-by-step instructions
- **plans/**: Lesson plans with educational metadata and structure
- **evaluations/**: Quality evaluations of each lesson
- **sources/**: Source context used for each word
- **batch-summary.json**: Summary of the generation process

## Usage

These files can be imported into any compatible educational system or LMS.
Each lesson follows the Direct Instruction format with:
- Core meaning definition
- Positive and negative examples
- Boundary testing
- Practice exercises

## Generated

Generated on: ${new Date().toISOString()}
Total lessons: ${files.filter(f => f.endsWith('.json')).length}
Grade level: 10 (High School)
Tier: 3 (Academic vocabulary)
`;
    
    await fs.writeFile(join(outputDir, 'README.md'), readme);
    
    console.log(`\n✅ Export complete! Files saved to: ${outputDir}`);
    
  } catch (error) {
    console.error('Error during export:', error);
    throw error;
  }
}

async function main() {
  console.log('=== Logical Fallacies Vocabulary Generator ===\n');
  
  // Parse the markdown file
  const markdownPath = join(process.cwd(), 'logical_fallacies_with_examples.md');
  console.log(`Reading fallacies from: ${markdownPath}`);
  
  const fallacies = await parseLogicalFallacies(markdownPath);
  console.log(`✓ Parsed ${fallacies.length} logical fallacies\n`);
  
  // Show some stats
  const categories = new Set(fallacies.map(f => f.category));
  console.log(`Categories found: ${categories.size}`);
  console.log(`Sample fallacies:`);
  fallacies.slice(0, 5).forEach(f => {
    console.log(`  - ${f.name} (${f.category})`);
  });
  console.log('  ...\n');
  
  // Create batch items
  const batchItems = createBatchItems(fallacies, 10);
  console.log(`Created ${batchItems.length} batch items for generation\n`);
  
  // Confirm before proceeding
  console.log('⚠️  This will generate vocabulary lessons for all fallacies.');
  console.log('   Estimated time: ~5 minutes per fallacy');
  console.log(`   Total estimated time: ~${Math.round((batchItems.length * 5) / 60)} hours\n`);
  
  // Start batch generation
  console.log('Starting batch generation...\n');
  
  const startTime = Date.now();
  
  try {
    const result = await batchOrchestrator.generateBatch({
      words: batchItems,
      maxConcurrent: 3, // Process 3 at a time
      batchId: `logical-fallacies-${Date.now()}`,
      progressCallback: (progress) => {
        // Clear previous line and show progress
        process.stdout.write('\x1b[2K\r');
        const percent = Math.round((progress.completed / progress.total) * 100);
        const bar = '█'.repeat(Math.floor(percent / 2)) + '░'.repeat(50 - Math.floor(percent / 2));
        process.stdout.write(
          `[${bar}] ${percent}% | ` +
          `${progress.completed}/${progress.total} completed | ` +
          `${progress.failed} failed | ` +
          `${progress.inProgress} in progress`
        );
      }
    });
    
    // Clear progress line
    process.stdout.write('\x1b[2K\r');
    
    // Display results
    console.log('\n\n=== Generation Complete ===\n');
    console.log(`Total Duration: ${Math.round((Date.now() - startTime) / 1000 / 60)} minutes`);
    console.log(`Success Rate: ${result.summary.successRate.toFixed(1)}%`);
    console.log(`Successful: ${result.summary.successCount}/${result.summary.totalWords}`);
    console.log(`Failed: ${result.summary.failureCount}`);
    console.log(`Average Time: ${Math.round(result.summary.averageGenerationTime / 1000 / 60)} minutes per fallacy`);
    
    // Failed words details
    if (result.failed.length > 0) {
      console.log('\n=== Failed Fallacies ===');
      result.failed.forEach(failure => {
        console.log(`- ${failure.item.word}: ${failure.error} [${failure.stage}]`);
      });
    }
    
    // Export to portable format
    console.log('\n=== Exporting Results ===\n');
    const exportDir = join(process.cwd(), 'logical-fallacies-export');
    await exportResults(result.summary.batchId, exportDir);
    
    console.log('\n✅ All done! You can now copy the export directory to another repository.');
    console.log(`   Export location: ${exportDir}`);
    
  } catch (error) {
    console.error('\n\n❌ Batch generation failed:', error);
    process.exit(1);
  }
}

// Run the generator
main()
  .then(() => {
    console.log('\n✅ Process completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Process failed:', error);
    process.exit(1);
  });


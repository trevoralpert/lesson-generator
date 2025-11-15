// Standalone export script for logical fallacies lessons
import * as path from 'path';
import * as fs from 'fs/promises';

interface ExportOptions {
  batchId?: string;
  outputDir?: string;
}

/**
 * Export all logical fallacy lessons to a portable format
 */
async function exportLogicalFallacies(options: ExportOptions = {}): Promise<void> {
  const outputDir = options.outputDir || path.join(process.cwd(), 'logical-fallacies-export');
  const dataDir = path.join(process.cwd(), 'src/app/data');
  
  console.log('=== Exporting Logical Fallacies ===\n');
  console.log(`Output directory: ${outputDir}\n`);
  
  // Create export directories
  const exportLessonsDir = path.join(outputDir, 'lessons');
  const exportPlansDir = path.join(outputDir, 'plans');
  const exportEvaluationsDir = path.join(outputDir, 'evaluations');
  const exportSourcesDir = path.join(outputDir, 'sources');
  
  await Promise.all([
    fs.mkdir(exportLessonsDir, { recursive: true }),
    fs.mkdir(exportPlansDir, { recursive: true }),
    fs.mkdir(exportEvaluationsDir, { recursive: true }),
    fs.mkdir(exportSourcesDir, { recursive: true })
  ]);
  
  let totalExported = 0;
  
  // If batchId is provided, export from that specific batch
  if (options.batchId) {
    console.log(`Exporting from batch: ${options.batchId}\n`);
    
    const batchDir = path.join(dataDir, 'vocabulary-lessons', options.batchId);
    const gradeDir = path.join(batchDir, 'grade-10');
    
    try {
      const files = await fs.readdir(gradeDir);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          await fs.copyFile(
            path.join(gradeDir, file),
            path.join(exportLessonsDir, file)
          );
          totalExported++;
        }
      }
      
      // Copy batch summary
      try {
        await fs.copyFile(
          path.join(batchDir, 'batch-summary.json'),
          path.join(outputDir, 'batch-summary.json')
        );
      } catch (error) {
        console.log('Note: No batch summary found');
      }
    } catch (error) {
      console.error(`Error accessing batch directory: ${error}`);
    }
  } else {
    // Export all lessons containing "fallacy" in the name
    console.log('Searching all vocabulary data for logical fallacies...\n');
    
    // Export lessons
    try {
      const lessonsDir = path.join(dataDir, 'vocabulary-lessons');
      const files = await fs.readdir(lessonsDir);
      
      for (const file of files) {
        if (file.endsWith('.json') && (file.includes('fallacy') || file.includes('fallacies'))) {
          await fs.copyFile(
            path.join(lessonsDir, file),
            path.join(exportLessonsDir, file)
          );
          totalExported++;
        }
      }
      
      console.log(`✓ Exported ${totalExported} lessons`);
    } catch (error) {
      console.log('Note: No lessons directory found');
    }
  }
  
  // Export plans
  try {
    const plansDir = path.join(dataDir, 'vocabulary-plans');
    const planFiles = await fs.readdir(plansDir);
    let planCount = 0;
    
    for (const file of planFiles) {
      if (file.includes('fallacy') || file.includes('fallacies')) {
        await fs.copyFile(
          path.join(plansDir, file),
          path.join(exportPlansDir, file)
        );
        planCount++;
      }
    }
    
    console.log(`✓ Exported ${planCount} plans`);
  } catch (error) {
    console.log('Note: No plans directory found');
  }
  
  // Export evaluations
  try {
    const evalDir = path.join(dataDir, 'vocabulary-evaluations');
    const evalFiles = await fs.readdir(evalDir);
    let evalCount = 0;
    
    for (const file of evalFiles) {
      if (file.includes('fallacy') || file.includes('fallacies')) {
        await fs.copyFile(
          path.join(evalDir, file),
          path.join(exportEvaluationsDir, file)
        );
        evalCount++;
      }
    }
    
    console.log(`✓ Exported ${evalCount} evaluations`);
  } catch (error) {
    console.log('Note: No evaluations directory found');
  }
  
  // Export source contexts
  try {
    const sourcesDir = path.join(dataDir, 'vocabulary-sources');
    const sourceFiles = await fs.readdir(sourcesDir);
    let sourceCount = 0;
    
    for (const file of sourceFiles) {
      if (file.includes('fallacy') || file.includes('fallacies')) {
        await fs.copyFile(
          path.join(sourcesDir, file),
          path.join(exportSourcesDir, file)
        );
        sourceCount++;
      }
    }
    
    console.log(`✓ Exported ${sourceCount} source contexts`);
  } catch (error) {
    console.log('Note: No sources directory found');
  }
  
  // Create a comprehensive index
  const indexData = {
    exportDate: new Date().toISOString(),
    totalLessons: totalExported,
    gradeLevel: 10,
    tier: 3,
    subject: 'Logical Fallacies',
    directories: {
      lessons: 'lessons/',
      plans: 'plans/',
      evaluations: 'evaluations/',
      sources: 'sources/'
    }
  };
  
  await fs.writeFile(
    path.join(outputDir, 'index.json'),
    JSON.stringify(indexData, null, 2)
  );
  
  // Create README
  const readme = `# Logical Fallacies Vocabulary Lessons

This directory contains automatically generated vocabulary lessons for logical fallacies.

## Contents

- **lessons/**: Complete lesson scripts with step-by-step instructions (${totalExported} lessons)
- **plans/**: Lesson plans with educational metadata and structure
- **evaluations/**: Quality evaluations of each lesson
- **sources/**: Source context used for each word
- **index.json**: Metadata about this export

## Structure

Each lesson follows the Direct Instruction format:

1. **Introduction**: Context from source material
2. **Core Meaning**: Critical attributes and logical structure
3. **Positive Boundary**: Examples that satisfy the definition
4. **Negative Boundary**: Near-misses that help clarify boundaries
5. **Test Understanding**: Practice exercises
6. **Connect to Source**: Tie back to authentic usage

## Usage

These files can be imported into any compatible educational system or LMS.
All files are in JSON format for easy parsing and integration.

### File Naming Convention

- Lessons: \`vocabulary-[fallacy-name].json\`
- Plans: \`plan-[fallacy-name].md\`
- Evaluations: \`eval-[fallacy-name].json\`
- Sources: \`source-[fallacy-name].json\`

## Educational Metadata

- **Grade Level**: 10 (High School)
- **Tier**: 3 (Academic vocabulary)
- **Subject Area**: Critical Thinking / Logic
- **Teaching Method**: Direct Instruction

## Generated

- Export Date: ${new Date().toISOString()}
- Total Lessons: ${totalExported}
- Generator: Vocabulary Lesson Generator v1.0

## License

See LICENSE file in repository root.
`;
  
  await fs.writeFile(path.join(outputDir, 'README.md'), readme);
  
  // Create a manifest file listing all lessons
  try {
    const lessonFiles = await fs.readdir(exportLessonsDir);
    const manifest = {
      totalLessons: lessonFiles.length,
      lessons: lessonFiles.map(file => ({
        filename: file,
        fallacyName: file.replace('vocabulary-', '').replace('.json', '').replace(/-/g, ' ')
      }))
    };
    
    await fs.writeFile(
      path.join(outputDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2)
    );
  } catch (error) {
    console.log('Note: Could not create manifest');
  }
  
  console.log(`\n✅ Export complete!`);
  console.log(`   Location: ${outputDir}`);
  console.log(`   Total files: ${totalExported} lessons + supporting materials`);
}

// Parse command line arguments
function parseArgs(): ExportOptions {
  const args = process.argv.slice(2);
  const options: ExportOptions = {};
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--batch':
      case '-b':
        if (args[i + 1]) {
          options.batchId = args[i + 1];
          i++;
        }
        break;
      case '--output':
      case '-o':
        if (args[i + 1]) {
          options.outputDir = args[i + 1];
          i++;
        }
        break;
      case '--help':
      case '-h':
        console.log(`
Usage: npm run export-fallacies [options]

Options:
  -b, --batch <id>     Export from specific batch ID
  -o, --output <dir>   Output directory (default: ./logical-fallacies-export)
  -h, --help          Show this help message

Examples:
  npm run export-fallacies
  npm run export-fallacies --batch logical-fallacies-1234567890
  npm run export-fallacies --output ./my-export-folder
        `);
        process.exit(0);
    }
  }
  
  return options;
}

// Main execution
async function main() {
  const options = parseArgs();
  await exportLogicalFallacies(options);
}

main()
  .then(() => {
    console.log('\n✅ Export completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Export failed:', error);
    process.exit(1);
  });


// Verification script to check if system is ready for logical fallacies generation
import * as fs from 'fs/promises';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment
dotenv.config({ path: path.join(__dirname, '../../../.env') });

interface CheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message: string;
  required: boolean;
}

const checks: CheckResult[] = [];

async function checkFile(filePath: string, description: string, required: boolean = true): Promise<void> {
  try {
    await fs.access(filePath);
    const stats = await fs.stat(filePath);
    checks.push({
      name: description,
      status: 'pass',
      message: `Found (${Math.round(stats.size / 1024)}KB)`,
      required
    });
  } catch {
    checks.push({
      name: description,
      status: required ? 'fail' : 'warn',
      message: 'Not found',
      required
    });
  }
}

async function checkDirectory(dirPath: string, description: string, required: boolean = true): Promise<void> {
  try {
    await fs.access(dirPath);
    const stats = await fs.stat(dirPath);
    if (stats.isDirectory()) {
      checks.push({
        name: description,
        status: 'pass',
        message: 'Exists',
        required
      });
    } else {
      checks.push({
        name: description,
        status: 'fail',
        message: 'Not a directory',
        required
      });
    }
  } catch {
    checks.push({
      name: description,
      status: required ? 'fail' : 'warn',
      message: 'Does not exist',
      required
    });
  }
}

function checkEnvVar(varName: string, description: string, required: boolean = true): void {
  const value = process.env[varName];
  if (value && value.length > 0) {
    const masked = value.substring(0, 8) + '...' + value.substring(value.length - 4);
    checks.push({
      name: description,
      status: 'pass',
      message: `Set (${masked})`,
      required
    });
  } else {
    checks.push({
      name: description,
      status: required ? 'fail' : 'warn',
      message: 'Not set',
      required
    });
  }
}

async function checkDiskSpace(): Promise<void> {
  // This is a simplified check - actual implementation would use OS-specific calls
  try {
    const testFile = path.join(process.cwd(), '.disk-test-temp');
    const buffer = Buffer.alloc(100 * 1024 * 1024); // 100MB test
    await fs.writeFile(testFile, buffer);
    await fs.unlink(testFile);
    
    checks.push({
      name: 'Disk Space',
      status: 'pass',
      message: 'Sufficient (>100MB available)',
      required: true
    });
  } catch {
    checks.push({
      name: 'Disk Space',
      status: 'warn',
      message: 'Could not verify',
      required: true
    });
  }
}

async function checkNodeVersion(): Promise<void> {
  const version = process.version;
  const major = parseInt(version.split('.')[0].substring(1));
  
  if (major >= 18) {
    checks.push({
      name: 'Node.js Version',
      status: 'pass',
      message: `${version} (>= 18.0.0)`,
      required: true
    });
  } else {
    checks.push({
      name: 'Node.js Version',
      status: 'fail',
      message: `${version} (need >= 18.0.0)`,
      required: true
    });
  }
}

async function parseLogicalFallacies(): Promise<number> {
  const filePath = path.join(process.cwd(), 'logical_fallacies_with_examples.md');
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const lines = content.split('\n');
    
    let count = 0;
    for (const line of lines) {
      if (line.match(/^\*\s+\*\*(.+)\*\*$/)) {
        count++;
      }
    }
    
    if (count > 0) {
      checks.push({
        name: 'Fallacies Parsed',
        status: 'pass',
        message: `${count} fallacies found`,
        required: true
      });
      return count;
    } else {
      checks.push({
        name: 'Fallacies Parsed',
        status: 'fail',
        message: 'No fallacies found in file',
        required: true
      });
      return 0;
    }
  } catch {
    checks.push({
      name: 'Fallacies Parsed',
      status: 'fail',
      message: 'Could not parse file',
      required: true
    });
    return 0;
  }
}

async function runVerification() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║  Logical Fallacies Generator - System Verification    ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  console.log('Running checks...\n');
  
  // Run all checks
  await checkNodeVersion();
  checkEnvVar('OPENAI_API_KEY', 'OpenAI API Key', true);
  checkEnvVar('GEMINI_API_KEY', 'Gemini API Key', true);
  await checkFile(path.join(process.cwd(), 'logical_fallacies_with_examples.md'), 'Input File (logical_fallacies_with_examples.md)', true);
  await checkFile(path.join(process.cwd(), '.env'), '.env File', true);
  await checkFile(path.join(process.cwd(), 'package.json'), 'package.json', true);
  await checkDirectory(path.join(process.cwd(), 'src/app/vocabulary-generator'), 'Vocabulary Generator', true);
  await checkDirectory(path.join(process.cwd(), 'src/app/data'), 'Data Directory', false);
  await checkDiskSpace();
  const fallacyCount = await parseLogicalFallacies();
  
  // Display results
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('VERIFICATION RESULTS:\n');
  
  let passCount = 0;
  let failCount = 0;
  let warnCount = 0;
  
  for (const check of checks) {
    const icon = check.status === 'pass' ? '✓' : check.status === 'fail' ? '✗' : '⚠';
    const color = check.status === 'pass' ? '\x1b[32m' : check.status === 'fail' ? '\x1b[31m' : '\x1b[33m';
    const reset = '\x1b[0m';
    
    console.log(`${color}${icon}${reset} ${check.name.padEnd(35)} ${check.message}`);
    
    if (check.status === 'pass') passCount++;
    if (check.status === 'fail') failCount++;
    if (check.status === 'warn') warnCount++;
  }
  
  console.log('\n═══════════════════════════════════════════════════════\n');
  
  // Summary
  console.log('SUMMARY:\n');
  console.log(`  ✓ Passed:   ${passCount}`);
  console.log(`  ✗ Failed:   ${failCount}`);
  console.log(`  ⚠ Warnings: ${warnCount}`);
  console.log(`  Total:      ${checks.length}`);
  
  // Estimate
  if (fallacyCount > 0) {
    const estimatedMinutes = fallacyCount * 5;
    const estimatedHours = Math.floor(estimatedMinutes / 60);
    const estimatedCost = Math.round(fallacyCount * 0.50); // ~$0.50 per fallacy
    
    console.log('\n───────────────────────────────────────────────────────\n');
    console.log('GENERATION ESTIMATES:\n');
    console.log(`  Fallacies to generate: ${fallacyCount}`);
    console.log(`  Estimated time:        ~${estimatedHours} hours ${estimatedMinutes % 60} minutes`);
    console.log(`  Estimated cost:        ~$${estimatedCost} (varies by usage)`);
    console.log(`  Concurrency:           3 at a time`);
    console.log(`  Storage needed:        ~50MB`);
  }
  
  console.log('\n═══════════════════════════════════════════════════════\n');
  
  // Recommendations
  const requiredFails = checks.filter(c => c.required && c.status === 'fail');
  
  if (requiredFails.length === 0 && failCount === 0) {
    console.log('✅ READY TO GENERATE!\n');
    console.log('Next steps:');
    console.log('  1. Test with small batch:  npm run generate:fallacies-test');
    console.log('  2. Generate all fallacies: npm run generate:fallacies');
    console.log('  3. Export results:         npm run export:fallacies\n');
  } else if (requiredFails.length === 0) {
    console.log('⚠️  READY WITH WARNINGS\n');
    console.log('You can proceed, but some optional checks failed.');
    console.log('Run: npm run generate:fallacies-test\n');
  } else {
    console.log('❌ NOT READY\n');
    console.log('Please fix the following required items:\n');
    requiredFails.forEach(check => {
      console.log(`  • ${check.name}: ${check.message}`);
    });
    console.log('\nSetup instructions:');
    console.log('  1. Ensure .env file exists with API keys');
    console.log('  2. Run: npm install');
    console.log('  3. Verify logical_fallacies_with_examples.md is in project root');
    console.log('  4. Run this script again\n');
  }
  
  // Documentation links
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('DOCUMENTATION:\n');
  console.log('  • Quick Start:   FALLACIES_QUICK_START.md');
  console.log('  • Full Guide:    LOGICAL_FALLACIES_GUIDE.md');
  console.log('  • Summary:       FALLACIES_IMPLEMENTATION_SUMMARY.md\n');
  
  // Exit with appropriate code
  process.exit(requiredFails.length > 0 ? 1 : 0);
}

// Run verification
runVerification().catch(error => {
  console.error('Verification script error:', error);
  process.exit(1);
});


import fs from 'fs/promises';
import path from 'path';
import { 
  VocabularyLesson, 
  VocabularyLessonPlan, 
  LessonEvaluation, 
  SourceContextResult 
} from '../types';

const DATA_DIR = path.join(process.cwd(), 'generated-lessons');

export class FileManager {
  private ensureDir = async (dirPath: string): Promise<void> => {
    try {
      await fs.access(dirPath);
    } catch {
      await fs.mkdir(dirPath, { recursive: true });
    }
  };

  // Save lesson to JSON file
  async saveLesson(lesson: VocabularyLesson): Promise<string> {
    const dirPath = path.join(DATA_DIR, 'vocabulary-lessons');
    await this.ensureDir(dirPath);
    
    const fileName = `${lesson.id}.json`;
    const filePath = path.join(dirPath, fileName);
    
    await fs.writeFile(filePath, JSON.stringify(lesson, null, 2));
    return filePath;
  }

  // Save plan to markdown file
  async savePlan(plan: VocabularyLessonPlan): Promise<string> {
    const dirPath = path.join(DATA_DIR, 'vocabulary-plans');
    await this.ensureDir(dirPath);
    
    const fileName = `vocabulary-${plan.word}-plan.md`;
    const filePath = path.join(dirPath, fileName);
    
    // Convert plan to markdown format
    const markdown = this.planToMarkdown(plan);
    await fs.writeFile(filePath, markdown);
    return filePath;
  }

  // Save evaluation report
  async saveEvaluation(evaluation: LessonEvaluation): Promise<string> {
    const dirPath = path.join(DATA_DIR, 'vocabulary-evaluations');
    await this.ensureDir(dirPath);
    
    const fileName = `${evaluation.lessonId}-eval-${Date.now()}.json`;
    const filePath = path.join(dirPath, fileName);
    
    await fs.writeFile(filePath, JSON.stringify(evaluation, null, 2));
    return filePath;
  }

  // Save source context
  async saveSourceContext(context: SourceContextResult): Promise<string> {
    const dirPath = path.join(DATA_DIR, 'vocabulary-sources');
    await this.ensureDir(dirPath);
    
    const fileName = `vocabulary-${context.word}-source.json`;
    const filePath = path.join(dirPath, fileName);
    
    await fs.writeFile(filePath, JSON.stringify(context, null, 2));
    return filePath;
  }

  // Load lesson by ID
  async loadLesson(lessonId: string): Promise<VocabularyLesson | null> {
    const filePath = path.join(DATA_DIR, 'vocabulary-lessons', `${lessonId}.json`);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as VocabularyLesson;
    } catch {
      return null;
    }
  }

  // Convert plan to markdown
  private planToMarkdown(plan: VocabularyLessonPlan): string {
    return `# Vocabulary Lesson Plan: ${plan.word}

## Overview
- **Word**: ${plan.word}
- **Grade Level**: ${plan.gradeLevel}
- **Tier**: ${plan.tier}
- **Generated**: ${plan.generatedAt}

## Educational Information
- **Part of Speech**: ${plan.educationalInfo.partOfSpeech}
- **Synonyms**: ${plan.educationalInfo.synonyms.join(', ')}
- **Antonyms**: ${plan.educationalInfo.antonyms.join(', ')}
- **Related Words**: ${plan.educationalInfo.relatedWords.join(', ')}
${plan.educationalInfo.etymology ? `- **Etymology**: ${plan.educationalInfo.etymology}` : ''}

## Core Meaning
### Student-Friendly Definition
${plan.coreMeaning.studentFriendlyDefinition}

### Logical Structure
**Rule**: ${plan.coreMeaning.logicalStructure}

${plan.coreMeaning.ruleComponents.map(comp => `
- **${comp.label}**: ${comp.description}
  - Necessary: ${comp.isNecessary}
  - Sufficient: ${comp.isSufficient}
`).join('')}

${plan.coreMeaning.gestureDescription ? `### Gesture\n${plan.coreMeaning.gestureDescription}` : ''}

## Variation Planning
${plan.irrelevantVariations.map(variation => `
### ${variation.feature}
- **Applicable**: ${variation.isApplicableToThisWord ? 'Yes' : 'No'}
- **Why Vary**: ${variation.whyVary}
- **Examples**: ${variation.examples.join(', ')}
`).join('')}

## Positive Boundary Examples
${plan.positiveBoundaryPlan.map((example, i) => `
### Example ${i + 1}
- **Context**: ${example.context}
- **Critical Attribute**: ${example.criticalAttribute}
- **Teacher Phrasing**: "${example.teacherPhrasing}"
`).join('')}

## Negative Boundary Examples
${plan.negativeBoundaryPlan.map((example, i) => `
### Example ${i + 1}
- **Logical Case**: ${example.logicalCase}
- **Positive**: ${example.positiveExample}
- **Negative**: ${example.negativeExample}
- **Changing Feature**: ${example.changingFeature}
- **Why It Fails**: ${example.whyThisFailsRule}
`).join('')}

## Logical Coverage Analysis
- **Complete**: ${plan.logicalCoverageAnalysis.coverageComplete ? 'Yes' : 'No'}
- **All Combinations**: ${plan.logicalCoverageAnalysis.allPossibleCombinations.join(', ')}
- **Covered in Positives**: ${plan.logicalCoverageAnalysis.coveredInPositives.join(', ')}
- **Covered in Negatives**: ${plan.logicalCoverageAnalysis.coveredInNegatives.join(', ')}
${plan.logicalCoverageAnalysis.missingCombinations.length > 0 ? 
  `- **Missing**: ${plan.logicalCoverageAnalysis.missingCombinations.join(', ')}` : ''}

## Test Items
${plan.testItemsPlan.map((item, i) => `
### Test ${i + 1}
- **Context**: ${item.context}
- **Answer**: ${item.isPositive ? 'Yes' : 'No'}
- **Logical Case**: ${item.logicalCase}
- **Reasoning**: ${item.reasoning}
${item.ruleApplication.map(rule => 
  `  - ${rule.component}: ${rule.present ? 'Present' : 'Absent'} - ${rule.evidence}`
).join('\n')}
`).join('')}

## Source Connection
- **Original Text**: "${plan.sourceConnection.originalText}"
- **Source**: ${plan.sourceConnection.source}
- **Connection**: ${plan.sourceConnection.connectionExplanation}
`;
  }
}

export const fileManager = new FileManager();

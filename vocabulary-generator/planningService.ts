import { VocabularyLessonPlan, VocabularyLessonRequest, SourceContextResult } from './types';
import { VocabularyLessonPlanSchema, VocabularyLessonRequestSchema, SourceContextResultSchema } from './schemas';
import { getGeminiClient } from './geminiClient';
import { getPlanningPrompt } from './prompts/planningPrompts';
import { fileManager } from './utils/fileManager';

export class PlanningService {
  private geminiClient = getGeminiClient();

  async createPlan(
    request: VocabularyLessonRequest,
    sourceContext: SourceContextResult
  ): Promise<VocabularyLessonPlan> {
    // Validate inputs
    const validatedRequest = VocabularyLessonRequestSchema.parse(request);
    const validatedContext = SourceContextResultSchema.parse(sourceContext);
    
    console.log(`Creating lesson plan for "${validatedRequest.word}"...`);
    
    try {
      // Generate the planning prompt
      const prompt = getPlanningPrompt(
        validatedRequest.word,
        validatedRequest.gradeLevel,
        validatedRequest.tier,
        validatedContext.selectedContext
      );

      // Get the plan from Gemini as markdown
      const planMarkdown = await this.geminiClient.generateContent(prompt, 0.7);
      
      // Parse the markdown plan into structured data
      const plan = await this.parsePlanFromMarkdown(planMarkdown, validatedRequest);
      
      // Validate the generated plan
      const validatedPlan = VocabularyLessonPlanSchema.parse(plan);
      console.log(`Plan created with logical structure: ${validatedPlan.coreMeaning.logicalStructure}`);
      
      // Save the plan
      await fileManager.savePlan(validatedPlan);
      
      return validatedPlan;
    } catch (error) {
      console.error('Error creating lesson plan:', error);
      throw new Error(`Failed to create lesson plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async parsePlanFromMarkdown(
    markdown: string, 
    request: VocabularyLessonRequest
  ): Promise<VocabularyLessonPlan> {
    // Use Gemini to parse the markdown into our structured format
    const parsePrompt = `
Convert the following markdown lesson plan into a structured JSON format.

MARKDOWN PLAN:
${markdown}

OUTPUT the plan as JSON following this exact structure:
{
  "word": "${request.word}",
  "gradeLevel": ${request.gradeLevel},
  "tier": ${request.tier},
  "generatedAt": "",
  "educationalInfo": {
    "synonyms": [],
    "antonyms": [],
    "relatedWords": [],
    "semanticallySimilar": [],
    "etymology": "",
    "partOfSpeech": ""
  },
  "coreMeaning": {
    "criticalAttributes": [],
    "logicalStructure": "",
    "ruleComponents": [
      {
        "label": "A",
        "description": "",
        "isNecessary": true,
        "isSufficient": false
      }
    ],
    "studentFriendlyDefinition": "",
    "gestureDescription": ""
  },
  "irrelevantVariations": [
    {
      "feature": "",
      "examples": [],
      "whyVary": "",
      "isApplicableToThisWord": true
    }
  ],
  "positiveBoundaryPlan": [
    {
      "context": "",
      "criticalAttribute": "",
      "teacherPhrasing": "",
      "visualDescription": ""
    }
  ],
  "negativeBoundaryPlan": [
    {
      "positiveExample": "",
      "negativeExample": "",
      "changingFeature": "",
      "logicalCase": "",
      "explanation": "",
      "whyThisFailsRule": ""
    }
  ],
  "logicalCoverageAnalysis": {
    "allPossibleCombinations": [],
    "coveredInPositives": [],
    "coveredInNegatives": [],
    "missingCombinations": [],
    "coverageComplete": false
  },
  "testItemsPlan": [
    {
      "context": "",
      "isPositive": true,
      "logicalCase": "",
      "reasoning": "",
      "ruleApplication": [
        {
          "component": "A",
          "present": true,
          "evidence": ""
        }
      ]
    }
  ],
  "sourceConnection": {
    "originalText": "",
    "source": "",
    "connectionExplanation": ""
  }
}

Extract all information from the markdown and populate the JSON structure completely.
`;

    try {
      const plan = await this.geminiClient.generateJSON<VocabularyLessonPlan>(parsePrompt, 0.3);
      
      // Validate and enhance the plan
      const enhancedPlan = this.validateAndEnhancePlan(plan, request);
      
      // Parse to ensure it's valid
      return VocabularyLessonPlanSchema.parse(enhancedPlan);
    } catch (error) {
      console.error('Error parsing plan from markdown:', error);
      throw new Error('Failed to parse lesson plan from markdown');
    }
  }

  private validateAndEnhancePlan(
    plan: VocabularyLessonPlan,
    request: VocabularyLessonRequest
  ): VocabularyLessonPlan {
    // Ensure required fields are populated
    plan.word = request.word;
    plan.gradeLevel = request.gradeLevel;
    plan.tier = request.tier;
    
    // Validate logical coverage
    if (plan.logicalCoverageAnalysis) {
      const allCombinations = this.generateLogicalCombinations(plan.coreMeaning.ruleComponents);
      plan.logicalCoverageAnalysis.allPossibleCombinations = allCombinations;
      
      // Check coverage completeness
      const coveredCombinations = [
        ...plan.logicalCoverageAnalysis.coveredInPositives,
        ...plan.logicalCoverageAnalysis.coveredInNegatives
      ];
      
      plan.logicalCoverageAnalysis.missingCombinations = allCombinations.filter(
        combo => !coveredCombinations.includes(combo)
      );
      
      plan.logicalCoverageAnalysis.coverageComplete = 
        plan.logicalCoverageAnalysis.missingCombinations.length === 0;
    }
    
    return plan;
  }

  private generateLogicalCombinations(components: Array<{ label: string }>): string[] {
    const labels = components.map(c => c.label);
    const combinations: string[] = [];
    
    // Generate all possible combinations
    const numCombinations = Math.pow(2, labels.length);
    
    for (let i = 0; i < numCombinations; i++) {
      const combination = labels.map((label, index) => {
        const isPresent = (i >> index) & 1;
        return isPresent ? label : `~${label}`;
      }).join(' & ');
      combinations.push(combination);
    }
    
    return combinations;
  }
}

export const planningService = new PlanningService();

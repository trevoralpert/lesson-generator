import { z } from 'zod';

// =======================
// Input/Request Schemas
// =======================

export const VocabularyLessonRequestSchema = z.object({
  word: z.string().min(1, "Word cannot be empty"),
  gradeLevel: z.number().int().min(0).max(12),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)])
});

// =======================
// Source Context Schemas
// =======================

export const SourceContextSchema = z.object({
  text: z.string().min(1),
  source: z.string().min(1),
  relevanceScore: z.number().optional(),
  gradeAppropriate: z.boolean().optional()
});

export const SourceContextResultSchema = z.object({
  word: z.string(),
  contexts: z.array(SourceContextSchema),
  selectedContext: z.object({
    text: z.string().min(1),
    source: z.string().min(1)
  })
});

// =======================
// Planning Schemas
// =======================

export const RuleComponentSchema = z.object({
  label: z.string(),
  description: z.string(),
  isNecessary: z.boolean(),
  isSufficient: z.boolean()
});

export const CoreMeaningSchema = z.object({
  criticalAttributes: z.array(z.string()),
  logicalStructure: z.string(),
  ruleComponents: z.array(RuleComponentSchema),
  studentFriendlyDefinition: z.string(),
  gestureDescription: z.string().optional()
});

export const IrrelevantVariationSchema = z.object({
  feature: z.string(),
  examples: z.array(z.string()),
  whyVary: z.string(),
  isApplicableToThisWord: z.boolean()
});

export const PositiveBoundaryPlanSchema = z.object({
  context: z.string(),
  criticalAttribute: z.string(),
  teacherPhrasing: z.string(),
  visualDescription: z.string().optional()
});

export const NegativeBoundaryPlanSchema = z.object({
  positiveExample: z.string(),
  negativeExample: z.string(),
  changingFeature: z.string(),
  logicalCase: z.string(),
  explanation: z.string(),
  whyThisFailsRule: z.string()
});

export const TestItemPlanSchema = z.object({
  context: z.string(),
  isPositive: z.boolean(),
  logicalCase: z.string(),
  reasoning: z.string(),
  ruleApplication: z.array(z.object({
    component: z.string(),
    present: z.boolean(),
    evidence: z.string()
  }))
});

export const LogicalCoverageAnalysisSchema = z.object({
  allPossibleCombinations: z.array(z.string()),
  coveredInPositives: z.array(z.string()),
  coveredInNegatives: z.array(z.string()),
  missingCombinations: z.array(z.string()),
  coverageComplete: z.boolean()
});

export const VocabularyLessonPlanSchema = z.object({
  word: z.string(),
  gradeLevel: z.number(),
  tier: z.number(),
  educationalInfo: z.object({
    synonyms: z.array(z.string()),
    antonyms: z.array(z.string()),
    relatedWords: z.array(z.string()),
    semanticallySimilar: z.array(z.string()),
    etymology: z.string().optional(),
    partOfSpeech: z.string()
  }),
  coreMeaning: CoreMeaningSchema,
  irrelevantVariations: z.array(IrrelevantVariationSchema),
  positiveBoundaryPlan: z.array(PositiveBoundaryPlanSchema),
  negativeBoundaryPlan: z.array(NegativeBoundaryPlanSchema),
  testItemsPlan: z.array(TestItemPlanSchema),
  logicalCoverageAnalysis: LogicalCoverageAnalysisSchema,
  sourceConnection: z.object({
    originalText: z.string(),
    source: z.string(),
    connectionExplanation: z.string()
  })
});

// =======================
// Lesson Generation Schemas
// =======================

export const LessonVisualSchema = z.object({
  type: z.enum(['text_only', 'demo', 'worksheet', 'lines', 'boxes_units', 'problem']),
  content: z.object({
    text: z.string(),
    subtitle: z.string().optional(),
    action: z.string().optional(),
    // Add other visual-specific properties as needed
  }).passthrough() // Allow additional properties for different visual types
});

export const LessonStepSchema = z.object({
  id: z.number(),
  teacher: z.string(),
  expectedResponse: z.string(),
  responseType: z.enum(['none', 'exact', 'contains', 'action']),
  keywords: z.array(z.string()).optional(),
  action: z.string().nullable().optional(),
  part: z.enum([
    'Introduction: Context from Source',
    'Step 1: Core Meaning', 
    'Step 2: Positive Boundary', 
    'Step 3: Negative Boundary', 
    'Step 4: Test Understanding', 
    'Step 5: Connect to Source'
  ]),
  linkedToNext: z.boolean().optional(),
  note: z.string().optional(),
  isDemo: z.boolean().optional(),
  visual: LessonVisualSchema
});

export const VocabularyLessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  prerequisites: z.array(z.string()),
  correctionProcedure: z.string(),
  steps: z.array(LessonStepSchema).min(1, "Lesson must have at least one step")
});

// =======================
// Evaluation Schemas
// =======================

export const EvaluationScoresSchema = z.object({
  grammaticalCorrectness: z.union([z.literal(0), z.literal(1)]),
  ageAppropriateness: z.union([z.literal(0), z.literal(1)]),
  conceptualAccuracy: z.union([z.literal(0), z.literal(1)]),
  instructionalClarity: z.union([z.literal(0), z.literal(1)]),
  boundaryPrecision: z.union([z.literal(0), z.literal(1)]),
  visualAlignment: z.union([z.literal(0), z.literal(1)])
});

export const FailureReasonSchema = z.object({
  category: z.enum([
    'grammaticalCorrectness',
    'ageAppropriateness',
    'conceptualAccuracy',
    'instructionalClarity',
    'boundaryPrecision',
    'visualAlignment'
  ]),
  description: z.string(),
  stepIds: z.array(z.number()).optional(),
  suggestedFix: z.string()
});

export const LessonEvaluationSchema = z.object({
  lessonId: z.string(),
  word: z.string(),
  evaluationDate: z.string(),
  scores: EvaluationScoresSchema,
  failureReasons: z.array(FailureReasonSchema),
  overallPass: z.boolean(),
  readyForProduction: z.boolean()
});

// =======================
// Remediation Schemas
// =======================

export const RemediationRequestSchema = z.object({
  lesson: VocabularyLessonSchema,
  evaluation: LessonEvaluationSchema,
  attemptNumber: z.number().min(1).max(3)
});

export const RemediationResultSchema = z.object({
  success: z.boolean(),
  improvedLesson: VocabularyLessonSchema.optional(),
  finalEvaluation: LessonEvaluationSchema.optional(),
  remediationNotes: z.array(z.string())
});

// =======================
// Orchestrator Response Schema
// =======================

export const OrchestratorResponseSchema = z.object({
  success: z.boolean(),
  lessonId: z.string().optional(),
  lesson: VocabularyLessonSchema.optional(),
  plan: VocabularyLessonPlanSchema.optional(),
  sourceContext: SourceContextResultSchema.optional(),
  evaluation: LessonEvaluationSchema.optional(),
  remediationAttempts: z.number().optional(),
  remediationNotes: z.array(z.string()).optional(),
  error: z.string().optional()
});

// =======================
// Export type inference
// =======================

export type VocabularyLessonRequest = z.infer<typeof VocabularyLessonRequestSchema>;
export type SourceContextResult = z.infer<typeof SourceContextResultSchema>;
export type VocabularyLessonPlan = z.infer<typeof VocabularyLessonPlanSchema>;
export type VocabularyLesson = z.infer<typeof VocabularyLessonSchema>;
export type LessonEvaluation = z.infer<typeof LessonEvaluationSchema>;
export type RemediationRequest = z.infer<typeof RemediationRequestSchema>;
export type RemediationResult = z.infer<typeof RemediationResultSchema>;
export type OrchestratorResponse = z.infer<typeof OrchestratorResponseSchema>;

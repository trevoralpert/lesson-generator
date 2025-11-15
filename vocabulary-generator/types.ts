// Core types for the Vocabulary Lesson Generator

export interface VocabularyLessonRequest {
  word: string;
  gradeLevel: number; // K-12 (0-12)
  tier: 1 | 2 | 3; // Word tier classification
  // sourceContext is automatically retrieved
  // subjectArea is always "vocabulary" for this implementation
}

export interface SourceContextResult {
  word: string;
  contexts: {
    text: string;
    source: string; // Wikipedia article, book title, etc.
    relevanceScore: number;
    gradeAppropriate: boolean;
  }[];
  selectedContext: {
    text: string;
    source: string;
  };
}

export interface VocabularyLessonPlan {
  word: string;
  gradeLevel: number;
  tier: number;
  generatedAt: string;
  
  // Educational metadata
  educationalInfo: {
    synonyms: string[];
    antonyms: string[];
    relatedWords: string[];
    semanticallySimilar: string[];
    etymology?: string;
    partOfSpeech: string;
  };
  
  // Core meaning analysis
  coreMeaning: {
    criticalAttributes: string[]; // The "rules" that define the word
    logicalStructure: string; // e.g., "A & B", "A & B & C", "A | B", "A & ~B"
    ruleComponents: {
      label: string; // "A", "B", "C", etc.
      description: string;
      isNecessary: boolean;
      isSufficient: boolean;
    }[];
    studentFriendlyDefinition: string;
    gestureDescription?: string;
  };
  
  // Variation planning (flexible based on word needs)
  irrelevantVariations: {
    feature: string; // e.g., "actor", "context", "time", "location", etc.
    examples: string[];
    whyVary: string;
    isApplicableToThisWord: boolean;
  }[];
  
  // Boundary examples planning
  positiveBoundaryPlan: {
    context: string;
    criticalAttribute: string;
    teacherPhrasing: string;
    visualDescription?: string;
  }[];
  
  negativeBoundaryPlan: {
    positiveExample: string;
    negativeExample: string;
    changingFeature: string;
    logicalCase: string; // e.g., "A & ~B", "~A & B", "~A & ~B"
    explanation: string;
    whyThisFailsRule: string;
  }[];
  
  // Logical coverage analysis
  logicalCoverageAnalysis: {
    allPossibleCombinations: string[]; // All logical combinations
    coveredInPositives: string[];
    coveredInNegatives: string[];
    missingCombinations: string[];
    coverageComplete: boolean;
  };
  
  // Test items planning
  testItemsPlan: {
    context: string;
    isPositive: boolean;
    logicalCase: string; // Which rule combination this tests
    reasoning: string; // e.g., "No (Decision/Planning)", "Yes (Automatic)"
    ruleApplication: {
      component: string; // "A", "B", etc.
      present: boolean;
      evidence: string;
    }[];
  }[];
  
  // Source connection
  sourceConnection: {
    originalText: string;
    source: string;
    connectionExplanation: string;
  };
}

export interface LessonStep {
  id: number;
  teacher: string;
  expectedResponse: string;
  responseType: 'none' | 'exact' | 'contains' | 'action';
  keywords?: string[];
  action?: string;
  part: 'Introduction: Context from Source' | 
        'Step 1: Core Meaning' | 
        'Step 2: Positive Boundary' | 
        'Step 3: Negative Boundary' | 
        'Step 4: Test Understanding' | 
        'Step 5: Connect to Source';
  linkedToNext?: boolean;
  note?: string;
  isDemo?: boolean;
  visual: LessonVisual;
}

export interface LessonVisual {
  type: 'text_only' | 'demo' | 'worksheet' | 'lines' | 'boxes_units' | 'problem';
  content: {
    text: string;
    subtitle?: string;
    action?: string;
    // Other visual-specific properties based on type
    [key: string]: any;
  };
}

export interface VocabularyLesson {
  id: string;
  title: string;
  description: string;
  prerequisites: string[];
  correctionProcedure: string;
  steps: LessonStep[];
}

export interface LessonEvaluation {
  lessonId: string;
  word: string;
  evaluationDate: string;
  
  scores: {
    grammaticalCorrectness: 0 | 1; // Binary: 0 = fail, 1 = pass
    ageAppropriateness: 0 | 1;
    conceptualAccuracy: 0 | 1;
    instructionalClarity: 0 | 1;
    boundaryPrecision: 0 | 1;
    visualAlignment: 0 | 1;
  };
  
  failureReasons: {
    category: keyof LessonEvaluation['scores'];
    description: string;
    stepIds?: number[];
    suggestedFix: string;
  }[];
  
  overallPass: boolean; // true only if all scores are 1
  readyForProduction: boolean;
}

export interface RemediationRequest {
  lesson: VocabularyLesson;
  evaluation: LessonEvaluation;
  attemptNumber: number; // 1, 2, or 3
}

export interface RemediationResult {
  success: boolean;
  improvedLesson?: VocabularyLesson;
  finalEvaluation?: LessonEvaluation;
  remediationNotes: string[];
}

export interface GenerationResult {
  success: boolean;
  lessonId?: string;
  lesson?: VocabularyLesson;
  plan?: VocabularyLessonPlan;
  sourceContext?: SourceContextResult;
  evaluation?: LessonEvaluation;
  remediationAttempts?: number;
  remediationNotes?: string[];
  error?: string;
}

export interface GenerationStatus {
  lessonId: string;
  status: 'retrieving_context' | 'planning' | 'generating' | 
          'evaluating' | 'remediating' | 'complete' | 'error';
  progress: number; // 0-100
  currentStage?: string;
  remediationAttempt?: number;
  result?: GenerationResult;
  error?: string;
}

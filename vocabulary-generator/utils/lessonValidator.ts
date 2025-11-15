import { VocabularyLesson, LessonStep, LessonVisual } from '../types';

export class LessonValidator {
  static validateLesson(lesson: any): lesson is VocabularyLesson {
    // Check required top-level properties
    if (!lesson.id || typeof lesson.id !== 'string') return false;
    if (!lesson.title || typeof lesson.title !== 'string') return false;
    if (!lesson.description || typeof lesson.description !== 'string') return false;
    if (!Array.isArray(lesson.prerequisites)) return false;
    if (!lesson.correctionProcedure || typeof lesson.correctionProcedure !== 'string') return false;
    if (!Array.isArray(lesson.steps)) return false;

    // Validate each step
    for (const step of lesson.steps) {
      if (!this.validateStep(step)) return false;
    }

    return true;
  }

  static validateStep(step: any): step is LessonStep {
    // Check required properties
    if (typeof step.id !== 'number') return false;
    if (!step.teacher || typeof step.teacher !== 'string') return false;
    if (typeof step.expectedResponse !== 'string') return false;
    
    // Validate responseType
    const validResponseTypes = ['none', 'exact', 'contains', 'action'];
    if (!validResponseTypes.includes(step.responseType)) return false;

    // Validate keywords if present
    if (step.keywords && !Array.isArray(step.keywords)) return false;

    // Validate part
    const validParts = [
      'Introduction: Context from Source',
      'Step 1: Core Meaning',
      'Step 2: Positive Boundary',
      'Step 3: Negative Boundary',
      'Step 4: Test Understanding',
      'Step 5: Connect to Source'
    ];
    if (!validParts.includes(step.part)) return false;

    // Validate visual
    if (!this.validateVisual(step.visual)) return false;

    return true;
  }

  static validateVisual(visual: any): visual is LessonVisual {
    if (!visual || typeof visual !== 'object') return false;
    
    const validTypes = ['text_only', 'demo', 'worksheet', 'lines', 'boxes_units', 'problem'];
    if (!validTypes.includes(visual.type)) return false;

    if (!visual.content || typeof visual.content !== 'object') return false;
    if (!visual.content.text || typeof visual.content.text !== 'string') return false;

    return true;
  }

  static getValidationErrors(lesson: any): string[] {
    const errors: string[] = [];

    // Check top-level properties
    if (!lesson.id) errors.push('Missing lesson id');
    if (!lesson.title) errors.push('Missing lesson title');
    if (!lesson.description) errors.push('Missing lesson description');
    if (!Array.isArray(lesson.prerequisites)) errors.push('Prerequisites must be an array');
    if (!lesson.correctionProcedure) errors.push('Missing correction procedure');
    if (!Array.isArray(lesson.steps)) errors.push('Steps must be an array');
    if (lesson.steps && lesson.steps.length === 0) errors.push('Lesson must have at least one step');

    // Validate each step
    if (Array.isArray(lesson.steps)) {
      lesson.steps.forEach((step: any, index: number) => {
        const stepErrors = this.getStepValidationErrors(step, index);
        errors.push(...stepErrors);
      });
    }

    return errors;
  }

  static getStepValidationErrors(step: any, index: number): string[] {
    const errors: string[] = [];
    const prefix = `Step ${index + 1}`;

    if (typeof step.id !== 'number') errors.push(`${prefix}: Missing or invalid id`);
    if (!step.teacher) errors.push(`${prefix}: Missing teacher text`);
    if (typeof step.expectedResponse !== 'string') errors.push(`${prefix}: Missing expected response`);
    
    const validResponseTypes = ['none', 'exact', 'contains', 'action'];
    if (!validResponseTypes.includes(step.responseType)) {
      errors.push(`${prefix}: Invalid response type "${step.responseType}"`);
    }

    const validParts = [
      'Introduction: Context from Source',
      'Step 1: Core Meaning',
      'Step 2: Positive Boundary',
      'Step 3: Negative Boundary',
      'Step 4: Test Understanding',
      'Step 5: Connect to Source'
    ];
    if (!validParts.includes(step.part)) {
      errors.push(`${prefix}: Invalid part "${step.part}"`);
    }

    if (!step.visual) {
      errors.push(`${prefix}: Missing visual`);
    } else {
      const visualErrors = this.getVisualValidationErrors(step.visual, prefix);
      errors.push(...visualErrors);
    }

    return errors;
  }

  static getVisualValidationErrors(visual: any, prefix: string): string[] {
    const errors: string[] = [];

    const validTypes = ['text_only', 'demo', 'worksheet', 'lines', 'boxes_units', 'problem'];
    if (!validTypes.includes(visual.type)) {
      errors.push(`${prefix}: Invalid visual type "${visual.type}"`);
    }

    if (!visual.content) {
      errors.push(`${prefix}: Missing visual content`);
    } else if (!visual.content.text) {
      errors.push(`${prefix}: Missing visual content text`);
    }

    return errors;
  }
}

export const validateLesson = (lesson: any): lesson is VocabularyLesson => {
  return LessonValidator.validateLesson(lesson);
};

export const getValidationErrors = (lesson: any): string[] => {
  return LessonValidator.getValidationErrors(lesson);
};

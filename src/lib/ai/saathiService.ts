import { ruleResponse } from "../ruleResponse";
import { SaathiContext } from './saathiContext';

export interface SaathiStructuredResponse {
  answer: string;
  whyThisHelps: string;
  tryThis?: string;
  observedData?: {
    totalStudents: number;
    incorrectCount: number;
    incorrectPercentage: number;
    keyMisconception: string;
  };
  suggestedIntervention?: string;
  actions: Array<'use' | 'edit' | 'save' | 'translate' | 'try_another'>;
  curriculumReference?: string;
  isDraft: boolean;
  language: 'en' | 'hi' | 'bilingual';
}

/**
 * Detects if a prompt string is in Hindi or Hinglish
 */
export function isHindiOrHinglish(text: string): boolean {
  // Check for Devanagari script range
  const devanagariRegex = /[\u0900-\u097F]/;
  if (devanagariRegex.test(text)) return true;

  // Common Hinglish keywords
  const hinglishKeywords = [
    'samjhao', 'kare', 'kaise', 'batao', 'hindi mein', 'kya hai',
    'banao', 'isko', 'isse', 'baccho', 'kaksha', 'karo'
  ];
  const lower = text.toLowerCase();
  return hinglishKeywords.some((kw) => lower.includes(kw));
}

/**
 * Main Saathi query executor. Uses the same local rules as the classroom endpoints.
 */
export async function querySaathi(
  prompt: string,
  context: SaathiContext
): Promise<SaathiStructuredResponse> {
  const isHindiQuery = isHindiOrHinglish(prompt);
  const language = isHindiQuery ? 'hi' : (context.language || 'en');

  // If in analytics learning-gap mode, format specifically with observed vs suggested distinction
  if (context.screen === 'analytics' && context.learningGapId && context.observedData) {
    const obs = context.observedData;
    return {
      answer: `Observed data indicates ${obs.incorrectCount} of ${obs.totalStudents} students (${obs.incorrectPercentage}%) struggle with ${context.conceptName || 'this concept'}.`,
      whyThisHelps: 'Addressing this specific cognitive hurdle prevents downstream deficits in higher-order application topics.',
      tryThis: `Consider a 10-minute remediation session focusing on ${obs.keyMisconception}. Use tactile or visual analogies before re-testing.`,
      observedData: obs,
      suggestedIntervention: `Run a short visual comparison activity comparing ${context.conceptName} with everyday examples. Follow up with a 5-question formative diagnostic check.`,
      actions: ['use', 'edit', 'save', 'try_another'],
      curriculumReference: `${context.gradeName || 'Class 8'} • ${context.subjectName || 'Science'} • ${context.chapterTitle || 'Chapter'}`,
      isDraft: true,
      language: 'en',
    };
  }

  const result = ruleResponse({
    prompt, grade: context.gradeName || context.grade,
    subject: context.subjectName || context.subject,
    chapter: context.chapterTitle || context.chapter, chapter_number: context.chapterNumber,
  });
  return {
    answer: result.answer,
    whyThisHelps: isHindiQuery ? "यह सूची चुने गए अध्याय की सामग्री पर आधारित है।" : "This checks the selected chapter against the resource catalogue.",
    tryThis: result.actionable_steps[0] || (isHindiQuery ? "सहायक में अध्याय और कार्य चुनें।" : "Choose a chapter and task in the guided assistant."),
    actions: ['use', 'edit', 'save', 'try_another'],
    curriculumReference: result.curriculum_reference || [context.gradeName, context.subjectName].filter(Boolean).join(" · "),
    isDraft: true, language,
  };
}

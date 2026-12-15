import { quizCount } from './availableQuizzes';
import type { QuizQuestion } from './quizData';

const colors = ['red', 'blue', 'green', 'orange'] as const;

function presentQuestion(question: QuizQuestion) {
  const options = question.options.map(({ id, text }, index) => ({
    key: id.toUpperCase(),
    text,
    color: colors[index],
    isCorrect: id === question.correctAnswerId,
  }));
  const answer = options.find(option => option.isCorrect);
  if (
    !question.id.trim() || !question.question.trim() || !question.explanation.trim() ||
    options.length !== 4 || new Set(options.map(option => option.key)).size !== 4 ||
    options.some(option => !/^[ABCD]$/.test(option.key) || !option.text.trim()) || !answer
  ) throw new Error('Invalid classroom question');

  return { id: question.id, questionText: question.question, explanation: question.explanation, options, answer };
}

export type QuickCheckItem = ReturnType<typeof presentQuestion>;

export async function loadChapterChecks(grade: string, subject: string, chapter: string, signal: AbortSignal) {
  const count = quizCount(grade, subject, chapter);
  if (!/^class-\d+$/.test(grade) || !/^chapter-\d+$/.test(chapter) || count < 2) {
    throw new Error('No quiz available for this chapter');
  }
  const filename = [grade, subject, chapter].join('-') + '.json';
  const response = await fetch('/quizzes/' + encodeURIComponent(filename), { signal });
  if (!response.ok) throw new Error('Unable to load classroom questions');
  const data = await response.json();
  signal.throwIfAborted();
  if (!Array.isArray(data?.questions) || data.questions.length !== count) {
    throw new Error('Incomplete classroom quiz');
  }
  const checks = (data.questions as QuizQuestion[]).map(presentQuestion);
  if (new Set(checks.map(check => check.id)).size !== count) throw new Error('Duplicate question IDs');
  return checks;
}

export function getChapterQuickCheck(checks: QuickCheckItem[], index: number) {
  return {
    ...checks[index],
    questionNumber: index + 1,
    totalQuestions: checks.length,
    recheckQuestion: checks[(index + 1) % checks.length],
  };
}

export function summarizeResponses(check: QuickCheckItem, votes: Record<string, number>) {
  const total = check.options.reduce((sum, option) => sum + (votes[option.key] ?? 0), 0);
  const correct = votes[check.answer.key] ?? 0;
  return { total, correct, percentage: total ? Math.round(100 * correct / total) : null };
}

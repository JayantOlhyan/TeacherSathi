import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import counts from '@/lib/data/quizCounts.json';
import { getChapterQuickCheck, loadChapterChecks, summarizeResponses } from '@/lib/data/classroomQuickChecks';
import type { QuizData } from '@/lib/data/quizData';

const readBank = (route: string): QuizData =>
  JSON.parse(readFileSync('private/quizzes/' + route + '.json', 'utf8'));

afterEach(() => vi.unstubAllGlobals());

describe('Classroom Quick Check', () => {
  it.each(Object.entries(counts))('matches all answers and rechecks in %s', async (route, size) => {
    const [, grade, subject, chapter] = /^(class-\d+)-(.+)-(chapter-\d+)$/.exec(route)!;
    const bank = readBank(route);
    const request = vi.fn(async () => Response.json(bank));
    vi.stubGlobal('fetch', request);
    const { signal } = new AbortController();
    const checks = await loadChapterChecks(grade, subject, chapter, signal);
    expect(request).toHaveBeenCalledWith('/quizzes/' + route + '.json', { signal });
    expect(checks).toHaveLength(size);
    bank.questions.forEach((question, i) => {
      const check = getChapterQuickCheck(checks, i);
      const next = bank.questions[(i + 1) % size];
      expect(check.questionText).toBe(question.question);
      expect(check.explanation).toBe(question.explanation);
      expect(check.options.map(o => [o.key, o.text, o.isCorrect])).toEqual(
        question.options.map(o => [o.id.toUpperCase(), o.text, o.id === question.correctAnswerId]),
      );
      expect(check.answer.key).toBe(question.correctAnswerId.toUpperCase());
      expect(check.recheckQuestion.questionText).toBe(next.question);
      expect(check.recheckQuestion.answer.key).toBe(next.correctAnswerId.toUpperCase());
      expect(check.recheckQuestion.explanation).toBe(next.explanation);
      expect(check.recheckQuestion.id).not.toBe(check.id);
    });
  });

  it('rejects unknown routes without requesting a fallback', async () => {
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    await expect(loadChapterChecks('class-8', 'science', 'chapter-310', new AbortController().signal)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  it('rejects failed, malformed, incomplete and stale results', async () => {
    const controller = new AbortController();
    const load = () => loadChapterChecks('class-8', 'science', 'chapter-1', controller.signal);
    const bank = readBank('class-8-science-chapter-1');
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response(null, {status: 404}))
      .mockResolvedValueOnce(Response.json({questions: []}))
      .mockResolvedValueOnce(Response.json({...bank, questions: bank.questions.map(q => ({...q, correctAnswerId: 'X'}))}))
      .mockResolvedValueOnce(Response.json(bank)));
    await expect(load()).rejects.toThrow('Unable');
    await expect(load()).rejects.toThrow('Incomplete');
    await expect(load()).rejects.toThrow('Invalid');
    const pending = load();
    controller.abort();
    await expect(pending).rejects.toMatchObject({name: 'AbortError'});
  });

  it('only reports manually counted responses against the actual answer key', async () => {
    vi.stubGlobal('fetch', async () => Response.json(readBank('class-10-mathematics-chapter-3')));
    const checks = await loadChapterChecks('class-10', 'mathematics', 'chapter-3', new AbortController().signal);
    checks.forEach(check => {
      expect(summarizeResponses(check, {})).toEqual({total: 0, correct: 0, percentage: null});
      const wrong = check.options.find(o => !o.isCorrect)!;
      expect(summarizeResponses(check, {[wrong.key]: 2})).toEqual({total: 2, correct: 0, percentage: 0});
      expect(summarizeResponses(check, {[wrong.key]: 1, [check.answer.key]: 2})).toEqual({
        total: 3, correct: 2, percentage: 67,
      });
    });
  });
});

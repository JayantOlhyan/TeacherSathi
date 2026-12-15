export interface QAQuestion {
  id: string;
  question: string;
  questionHi?: string;
  answer: string;
  answerHi?: string;
  marks: number;
  difficulty: "Easy" | "Medium" | "Hard";
  type: "short" | "long" | "value-based";
  keyPoints?: string[];
}

export interface QAData {
  chapterTitle?: string;
  chapterTitleHi?: string;
  questions: QAQuestion[];
}

import { getPack } from "@/lib/teaching";
import { getChapterDetails } from "./chapters";

// Server only. Keep solutions and marking points in sync with the practice papers.
export function getQAData(grade: string, subject: string, chapter: string): QAData | null {
  const pack = getPack(grade, subject, chapter);
  if (!pack) return null;
  const {title, titleHi} = getChapterDetails(grade, subject, chapter);
  return {
    chapterTitle: title,
    chapterTitleHi: titleHi !== title ? titleHi : undefined,
    questions: pack.questions.map(q => ({
      id: "practice-" + q.id,
      question: q.question,
      answer: q.solution,
      keyPoints: q.rubric,
      marks: q.marks,
      type: q.marks < 4 ? "short" : "long",
      difficulty: q.marks === 2 ? "Easy" : q.marks === 3 ? "Medium" : "Hard",
    })),
  };
}

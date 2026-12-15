import registry from "./registry"
import type { Lesson } from "./pptx"

export type Question = { id: string; marks: number; question: string; solution: string; rubric: string[] }
export type Pack = { source: {book: string; url: string}; lesson: Lesson; questions: Question[] }
const packs: Record<string, Pack> = registry

export function getPack(grade: string, subject: string, chapter: string): Pack | undefined {
  if (grade.includes("/") || subject.includes("/") || !/^chapter-[1-9]\d?$/.test(chapter)) return
  return packs[grade + "/" + subject + "/" + chapter]
}

// Three non-overlapping practice papers and one short revision worksheet.
export function paper(questions: Question[], variant: string) {
  const index = ["A", "B", "C", "worksheet"].indexOf(variant)
  if (index < 0) return []
  return [2,3,4].flatMap(marks => questions.filter(q => q.marks === marks).slice(index * 3, index * 3 + 3))
}

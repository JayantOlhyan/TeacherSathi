import math1 from "./packs/math-1.json"
import math2 from "./packs/math-2.json"
import math3 from "./packs/math-3.json"
import math4 from "./packs/math-4.json"
import math5 from "./packs/math-5.json"
import math6 from "./packs/math-6.json"
import math7 from "./packs/math-7.json"
import math8 from "./packs/math-8.json"
import math9 from "./packs/math-9.json"
import math10 from "./packs/math-10.json"
import math11 from "./packs/math-11.json"
import math12 from "./packs/math-12.json"
import math13 from "./packs/math-13.json"
import math14 from "./packs/math-14.json"
import science1 from "./packs/science-1.json"
import science2 from "./packs/science-2.json"
import science3 from "./packs/science-3.json"
import science4 from "./packs/science-4.json"
import science5 from "./packs/science-5.json"
import science6 from "./packs/science-6.json"
import science7 from "./packs/science-7.json"
import science8 from "./packs/science-8.json"
import science9 from "./packs/science-9.json"
import science10 from "./packs/science-10.json"
import science11 from "./packs/science-11.json"
import science12 from "./packs/science-12.json"
import science13 from "./packs/science-13.json"
import type { Lesson } from "./pptx"

export type Question = { id: string; marks: number; question: string; solution: string; rubric: string[] }
export type Pack = { lesson: Lesson; questions: Question[] }
const packs: Record<string, Pack> = {
  "mathematics/chapter-1": math1,
  "mathematics/chapter-2": math2,
  "mathematics/chapter-3": math3,
  "mathematics/chapter-4": math4,
  "mathematics/chapter-5": math5,
  "mathematics/chapter-6": math6,
  "mathematics/chapter-7": math7,
  "mathematics/chapter-8": math8,
  "mathematics/chapter-9": math9,
  "mathematics/chapter-10": math10,
  "mathematics/chapter-11": math11,
  "mathematics/chapter-12": math12,
  "mathematics/chapter-13": math13,
  "mathematics/chapter-14": math14,
  "science/chapter-1": science1,
  "science/chapter-2": science2,
  "science/chapter-3": science3,
  "science/chapter-4": science4,
  "science/chapter-5": science5,
  "science/chapter-6": science6,
  "science/chapter-7": science7,
  "science/chapter-8": science8,
  "science/chapter-9": science9,
  "science/chapter-10": science10,
  "science/chapter-11": science11,
  "science/chapter-12": science12,
  "science/chapter-13": science13,
}

export function getPack(grade: string, subject: string, chapter: string): Pack | undefined {
  if (grade !== "class-10" || !["science", "mathematics"].includes(subject) || !/^chapter-[1-9]\d?$/.test(chapter)) return
  return packs[subject + "/" + chapter]
}

// Three non-overlapping practice papers and one short revision worksheet.
export function paper(questions: Question[], variant: string) {
  const index = ["A", "B", "C", "worksheet"].indexOf(variant)
  if (index < 0) return []
  return [2,3,4].flatMap(marks => questions.filter(q => q.marks === marks).slice(index * 3, index * 3 + 3))
}

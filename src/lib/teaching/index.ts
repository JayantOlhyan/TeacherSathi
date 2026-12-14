import g6_1 from "./packs/g6-math-1.json"
import g6_2 from "./packs/g6-math-2.json"
import g6_3 from "./packs/g6-math-3.json"
import g6_4 from "./packs/g6-math-4.json"
import g6_5 from "./packs/g6-math-5.json"
import g6_6 from "./packs/g6-math-6.json"
import g6_7 from "./packs/g6-math-7.json"
import g6_8 from "./packs/g6-math-8.json"
import g6_9 from "./packs/g6-math-9.json"
import g6_10 from "./packs/g6-math-10.json"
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
  "class-6/mathematics/chapter-1": g6_1,
  "class-6/mathematics/chapter-2": g6_2,
  "class-6/mathematics/chapter-3": g6_3,
  "class-6/mathematics/chapter-4": g6_4,
  "class-6/mathematics/chapter-5": g6_5,
  "class-6/mathematics/chapter-6": g6_6,
  "class-6/mathematics/chapter-7": g6_7,
  "class-6/mathematics/chapter-8": g6_8,
  "class-6/mathematics/chapter-9": g6_9,
  "class-6/mathematics/chapter-10": g6_10,
  "class-10/mathematics/chapter-1": math1,
  "class-10/mathematics/chapter-2": math2,
  "class-10/mathematics/chapter-3": math3,
  "class-10/mathematics/chapter-4": math4,
  "class-10/mathematics/chapter-5": math5,
  "class-10/mathematics/chapter-6": math6,
  "class-10/mathematics/chapter-7": math7,
  "class-10/mathematics/chapter-8": math8,
  "class-10/mathematics/chapter-9": math9,
  "class-10/mathematics/chapter-10": math10,
  "class-10/mathematics/chapter-11": math11,
  "class-10/mathematics/chapter-12": math12,
  "class-10/mathematics/chapter-13": math13,
  "class-10/mathematics/chapter-14": math14,
  "class-10/science/chapter-1": science1,
  "class-10/science/chapter-2": science2,
  "class-10/science/chapter-3": science3,
  "class-10/science/chapter-4": science4,
  "class-10/science/chapter-5": science5,
  "class-10/science/chapter-6": science6,
  "class-10/science/chapter-7": science7,
  "class-10/science/chapter-8": science8,
  "class-10/science/chapter-9": science9,
  "class-10/science/chapter-10": science10,
  "class-10/science/chapter-11": science11,
  "class-10/science/chapter-12": science12,
  "class-10/science/chapter-13": science13,
}

export function getPack(grade: string, subject: string, chapter: string): Pack | undefined {
  if (!["class-6", "class-10"].includes(grade) || !["science", "mathematics"].includes(subject) || !/^chapter-[1-9]\d?$/.test(chapter)) return
  return packs[grade + "/" + subject + "/" + chapter]
}

// Three non-overlapping practice papers and one short revision worksheet.
export function paper(questions: Question[], variant: string) {
  const index = ["A", "B", "C", "worksheet"].indexOf(variant)
  if (index < 0) return []
  return [2,3,4].flatMap(marks => questions.filter(q => q.marks === marks).slice(index * 3, index * 3 + 3))
}

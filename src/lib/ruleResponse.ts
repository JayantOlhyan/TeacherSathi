import { NCERT_SYLLABUS } from "./data/ncertSyllabus"
import { getGuidance } from "./guidance"

const slug = (s = "") => s.trim().toLowerCase().replace(/\s+/g, "-")

export function ruleResponse(input: {grade?:string,subject?:string,chapter?:string,chapter_number?:number,prompt:string}) {
  const grade = slug(input.grade).replace(/^(\d+)$/, "class-$1")
  const subject = slug(input.subject)
  const name = Object.keys(NCERT_SYLLABUS).find(key => slug(key) === grade)
  const subjects = name && NCERT_SYLLABUS[name]
  const key = subjects && Object.keys(subjects).find(k => slug(k) === subject)
  const wanted = slug(input.chapter)
  const chapter = subjects && key && subjects[key].find(c =>
    input.chapter_number !== undefined ? c.id === input.chapter_number :
      [String(c.id), "chapter-"+c.id, slug(c.en), slug(c.hi)].includes(wanted))
  const result = getGuidance({grade,subject,chapter:chapter ? "chapter-"+chapter.id : "",prompt:input.prompt})
  return {
    mode: "rules", generated: false, answer: result.message, links: result.links,
    actionable_steps: result.links.map(l => l.label+" — "+l.href),
    curriculum_reference: chapter ? [name,key,chapter.en].join(" · ") : null,
    quick_followups: ["Quiz", "Worksheet", "Lesson plan"]
  }
}

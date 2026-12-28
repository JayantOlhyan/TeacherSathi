import {vi} from "vitest";
import { getQAData } from "@/lib/data/qaData"
import supplements from "@/lib/teaching/supplements.json"
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus"
import { hasQuiz, quizCount } from "@/lib/data/availableQuizzes"
import { getChapterDetails } from "@/lib/data/chapters"
import { getVideoChapter } from "@/lib/data/verifiedVideos"

import { readFileSync, readdirSync } from "node:fs"
import { expect, it } from "vitest"
import { GET } from "@/app/api/teaching/[subject]/[chapter]/route"
import { getPack, paper } from "@/lib/teaching"
import { getGuidance } from "@/lib/guidance"
import routes from "@/lib/teaching/routes.json"

it("registers every teaching file once", () => {
  expect(Object.values(routes).map(n => n + ".json").sort())
    .toEqual(readdirSync("src/lib/teaching/packs").filter(n => n.endsWith(".json")).sort())
})

it.each(Object.entries(routes))("%s serves matching papers, diagram, guidance and slides", async (route, name) => {
  const [grade, subject, chapter] = route.split("/")
  const pack = getPack(grade, subject, chapter)!
  expect(pack.source.url).toMatch(/^https:\/\/ncert\.nic\.in\/textbook\/pdf\/[a-z0-9]+\d{2}\.pdf$/)
  expect(pack).toEqual(JSON.parse(readFileSync("src/lib/teaching/packs/" + name + ".json", "utf8")))
  expect(readFileSync("private/teaching/" + name + ".svg", "utf8")).toContain("<svg")
  expect(getGuidance({ grade, subject, chapter, prompt: "worksheet" }).links.some(link =>
    link.href.includes(route + "/practice?view=worksheet"))).toBe(true)
  const { questions } = pack
  const bank = getQAData(grade, subject, chapter)!
  expect(bank.questions.map(q => [q.question, q.answer, q.marks, q.keyPoints]))
    .toEqual(questions.map(q => [q.question, q.solution, q.marks, q.rubric]))
  expect(questions).toHaveLength(30)
  expect(new Set(questions.map(q => q.solution.trim())).size).toBe(30)
  expect(new Set(questions.map(q => q.question.trim().toLowerCase())).size).toBe(30)
  expect(questions.every(q => q.solution.trim() && q.rubric.length === q.marks && q.rubric.every(r => r.trim()))).toBe(true)
  const papers = ["A", "B", "C", "worksheet"].map(key => paper(questions, key))
  expect(papers.map(p => p.length)).toEqual([9,9,9,3])
  expect(new Set(papers.flat().map(q => q.id)).size).toBe(30)
  const response = await GET(new Request("http://localhost/api/teaching/" + subject + "/" + chapter + "?grade=" + grade), {params: {subject, chapter}})
  expect(response.status).toBe(200)
  expect(Buffer.from(await response.arrayBuffer()).readUInt32LE()).toBe(0x04034b50)
})

it("matches each dashboard entry to its chapter, quiz and teaching resources", () => {
  const paths: string[] = []
  const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-")
  for (const [gradeName, subjects] of Object.entries(NCERT_SYLLABUS)) {
    for (const [subjectName, chapters] of Object.entries(subjects)) {
      for (const item of chapters) {
        const grade = slug(gradeName), subject = slug(subjectName), chapter = "chapter-" + item.id
        const path = [grade, subject, chapter].join("/")
        paths.push(path)
        expect(getChapterDetails(grade, subject, chapter).title, path).toBe(item.en)
        expect(getVideoChapter(grade, subject, chapter)?.info.en, path).toBe(item.en)
        expect(getGuidance({grade, subject, chapter, prompt:"lesson plan"}).links.length, path).toBeGreaterThan(0)
        expect(hasQuiz(grade, subject, chapter), path).toBe(true)
        const data = JSON.parse(readFileSync("private/quizzes/" + path.replaceAll("/", "-") + ".json", "utf8"))
        expect(data.questions.length, path).toBe(quizCount(grade, subject, chapter))
        expect(data.questions.length, path).toBe(30)
        expect(new Set(data.questions.map((q: {explanation: string}) => q.explanation.trim())).size, path)
          .toBe(data.questions.length)
        for (const q of data.questions) {
          const options: {id:string, text:string}[] = q.options
          expect(options.map(o => o.id.toUpperCase()).sort(), path).toEqual(["A","B","C","D"])
          expect(new Set(options.map(o => o.text.trim())).size, path + " " + q.id).toBe(4)
          expect(options.some(o => o.id === q.correctAnswerId && o.text.trim()), path).toBe(true)
          expect(q.explanation.trim(), path).not.toMatch(/^(?:Please refer to NCERT|The correct answer is [A-D]\.$|सही उत्तर [A-D] है।$)/)
          expect(q.question.trim() && q.explanation.trim(), path).toBeTruthy()
        }
      }
    }
  }
  expect(paths.sort()).toEqual(Object.keys(routes).sort())
})

it("keeps existing supplemental Q&A files available and excludes retired chapters", () => {
  expect(supplements.map(key => key + ".json")).toEqual(readdirSync("private/qa").filter(f => f.endsWith(".json")).sort())
  const paths = new Set(Object.keys(routes).map(route => route.replaceAll("/", "-")))
  for (const key of supplements) expect(paths.has(key), key).toBe(true)
  expect(getQAData("class-10", "english", "chapter-5")).toBeNull()
  expect(getQAData("class-9", "mathematics", "chapter-15")).toBeNull()
})

vi.mock("@/lib/librarySession", () => ({hasLibrarySession: async () => true}));

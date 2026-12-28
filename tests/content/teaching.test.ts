import {vi} from "vitest";
import { readFileSync } from "node:fs"
import { inflateRawSync } from "node:zlib"
import { describe, expect, it } from "vitest"
import { GET } from "@/app/api/teaching/[subject]/[chapter]/route"
import { getPack, paper } from "@/lib/teaching"
import { lessonPptx } from "@/lib/teaching/pptx"

const chapters = ["mathematics", "science"].flatMap(subject =>
  Array.from({ length: subject === "mathematics" ? 14 : 13 }, (_, i) => ({
    subject, chapter: "chapter-" + (i + 1)
  }))
)

type MCQ = {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctAnswerId: string
  difficulty: string
  explanation: string
}

function download(subject: string, chapter: string) {
  return GET(new Request("http://localhost/api/teaching/" + subject + "/" + chapter),
    { params: { subject, chapter } })
}

describe.each(chapters)("Class 10 $subject $chapter", ({ subject, chapter }) => {
  const slug = "class-10-" + subject + "-" + chapter

  it("provides thirty unique questions with unambiguous key references", () => {
    const items: MCQ[] = JSON.parse(readFileSync("private/quizzes/" + slug + ".json", "utf8")).questions
    expect(items).toHaveLength(30)
    expect(new Set(items.map(q => q.question.trim())).size).toBe(30)
    expect(new Set(items.map(q => q.id)).size).toBe(30)
    expect(["Easy", "Medium", "Hard"].map(d => items.slice(0,10).filter(q => q.difficulty === d).length)).toEqual([3,4,3])
    for (const q of items) {
      expect(["Easy","Medium","Hard"]).toContain(q.difficulty)
      expect(q.question).toMatch(/\S/)
      expect(q.explanation).toMatch(/\S/)
      expect(q.options.map(o => o.id).sort()).toEqual(["A", "B", "C", "D"])
      expect(new Set(q.options.map(o => o.text.trim())).size).toBe(4)
      expect(q.options.every(o => o.text.trim().length > 0)).toBe(true)
      expect(q.options.filter(o => o.id === q.correctAnswerId)).toHaveLength(1)
    }
  })

  it("covers the entire written bank once across three papers and a worksheet", () => {
    const pack = getPack("class-10", subject, chapter)
    if (!pack) throw new Error("Missing teaching pack for " + slug)
    const { questions, lesson } = pack
    expect(lesson.revision.length).toBeGreaterThan(0)
    expect(lesson.steps.length).toBeGreaterThan(0)
    for (const line of [lesson.objective, ...lesson.revision, lesson.example, ...lesson.steps,
      lesson.misconception, lesson.activity, lesson.exit, lesson.answer]) expect(line).toMatch(/\S/)
    expect(questions).toHaveLength(30)
    expect(new Set(questions.map(q => q.question.trim())).size).toBe(30)
    expect(new Set(questions.map(q => q.id)).size).toBe(30)
    for (const q of questions) {
      expect(q.question).toMatch(/\S/)
      expect(q.solution).toMatch(/\S/)
      expect(q.rubric).toHaveLength(q.marks)
      expect(q.rubric.every(step => step.trim().length > 0)).toBe(true)
    }
    const selected = ["A", "B", "C", "worksheet"].flatMap(variant => {
      const rows = paper(questions, variant)
      const count = variant === "worksheet" ? 1 : 3
      expect(rows).toHaveLength(3 * count)
      for (const m of [2,3,4]) expect(rows.filter(q => q.marks === m)).toHaveLength(count)
      return rows.map(q => q.id)
    })
    expect(selected.sort()).toEqual(questions.map(q => q.id).sort())
    expect(paper(questions, "D")).toEqual([])
  })

  it("downloads the named chapter as a PowerPoint attachment", async () => {
    const response = await download(subject, chapter)
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/vnd.openxmlformats-officedocument.presentationml.presentation")
    expect(response.headers.get("content-disposition")).toBe('attachment; filename="' + slug + '.pptx"')
    expect(Buffer.from(await response.arrayBuffer()).readUInt32LE(0)).toBe(0x04034b50)
  })
})

it("keeps the current Grade 9 book separate from Grade 10", () => {
  expect(getPack("class-9", "science", "chapter-1")?.lesson.objective).toBeTruthy()
  expect(getPack("class-9", "science", "chapter-1")).not.toBe(getPack("class-10", "science", "chapter-1"))
  expect(getPack("class-11", "science", "chapter-1")).toBeUndefined()
})

it.each([
  ["math", "chapter-1"], ["constructor", "chapter-1"], ["science", "chapter-14"],
  ["mathematics", "chapter-15"], ["science", "chapter-01"], ["science", "chapter-0"],
  ["science", "../chapter-1"], ["science", "chapter-1x"]
])("rejects unavailable or malformed %s/%s", async (subject, chapter) => {
  expect(getPack("class-10", subject, chapter)).toBeUndefined()
  expect((await download(subject, chapter)).status).toBe(404)
})

it("builds editable widescreen slides and reveals the answer separately", () => {
  const zip = lessonPptx("A < B & C", {
    objective: "Goal", revision: ["Recall"], example: "Problem", steps: ["Work"],
    misconception: "Pitfall", activity: "Practise", exit: "Exit prompt", answer: "Hidden result"
  })
  // Inspect local DEFLATE entries, then verify their count against the central directory.
  const entries = new Map<string, string>()
  let offset = 0
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const nameStart = offset + 30
    const nameEnd = nameStart + zip.readUInt16LE(offset + 26)
    const start = nameEnd + zip.readUInt16LE(offset + 28)
    const end = start + zip.readUInt32LE(offset + 18)
    entries.set(zip.toString("utf8", nameStart, nameEnd), inflateRawSync(zip.subarray(start, end)).toString())
    offset = end
  }
  expect(zip.readUInt32LE(offset)).toBe(0x02014b50)
  expect(zip.readUInt16LE(zip.length - 12)).toBe(entries.size)
  expect(entries.get("ppt/presentation.xml")).toContain('cx="12192000" cy="6858000"')
  const slides = ["Goal", "Recall", "Problem", "Work", "Pitfall", "Practise", "Exit prompt", "Hidden result"]
  slides.forEach((text, i) => {
    const xml = entries.get("ppt/slides/slide" + (i + 1) + ".xml")
    expect(xml).toContain("<a:t>" + text + "</a:t>")
    if (i === 0) expect(xml).toContain("A &lt; B &amp; C")
    if (i < slides.length - 1) expect(xml).not.toContain("Hidden result")
  })
})

describe.each(Array.from({length:10}, (_,i)=>"chapter-"+(i+1)))("Class 6 Mathematics %s", chapter=>{
  it("selects only this grade and serves an editable deck",async()=>{
    const subject="mathematics"
    const pack=getPack("class-6",subject,chapter)
    if(!pack) throw Error(chapter)
    expect(pack.lesson.objective).not.toEqual(getPack("class-10",subject,chapter)?.lesson.objective)
    expect(pack.questions).toHaveLength(30)
    expect(pack.questions.every(q=>q.rubric.length===q.marks)).toBe(true)
    for(const m of [2,3,4])expect(pack.questions.filter(q=>q.marks===m)).toHaveLength(10)
    const r=await GET(new Request("http://localhost/api/teaching/mathematics/"+chapter+"?grade=class-6"),{params:{subject,chapter}})
    expect(r.headers.get("content-disposition")).toContain("class-6-mathematics-"+chapter)
    expect(r.status).toBe(200)
  })
})

vi.mock("@/lib/librarySession", () => ({hasLibrarySession: async () => true}));

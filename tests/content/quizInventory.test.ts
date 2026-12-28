import {readdirSync,readFileSync} from "node:fs"
import {it,expect} from "vitest"
import {hasQuiz} from "@/lib/data/availableQuizzes"
import {teacherDestination} from "@/lib/teacherAuthDestination"
import type {QuizData} from "@/lib/data/quizData"

it("exposes each published quiz and resolves each option key once", () => {
  for (const file of readdirSync("private/quizzes").filter(name => name.endsWith(".json"))) {
    const parts = file.match(/^(class-\d+)-(.+)-(chapter-\d+)\.json$/)
    if (!parts) continue
    expect(hasQuiz(parts[1],parts[2],parts[3]),file).toBe(true)
    const {questions}: QuizData = JSON.parse(readFileSync("private/quizzes/"+file,"utf8"))
    expect(questions.length,file).toBeGreaterThan(0)
    for (const q of questions) {
      expect(q.options.filter(o=>o.id===q.correctAnswerId),file).toHaveLength(1)
      expect(q.question.trim().length,file).toBeGreaterThan(0)
    }
  }
})
it("keeps sign-in return paths internal",()=>{
  for (const path of ["//outside.test","https://outside.test","/admin/../../other","/dashboard%2f..",null]) {
    expect(teacherDestination(path)).toBe("/dashboard")
  }
  expect(teacherDestination("/dashboard/activity")).toBe("/dashboard/activity")
})

it("avoids a single answer key across an entire chapter", () => {
  for (const file of readdirSync("private/quizzes").filter(name => /^class-.*\.json$/.test(name))) {
    const {questions}: QuizData = JSON.parse(readFileSync("private/quizzes/"+file,"utf8"))
    expect(new Set(questions.map(q => q.correctAnswerId)).size, file).toBeGreaterThan(1)
  }
})

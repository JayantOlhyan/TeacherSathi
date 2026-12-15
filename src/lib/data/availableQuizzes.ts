import counts from "./quizCounts.json"

// Generated alongside the teaching registry so the client needs no filesystem access.
const quizzes: Record<string, number> = counts

export function quizCount(grade: string, subject: string, chapter: string) {
  return quizzes[[grade, subject, chapter].join("-")] ?? 0
}

export function hasQuiz(grade: string, subject: string, chapter: string) {
  return quizCount(grade, subject, chapter) > 0
}

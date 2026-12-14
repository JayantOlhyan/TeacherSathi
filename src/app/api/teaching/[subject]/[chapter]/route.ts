import { getPack } from "@/lib/teaching"
import { lessonPptx } from "@/lib/teaching/pptx"
import { getChapterDetails } from "@/lib/data/chapters"

export function GET(request: Request, {params}: {params: {subject: string; chapter: string}}) {
  const {subject, chapter} = params
  const grade = new URL(request.url).searchParams.get("grade") ?? "class-10"
  const pack = getPack(grade, subject, chapter)
  if (!pack) return new Response("Chapter unavailable", { status: 404 })
  const {title} = getChapterDetails(grade, subject, chapter)
  return new Response(new Uint8Array(lessonPptx(title, pack.lesson)), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'attachment; filename="' + grade + '-' + subject + '-' + chapter + '.pptx"',
    }
  })
}

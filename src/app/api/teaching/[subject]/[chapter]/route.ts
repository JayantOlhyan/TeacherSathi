import { getPack } from "@/lib/teaching"
import { lessonPptx } from "@/lib/teaching/pptx"
import { getChapterDetails } from "@/lib/data/chapters"

export function GET(_: Request, {params}: {params: {subject: string; chapter: string}}) {
  const {subject, chapter} = params
  const pack = getPack("class-10", subject, chapter)
  if (!pack) return new Response("Chapter unavailable", { status: 404 })
  const {title} = getChapterDetails("class-10", subject, chapter)
  return new Response(new Uint8Array(lessonPptx(title, pack.lesson)), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'attachment; filename="class-10-' + subject + '-' + chapter + '.pptx"',
    }
  })
}

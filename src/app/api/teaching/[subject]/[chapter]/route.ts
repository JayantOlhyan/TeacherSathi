import {hasLibrarySession} from "@/lib/librarySession";
import { getPack } from "@/lib/teaching"
import { lessonPptx } from "@/lib/teaching/pptx"
import { getChapterDetails } from "@/lib/data/chapters"

export async function GET(request: Request, {params}: {params: {subject: string; chapter: string}}) {
  if (!await hasLibrarySession()) return new Response(null, {status: 401, headers: {"Cache-Control": "private, no-store"}});
  const {subject, chapter} = params
  const query = new URL(request.url).searchParams
  const grade = query.get("grade") ?? "class-10"
  const pack = getPack(grade, subject, chapter)
  if (!pack) return new Response("Chapter unavailable", { status: 404 })
  const {title} = getChapterDetails(grade, subject, chapter)
  if (query.get("format") === "classroom") return Response.json({ title, lesson: pack.lesson })
  return new Response(new Uint8Array(lessonPptx(title, pack.lesson)), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'attachment; filename="' + grade + '-' + subject + '-' + chapter + '.pptx"',
    }
  })
}

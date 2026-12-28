import {hasLibrarySession} from "@/lib/librarySession";
import {readFile} from "node:fs/promises";
import {join} from "node:path";

export const dynamic = "force-dynamic";

// Both direct and rewritten requests require a verified session in middleware.
export async function GET(_: Request, {params}: {params: {kind: string; file: string}}) {
  if (!await hasLibrarySession()) return new Response(null, {status: 401, headers: {"Cache-Control": "private, no-store"}});
  const {kind, file} = params;
  const diagram = kind === "teaching";
  if (!(diagram || kind === "qa" || kind === "quizzes") ||
      !(diagram ? /^[a-z0-9-]+\.svg$/ : /^[a-z0-9-]+\.json$/).test(file)) {
    return new Response(null, {status: 404});
  }
  try {
    const bytes = await readFile(join(process.cwd(), "private", kind, file));
    return new Response(new Uint8Array(bytes), {headers: {
      "Content-Type": diagram ? "image/svg+xml" : "application/json",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    }});
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, {status: 404});
    throw error;
  }
}

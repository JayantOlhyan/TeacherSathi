"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Link } from "@/i18n/routing";
import { getVideoChapter } from "@/lib/data/verifiedVideos";
import { hasQuiz } from "@/lib/data/availableQuizzes";
import { supabase } from "@/lib/supabase";

// User-editable metadata is only a personal reminder. Never use it for grades.
const summary = z.object({
  grade: z.string().regex(/^class-\d{1,2}$/),
  subject: z.string().max(60).regex(/^[a-z]+(?:-[a-z]+)*$/),
  chapter: z.string().regex(/^chapter-\d{1,3}$/),
  score: z.number().int().nonnegative(),
  total: z.number().int().positive().max(500),
  savedAt: z.iso.datetime(),
  title: z.string().max(300).optional(),
}).refine(value => value.score <= value.total);
type Practice = z.infer<typeof summary>;

async function getTeacher() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if (error.name === "AuthSessionMissingError") return null;
    throw error;
  }
  if (!data.user || data.user.is_anonymous) return null;
  const profile = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile.error) throw profile.error;
  return profile.data?.role === "TEACHER" ? data.user : null;
}

// Lock a quiz to its initial account. Switching accounts invalidates that attempt.
function usePracticeAccount(lock: boolean) {
  const [state, setState] = useState<{
    id?: string;
    record?: unknown;
    message?: string;
  }>({ message: "Checking practice account…" });

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setState({ message: "Practice sync is unavailable on this device." });
      return;
    }
    let version = 0;
    let timer: ReturnType<typeof setTimeout>;
    let initial: string | null | undefined;
    let changed = false;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      const id = session?.user.id ?? null;
      const current = ++version;
      clearTimeout(timer);
      if (initial === undefined) initial = id;
      if (lock && id !== initial) changed = true;
      if (changed || !id) {
        setState({ message: changed ? "Restart the quiz to save under a different account." : "Sign in with a teacher account to sync practice." });
        return;
      }
      setState({ message: "Checking practice account…" });
      // Defer Supabase calls until the auth callback releases its lock.
      timer = setTimeout(async () => {
        try {
          const user = await getTeacher();
          if (current !== version) return;
          setState(user?.id === id
            ? { id, record: user.user_metadata?.last_practice_quiz }
            : { message: "A verified teacher profile is required for practice sync." });
        } catch {
          if (current === version) setState({ message: "Could not load practice. Refresh to retry." });
        }
      }, 0);
    });
    return () => {
      version++;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [lock]);
  return state;
}

export function SavePractice({ result }: { result: Omit<Practice, "savedAt"> | null }) {
  const { id } = usePracticeAccount(true);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  if (!id || !result) return null;

  const save = async () => {
    if (!supabase || status === "saving") return;
    setStatus("saving");
    try {
      const record = summary.parse({ ...result, title: getVideoChapter(result.grade, result.subject, result.chapter)?.info.en, savedAt: new Date().toISOString() });
      const teacher = await getTeacher();
      const session = await supabase.auth.getSession();
      if (teacher?.id !== id || session.error || session.data.session?.user.id !== id) {
        setStatus("failed");
        return;
      }
      const { data, error } = await supabase.auth.updateUser({ data: { last_practice_quiz: record } });
      setStatus(!error && data.user?.id === id ? "saved" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className="mt-5 space-y-2 text-sm text-white" role="status">
      {status === "saved" ? <p>Personal practice saved to Dashboard → Activity.</p> : (
        <>
          <p>Teachers can replace their last personal practice summary. Only the chapter, score and save time are synced.</p>
          <button type="button" disabled={status === "saving"} onClick={save}
            className="rounded-xl bg-white px-4 py-3 font-bold text-green-900 disabled:opacity-60">
            {status === "saving" ? "Saving…" : "Save my practice"}
          </button>
          {status === "failed" && <p>Save could not be confirmed. Retry or finish without saving.</p>}
        </>
      )}
    </div>
  );
}

export default function LastPractice() {
  const { message, record } = usePracticeAccount(false);
  const parsed = summary.safeParse(record);
  if (!parsed.success) {
    return <p role="status">{message ?? (record == null ? "No practice saved yet. Choose Save my practice after the last question." : "This summary could not be read. Save a new practice quiz to replace it.")}</p>;
  }
  const { grade, subject, chapter, score, total, savedAt, title } = parsed.data;
  const current = getVideoChapter(grade, subject, chapter)?.info.en;
  const changed = grade === "class-9" && subject !== "hindi" ||
    grade === "class-8" && subject === "hindi" && ["chapter-4", "chapter-10"].includes(chapter);
  const canReplay = current && hasQuiz(grade, subject, chapter) && (title ? title === current : !changed);
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold capitalize">{[grade, subject, chapter].join(" · ").replaceAll("-", " ")}</h2>
      <p className="text-3xl font-bold text-green-900">{score} / {total} correct</p>
      <p>Saved <time dateTime={savedAt}>{new Date(savedAt).toLocaleString()}</time></p>
      {canReplay ? <Link className="inline-block font-bold text-green-800 underline" href={`/content/${grade}/${subject}/${chapter}/quiz`}>Practise again</Link> : <p>This saved result belongs to an earlier textbook listing.</p>}
    </div>
  );
}

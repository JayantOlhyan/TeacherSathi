"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { VideoSource } from "@/lib/data/verifiedVideos";

export default function LessonPlayer({ video, title, hi }: { video: VideoSource; title: string; hi: boolean }) {
  const { videoId } = video;
  const [loaded, setLoaded] = useState(false);
  function remember() {
    try {
      localStorage.setItem("last_sathi_view", window.location.pathname);
      localStorage.setItem("last_sathi_view_title", `Video · ${title}`);
    } catch {
      // Lesson playback remains available when the browser blocks local storage.
    }
  }

  return (
    <section aria-label={title}>
      {video.embeddable ? (
      <div className="aspect-video overflow-hidden rounded-xl border border-white/20 bg-black">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
            className="h-full w-full"
            title={title}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => { remember(); setLoaded(true); }}
            className="flex h-full w-full items-center justify-center gap-3 bg-[#103D2A] text-lg font-semibold hover:bg-[#155136] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4">
            <Play aria-hidden fill="currentColor" />
            {hi ? "YouTube पर पाठ चलाएँ" : "Play YouTube lesson"}
          </button>
        )}
      </div>
      ) : (
        <p className="rounded-xl bg-white/10 p-5">{hi ? "यह पाठ सीधे YouTube पर देखें।" : "This lesson plays directly on YouTube."}</p>
      )}
      <p className="mt-4 break-words">{video.title}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <a href={`https://www.youtube.com/channel/${video.channelId}`} target="_blank" rel="noopener noreferrer"
          className="text-emerald-100 underline">{hi ? "वीडियो स्रोत" : "Video by"} · {video.author}</a>
        <a onClick={remember} href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-emerald-100 px-4 py-3 font-semibold text-[#0B261A] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          {hi ? "YouTube पर अलग से खोलें" : "Open on YouTube"} <ExternalLink aria-hidden size={16} />
        </a>
      </div>
    </section>
  );
}

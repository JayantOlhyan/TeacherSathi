import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VideoPlayerPage from "@/app/[locale]/content/[grade]/[subject]/[chapter]/video/page";
import sources from "@/lib/data/videoLessons.json";
import { getPack } from "@/lib/teaching";

vi.mock("@/i18n/routing", () => ({ Link: "a" }));

describe("Video lesson access", () => {
  it.each(["en", "hi"])("offers direct playback and lesson fallbacks in %s", (locale) => {
    for (const [path, source] of Object.entries(sources)) {
      const [grade, subject, chapter] = path.split("/");
      const html = renderToStaticMarkup(<VideoPlayerPage params={{ locale, grade, subject, chapter }} />);
      const pack = getPack(grade, subject, chapter)!;
      expect(html, path).toContain('href="https://www.youtube.com/watch?v=' + source.videoId + '"');
      expect(html, path).toContain('href="' + pack.source.url + '"');
      expect(html, path).toContain('href="/content/' + path + '/practice?view=revision"');
      expect(html, path).toContain('href="/content/' + path + '/quiz"');
      expect(html.includes("<button"), path).toBe(source.embeddable);
      expect(html, path).not.toContain("<iframe");
    }
  });
});

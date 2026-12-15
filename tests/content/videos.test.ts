import { describe, expect, it } from "vitest";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { getVideoChapter, getVideoId } from "@/lib/data/verifiedVideos";

describe("Credited YouTube lessons", () => {
  it("uses exact slugs including multi-word subjects", () => {
    expect(getVideoId("class-6", "mathematics", "chapter-1")).toBe("RFS56_MEzNg");
    expect(getVideoId("class-6", "social-science", "chapter-1")).toBe("6hCR8ldZczE");
  });

  it("distinguishes a new chapter from an invalid route", () => {
    expect(getVideoChapter("class-6", "mathematics", "chapter-4")?.info.en)
      .toBe("Data Handling and Presentation");
    expect(getVideoId("class-6", "mathematics", "chapter-4")).toBeTruthy();
    expect(getVideoChapter("class-6", "mathematics", "chapter-400")).toBeUndefined();
  });

  it.each([
    ["Class 6", "mathematics", "chapter-1"],
    ["class-6", "Mathematics", "chapter-1"],
    ["class-6", "social science", "chapter-1"],
    ["class-6", "mathematics", "chapter-01"],
    ["class-6", "mathematics", "chapter-1x"],
    ["class-6", "mathematics", "1"],
    ["class-6", "__proto__", "chapter-1"],
    ["class-6/mathematics", "", "chapter-1"],
  ])("rejects %s / %s / %s", (grade, subject, chapter) => {
    expect(getVideoId(grade, subject, chapter)).toBeUndefined();
  });

  it("resolves all 368 distinct lessons against the current chapter titles", () => {
    const ids: string[] = [];
    const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
    for (const [grade, subjects] of Object.entries(NCERT_SYLLABUS)) {
      for (const [subject, chapters] of Object.entries(subjects)) {
        for (const {id} of chapters) {
          const video = getVideoId(slug(grade), slug(subject), `chapter-${id}`);
          const source = getVideoChapter(slug(grade), slug(subject), `chapter-${id}`)?.video;
          expect(source?.channelId).toMatch(/^UC[\w-]{22}$/);
          expect(source?.author).toBeTruthy();
          expect(source?.title).toBeTruthy();
          expect(source?.seconds).toBeGreaterThan(0);
          if (!video) throw Error("Missing video");
          expect(video).toMatch(/^[a-zA-Z0-9_-]{11}$/);
          ids.push(video);
        }
      }
    }
    expect(ids).toHaveLength(368);
    expect(new Set(ids).size).toBe(368);
  });
});

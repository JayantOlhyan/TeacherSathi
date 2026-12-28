import {vi} from "vitest";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/teaching/[subject]/[chapter]/route";
import { classroomSlides } from "@/lib/teaching/classroomSlides";
import routes from "@/lib/teaching/routes.json";
import { getPack } from "@/lib/teaching";
import { PresentationSlideSchema } from "@/lib/validations/resources";

describe("Classroom lessons", () => {
  it("uses the selected pack, including the exit prompt and answer, across all chapters", async () => {
    for (const route of Object.keys(routes)) {
      const [grade, subject, chapter] = route.split("/");
      const pack = getPack(grade, subject, chapter)!;
      const url = new URL("https://example.org/api/teaching/" + subject + "/" + chapter);
      url.searchParams.set("grade", grade);
      url.searchParams.set("format", "classroom");
      const response = await GET(new Request(url), { params: { subject, chapter } });
      expect(response.status, route).toBe(200);
      const { title, lesson } = await response.json();
      expect(lesson, route).toEqual(pack.lesson);
      const slides = classroomSlides(title, lesson);
      for (const slide of slides) PresentationSlideSchema.parse(slide);
      expect(slides[6].body, route).toBe(pack.lesson.exit);
      expect(slides[7].body, route).toBe(pack.lesson.answer);
    }
  });

  it("rejects retired chapter numbers without falling back to another lesson", async () => {
    const request = new Request("https://example.org/api/teaching/english/chapter-5?grade=class-10&format=classroom");
    expect((await GET(request, {params: {subject: "english", chapter: "chapter-5"}})).status).toBe(404);
  });
});

import { readFileSync } from "node:fs";
import supplements from "@/lib/teaching/supplements.json";
import type { QAData } from "@/lib/data/qaData";

it("keeps both languages and marking guidance in the supplemental bank", () => {
  let count = 0;
  for (const route of supplements) {
    const bank: QAData = JSON.parse(readFileSync("private/qa/" + route + ".json", "utf8"));
    for (const item of bank.questions) {
      const ref = route + "/" + item.id;
      expect(item.question, ref).toMatch(/[a-z]/i);
      expect(item.questionHi, ref).toMatch(/[\u0900-\u097f]/);
      expect(item.answer.trim(), ref).toBeTruthy();
      expect(item.answerHi?.trim(), ref).toBeTruthy();
      expect(item.keyPoints?.length, ref).toBeGreaterThan(0);
      expect(JSON.stringify(item), ref).not.toMatch(/[\u0980-\u09ff\u4e00-\u9fff\ufffd]/);
      count++;
    }
  }
  expect(count).toBe(1562);
});

vi.mock("@/lib/librarySession", () => ({hasLibrarySession: async () => true}));

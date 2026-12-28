import {it, expect, vi} from "vitest";
import {GET as file} from "@/app/api/library/[kind]/[file]/route";
import {GET as lesson} from "@/app/api/teaching/[subject]/[chapter]/route";
import {hasLibrarySession} from "@/lib/librarySession";
import {readFileSync} from "node:fs";

vi.mock("@/lib/librarySession", () => ({hasLibrarySession: vi.fn()}));
const request = new Request("https://teacher-sathi.online/api/teaching/science/chapter-1");

it("rejects unauthenticated downloads even without middleware", async () => {
  vi.mocked(hasLibrarySession).mockResolvedValue(false);
  expect((await lesson(request,{params:{subject:"science",chapter:"chapter-1"}})).status).toBe(401);
  expect((await file(request,{params:{kind:"teaching",file:"science-1.svg"}})).status).toBe(401);
});

it.each([["qa","class-10-hindi-chapter-1.json"],["quizzes","class-8-science-chapter-1.json"],["teaching","science-1.svg"]])(
  "serves unmodified private %s files to teachers", async (kind,name) => {
    vi.mocked(hasLibrarySession).mockResolvedValue(true);
    const res = await file(request,{params:{kind,file:name}});
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(await res.text()).toBe(readFileSync("private/"+kind+"/"+name,"utf8"));
  });

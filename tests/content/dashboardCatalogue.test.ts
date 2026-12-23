import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"
import Dashboard from "@/app/[locale]/dashboard/page"
import routes from "@/lib/teaching/routes.json"

const locale = vi.hoisted(() => ({ current: "en" }))
vi.mock("next-intl", () => ({ useLocale: () => locale.current }))
vi.mock("@/i18n/routing", () => ({ Link: "a" }))
vi.mock("@/components/dashboard/ClassroomSessionHeader", () => ({ default: () => null }))
vi.mock("@/components/auth/SmartboardQRAuthModal", () => ({ default: () => null }))
vi.mock("@/components/classroom/ClassroomControlPanel", () => ({ default: () => null }))

it.each(["en", "hi"])("offers every active lesson in the %s dashboard selector", language => {
  locale.current = language
  const html = renderToStaticMarkup(React.createElement(Dashboard))
  const paths = Array.from(html.matchAll(/<option [^>]*value="([^"]+)"/g), m => m[1])
  expect(paths.sort()).toEqual(Object.keys(routes).sort())
  expect(html.match(/<optgroup /g)).toHaveLength(25)
  const chapter = "/content/class-6/mathematics/chapter-1"
  for (const suffix of ["/video", "/quiz", "/test", "/qa", ...["lesson","board","worksheet","A","bank","revision"].map(view => "/practice?view=" + view)]) {
    expect(html).toContain('href="' + chapter + suffix + '"')
  }
  expect(html).toContain('href="/api/teaching/mathematics/chapter-1?grade=class-6"')
  expect(html).toContain(language === "hi" ? "वीडियो पाठ" : "Video lesson")
})

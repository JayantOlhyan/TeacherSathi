import {describe, expect, it, vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {NextRequest} from "next/server";
import {usePathname} from "next/navigation";
import sitemap from "@/app/sitemap";
import SEOLinks from "@/components/SEOLinks";
import {currentProbability, previousProbability, publicRedirect, retiredChapters} from "@/lib/publicRedirects";
import routes from "@/lib/teaching/routes.json";

vi.mock("next/navigation", () => ({usePathname: vi.fn()}));

const host = "https://teacher-sathi.online";
const chapter = "/content/class-9/hindi/chapter-6";
const redirect = (path: string, method = "GET") => {
  const request = new NextRequest(host + path, {method});
  return publicRedirect(request, request.nextUrl.pathname.replace(/^\/(en|hi)(?=\/|$)/, ""));
};

describe("public page indexing", () => {
  it.each([["/en","/"], ["/","/"], ["/hi","/hi"], ["/en"+chapter,chapter],
    [chapter,chapter], ["/hi"+chapter,"/hi"+chapter], ["/english","/english"]])(
    "normalizes the initial rewrite and browser path %s", (pathname, expected) => {
      vi.mocked(usePathname).mockReturnValue(pathname);
      const html = renderToStaticMarkup(<SEOLinks/>);
      expect(html.match(/rel="canonical"/g)).toHaveLength(1);
      expect(html).toContain(`rel="canonical" href="${host}${expected}"`);
      expect(html).not.toContain(host + "/en/");
      expect(html).not.toContain(host + "/hi//");
      if (pathname.includes(chapter)) expect(html).not.toContain('rel="alternate"');
    });
  it("only advertises translated public pages and uses the same pairs in XML", () => {
    const urls = sitemap().map(entry => entry.url);
    expect(urls.filter(url => url.startsWith(host + "/hi"))).toHaveLength(8);
    for (const url of urls.filter(url => !url.startsWith(host + "/hi"))) {
      const path = url.slice(host.length).replace(/\/$/, "");
      const hindi = host + "/hi" + path;
      const translated = urls.includes(hindi);
      for (const variant of [url,hindi]) {
        vi.mocked(usePathname).mockReturnValue(new URL(variant).pathname);
        const html = renderToStaticMarkup(<SEOLinks/>);
        expect(html).toContain(`rel="canonical" href="${translated ? variant : url}"`);
        expect(html.includes(`hrefLang="hi" href="${hindi}"`)).toBe(translated);
        expect(html.includes(`hrefLang="en" href="${url}"`)).toBe(translated);
      }
      expect(redirect("/en"+path)?.headers.get("location")).toBe(url);
    }
  });
  it("lists canonical public routes once, excluding every teaching pack and grade", () => {
    const entries = sitemap();
    const urls = new Set(entries.map(entry => entry.url));
    expect(urls.size).toBe(entries.length);
    for (const key of Object.keys(routes)) expect(urls.has(host + "/content/" + key)).toBe(false);
    for (const grade of [6,7,8,9,10]) expect(urls.has(host + "/content/class-" + grade)).toBe(false);
    expect(urls.has(host + "/best-teaching-platform")).toBe(true);
    expect(entries.some(e=>e.url.includes("/ncert-class-"))).toBe(false);
    for (const {url, lastModified} of entries) {
      expect(url).toMatch(/^https:\/\/teacher-sathi\.online\//);
      expect(new URL(url).pathname).not.toMatch(/^\/(en|dashboard|admin|login|signup)(\/|$)/);
      expect(redirect(new URL(url).pathname)).toBeUndefined();
      expect(lastModified).toBeUndefined();
    }
  });
  it("preserves query strings and leaves protected paths and POSTs alone", () => {
    expect(redirect("/en"+chapter+"?ref=1")?.headers.get("location")).toBe(host+chapter+"?ref=1");
    expect(redirect("/en"+chapter)?.status).toBe(308);
    expect(redirect("/en/dashboard")).toBeUndefined();
    expect(redirect("/en/pricing","POST")).toBeUndefined();
  });
  it("consolidates only public Netlify URLs and preserves referrals", () => {
    const legacy = "https://teachersathi.netlify.app";
    for (const {url} of sitemap()) {
      const path = new URL(url).pathname;
      const result = publicRedirect(new NextRequest(legacy + path + "?ref=li"), path.replace(/^\/hi(?=\/|$)/, ""));
      expect(result?.status).toBe(308);
      expect(result?.headers.get("location")).toBe(url + "?ref=li");
    }
    for (const path of ["/auth/callback", "/api/library", "/dashboard", chapter]) {
      expect(publicRedirect(new NextRequest(legacy + path),path)).toBeUndefined();
    }
  });
  it("retires old numbers without redirecting unrelated lessons", () => {
    for (const prefix of ["", "/hi"]) {
      for (const path of retiredChapters) expect(redirect(prefix+path)?.status).toBe(410);
      expect(redirect(prefix+previousProbability)?.headers.get("location")).toBe(host+prefix+currentProbability);
    }
    expect(sitemap().map(entry => entry.url)).not.toContain(host + currentProbability);
  });
});

import {NextResponse, type NextRequest} from "next/server";

import {publicPages} from './publicPages';

// Keep retired numbers separate from live chapter URLs. Check against the syllabus in tests.
export const retiredChapters = [
  "/content/class-10/english/chapter-5",
  "/content/class-10/english/chapter-6",
  "/content/class-9/english/chapter-17",
  "/content/class-9/english/chapter-18",
  "/content/class-9/english/chapter-19",
  "/content/class-9/social-science/chapter-16",
];
export const previousProbability = "/content/class-9/mathematics/chapter-15";
export const currentProbability = "/content/class-9/mathematics/chapter-7";

export function publicRedirect(request: NextRequest, path: string) {
  if (request.method !== "GET" && request.method !== "HEAD") return;
  const url = request.nextUrl.clone();
  // Only consolidate public pages. Keep callbacks, APIs and signed links on their original host.
  if (url.hostname === 'teachersathi.netlify.app' && publicPages.some(page => page.path === (path === '/' ? '' : path))) {
    const target = new URL('https://teacher-sathi.online/');
    target.pathname = url.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    target.search = url.search;
    return NextResponse.redirect(target, 308);
  }
  const hi = url.pathname.startsWith("/hi/");
  if (path === "/resources/teachersathi-vs-magicschool-ai") {
    url.pathname = (hi ? "/hi" : "") + "/compare/teachersathi-vs-magicschool-ai";
    return NextResponse.redirect(url, 308);
  }
  if (retiredChapters.includes(path)) {
    const subject = (hi ? "/hi" : "") + path.slice(0, path.lastIndexOf("/"));
    const title = hi ? "यह अध्याय अब पाठ्यक्रम में नहीं है" : "This chapter has left the syllabus";
    const label = hi ? "वर्तमान अध्याय देखें" : "Browse current chapters";
    return new NextResponse(`<!doctype html><html lang="${hi ? "hi" : "en"}"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
      <main style="max-width:36rem;margin:12vh auto;padding:1rem;font:1.1rem system-ui;color:#14532D">
      <h1>${title}</h1><a href="${subject}">${label}</a></main></html>`,
      {status: 410, headers: {"Content-Type": "text/html; charset=utf-8"}});
  }
  if (path === previousProbability) {
    url.pathname = (hi ? "/hi" : "") + currentProbability;
    return NextResponse.redirect(url, 308);
  }
  // Only permanent public aliases. Let next-intl handle sessions and private routes.
  if (/^\/en(?:\/|$)/.test(url.pathname) &&
      (publicPages.some(page => page.path === path) || /^(?:\/?|\/(?:content|resources|support|for|compare|pricing|terms|privacy)(?:\/.*)?|\/ncert-class-[\w-]+)$/.test(path))) {
    url.pathname = path || "/";
    return NextResponse.redirect(url, 308);
  }
}

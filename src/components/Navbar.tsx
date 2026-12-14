"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { BookOpen, Menu, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";

export function Wordmark() {
  return <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 font-editorial text-[1.38rem] font-bold leading-none tracking-tight sm:text-[1.8rem]">
    <BookOpen className="h-[1.2em] w-[1.2em]" strokeWidth={1.8} aria-hidden/>TeacherSathi
  </Link>;
}

export default function Navbar() {
  const hi = useLocale() === "hi";
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const router = useRouter();
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    const sub = supabase?.auth.onAuthStateChange((_, session) => setSignedIn(Boolean(session?.user)));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e:PointerEvent) => { if (!header.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e:KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("keydown",escape);
    return () => {
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("keydown",escape);
    };
  }, [open]);
  const items = [
    ["/#resources", hi ? "संसाधन" : "Resources"],
    ["/#how-it-works", hi ? "कैसे काम करता है" : "How it works"],
    ["/assistant", hi ? "सहायक" : "Assistant"],
  ];
  const auth = /^\/(login|signup|forgot-password|reset-password)$/.test(path);
  const target = signedIn ? "/dashboard" : path === "/signup" ? "/login" : "/signup";
  const label = signedIn ? (hi ? "डैशबोर्ड" : "Dashboard") : path === "/signup" ? (hi ? "लॉग इन" : "Sign in") : (hi ? "शुरू करें" : "Get started");
  const navLink = "inline-flex min-h-11 items-center font-medium hover:underline underline-offset-4";
  return <header ref={header} className="no-print relative z-30 border-b border-[#103D28]/10 bg-[#FAF8F2] text-[#103D28]">
    <div className="mx-auto flex min-h-[72px] w-[90%] max-w-[1440px] items-center justify-between gap-3 py-3 lg:min-h-[88px]">
      <Wordmark/>
      <nav aria-label={hi ? "मुख्य मेन्यू" : "Main"} className="hidden items-center gap-7 lg:flex xl:gap-10">
        {items.map(([href,name])=><Link key={href} className={navLink} href={href}>{name}</Link>)}
      </nav>
      <div className="flex items-center gap-2 lg:gap-6">
        <button type="button" onClick={()=>router.replace(path+window.location.search+window.location.hash, {locale:hi ? "en" : "hi"})} lang={hi ? "en" : "hi"} className={navLink+" justify-center min-w-11"}>{hi ? "English" : "हिन्दी"}</button>
        {!signedIn && !auth && <Link href="/login" className={navLink+" hidden sm:inline-flex"}>{hi ? "लॉग इन" : "Sign in"}</Link>}
        <Link href={target} className="hidden min-h-11 items-center rounded-lg bg-[#103D28] px-5 font-semibold text-white transition-colors hover:bg-[#225637] sm:inline-flex">{label}</Link>
        <button type="button" ref={toggle} onClick={()=>setOpen(!open)} aria-label={hi ? "मेन्यू" : "Menu"} aria-expanded={open} aria-controls="mobile-menu" className="grid size-11 place-items-center lg:hidden">{open ? <X/> : <Menu/>}</button>
      </div>
    </div>
    <nav aria-label={hi ? "मोबाइल मेन्यू" : "Mobile"} id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full border-t border-emerald-950/10 bg-[#FAF8F2] px-[5%] pb-5 shadow-lg lg:hidden">
      <div className="flex flex-col divide-y divide-emerald-950/10" onClick={()=>setOpen(false)}>
        {items.map(([href,name])=><Link className={navLink} key={href} href={href}>{name}</Link>)}
        {!signedIn && !auth && <Link className={navLink+" sm:hidden"} href="/login">{hi ? "लॉग इन" : "Sign in"}</Link>}
        <Link href={target} className={navLink+" sm:hidden"}>{label}</Link>
      </div>
    </nav>
  </header>;
}

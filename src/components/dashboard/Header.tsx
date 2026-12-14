"use client";

import BrandLogo from "@/components/BrandLogo";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { CircleHelp, LogOut, Search, Settings, Shield, User } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";
import { GlobalCommandSearch } from "@/components/search/GlobalCommandSearch";

const menuItem = "flex w-full min-h-12 items-center gap-3 rounded-lg px-3 font-medium hover:bg-[#f3f6f1]";
const control = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-[#284533] hover:bg-[#eef4e9]";

export function Header() {
  const hi = useLocale() === "hi";
  const pathname = usePathname();
  const router = useRouter();
  const profile = useRef<HTMLDetailsElement>(null);
  const [account, setAccount] = useState<{name: string; admin:boolean} | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    supabase?.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      const name = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";
      setAccount({
        name: name || user.email?.split("@")[0] || "",
        admin: ["SUPER_ADMIN","ADMIN"].includes(user.app_metadata?.role),
      });
    }).catch(() => setAccount(null));
    const openSearch = () => setSearchOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && profile.current?.open) {
        profile.current.open = false;
        profile.current.querySelector("summary")?.focus();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(open => !open);
      }
    };
    const closeOutside = (e: Event) => {
      if (profile.current && !profile.current.contains(e.target as Node)) profile.current.open = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", openSearch);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", openSearch);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);

  useEffect(() => { if (profile.current) profile.current.open = false; }, [pathname]);

  async function signOut() {
    if (!supabase) return;
    try {
      const {error} = await supabase.auth.signOut({scope: "local"});
      if (error) throw error;
      window.location.assign("/");
    } catch {
      setSignOutFailed(true);
    }
  }

  const initials = account?.name.split(/\s+/).slice(0,2).map(word => word[0]).join("").toUpperCase();
  const here = pathname === "/dashboard";
  const search = hi ? "अध्याय खोजें" : "Find a chapter";
  const name = hi ? "शिक्षक खाता" : "Teacher account";
  return (
    <header className="relative z-20 flex min-h-[68px] shrink-0 items-center justify-between gap-2 pl-16 pr-3 text-[#1A2E20] sm:pr-6 lg:min-h-[76px] lg:px-9 print:hidden">
      {here
        ? <h1 className="text-[26px] font-bold sm:text-[32px]">{hi ? "आज" : "Today"}</h1>
        : <Link className="truncate font-editorial text-lg font-bold text-[#14532D] lg:font-sans" href="/dashboard">
            <BrandLogo className="w-[144px] lg:hidden" />
            <span className="hidden lg:inline">{hi ? "आज की कक्षा" : "Today"}</span>
          </Link>}
      <div className="flex shrink-0 items-center gap-1 sm:gap-4">
        <button type="button" className={control + " sm:px-3"} onClick={() => setSearchOpen(true)} aria-label={search} aria-keyshortcuts="Meta+k Control+k">
          <Search size={20} aria-hidden /><span className="hidden sm:inline">{search}</span>
        </button>
        <button type="button" lang={hi ? "en" : "hi"} className={control + " px-2 font-semibold"}
          onClick={() => router.replace(pathname + window.location.search + window.location.hash, {locale: hi ? "en" : "hi"})}>
          {hi ? "English" : "हिन्दी"}
        </button>
        {account ? (
          <details ref={profile} className="relative">
            <summary aria-label={name} className="grid size-11 cursor-pointer list-none place-items-center rounded-full bg-[#e5efdc] font-bold text-[#123d29] [&::-webkit-details-marker]:hidden">
              {initials || <User size={21} aria-hidden />}
            </summary>
            <div className="absolute right-0 top-full mt-2 w-60 max-w-[90vw] rounded-xl border border-[#d6e1d5] bg-white p-2 shadow-lg">
              <p className="truncate border-b border-[#e4e9df] px-3 py-2 font-semibold">{account.name || name}</p>
              <Link href="/dashboard/profile" className={menuItem}><User size={19} aria-hidden/>{hi ? "प्रोफ़ाइल" : "Profile"}</Link>
              <Link href="/dashboard/settings" className={menuItem}><Settings size={19} aria-hidden/>{hi ? "सेटिंग्स" : "Settings"}</Link>
              <Link href="/support" className={menuItem}><CircleHelp size={19} aria-hidden/>{hi ? "सहायता" : "Help"}</Link>
              {account.admin && <Link href="/admin" className={menuItem}><Shield size={19} aria-hidden/>{hi ? "प्रशासन" : "Administration"}</Link>}
              <button className={menuItem} type="button" onClick={signOut}><LogOut size={19} aria-hidden/>{hi ? "लॉग आउट" : "Sign out"}</button>
              {signOutFailed && <p role="alert" className="px-3 text-sm text-red-800">{hi ? "लॉग आउट नहीं हुआ। फिर प्रयास करें।" : "Sign out failed. Please try again."}</p>}
            </div>
          </details>
        ) : <Link className={control + " px-2 font-semibold"} href="/login">{hi ? "लॉग इन" : "Sign in"}</Link>}
      </div>
      <GlobalCommandSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

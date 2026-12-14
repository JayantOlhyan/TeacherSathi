"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import {
  Home, Library, Users, ClipboardCheck, ChartNoAxesColumn, Settings, BookOpen,
  Menu, X, PenLine, FolderOpen, Building2, CreditCard, Files, Compass,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";

const teaching = [
  ["/dashboard", Home, "Today", "आज"],
  ["/content", Library, "Library", "पुस्तकालय"],
  ["/dashboard/classes", Users, "My classes", "मेरी कक्षाएँ"],
  ["/dashboard/assessments", ClipboardCheck, "Assessments", "मूल्यांकन"],
  ["/dashboard/reports", Files, "Reports", "रिपोर्ट"],
  ["/dashboard/analytics", ChartNoAxesColumn, "Analytics", "विश्लेषण"],
] as const;

const tools = [
  ["/dashboard/create", Compass, "Assistant", "शिक्षण सहायक"],
  ["/dashboard/whiteboard", PenLine, "Whiteboard", "व्हाइटबोर्ड"],
  ["/dashboard/resources", FolderOpen, "My resources", "मेरी सामग्री"],
  ["/dashboard/settings", Settings, "Settings", "सेटिंग्स"],
] as const;

const admin = [
  ["/admin/institutional", Building2, "Institutions", "संस्थाएँ"],
  ["/dashboard/admin/billing", CreditCard, "Billing", "बिलिंग"],
] as const;

export function Sidebar() {
  const hi = useLocale() === "hi";
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase?.auth.getUser().then(({data: {user}}) => {
      setIsAdmin(["SUPER_ADMIN", "ADMIN"].includes(user?.app_metadata?.role));
    }).catch(() => setIsAdmin(false));
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  const label = hi ? "शिक्षक मेन्यू" : "Teacher navigation";
  const menu = (
    <>
      <div className="flex min-h-[76px] items-center justify-between gap-2 px-5">
        <Link href="/" onClick={close} className="inline-flex items-center gap-2 text-[#103D28]">
          <BookOpen size={32} strokeWidth={1.8} aria-hidden />
          <span className="font-editorial text-[23px] font-bold tracking-tight">TeacherSathi</span>
        </Link>
        <button type="button" className="grid size-11 place-items-center rounded-lg hover:bg-[#edf4e8] lg:hidden" aria-label={hi ? "मेन्यू बंद करें" : "Close menu"} onClick={close}>
          <X aria-hidden />
        </button>
      </div>
      <nav aria-label={label} className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
        {[teaching, tools, ...(isAdmin ? [admin] : [])].map(group =>
          <div key={group[0][0]} className="space-y-1 py-4 first:pt-1 [&+div]:border-t [&+div]:border-[#e4e9df]">
            {group.map(([href, Icon, en, hindi]) => {
              const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));
              return <Link key={href} href={href} onClick={close} prefetch={false}
                aria-current={active ? "page" : undefined}
                className={"flex min-h-12 items-center gap-3.5 rounded-lg px-4 py-2 text-[17px] " +
                  (active ? "bg-[#e5f0df] font-semibold text-[#103d28]" : "font-medium text-[#303b34] hover:bg-[#f3f6f1]")}>
                <Icon size={21} strokeWidth={1.8} aria-hidden />
                {hi ? hindi : en}
              </Link>;
            })}
          </div>)}
      </nav>
    </>
  );

  return <>
    <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-[#dde4db] bg-white lg:flex print:!hidden">{menu}</aside>
    <button type="button" aria-label={hi ? "मेन्यू खोलें" : "Open menu"} aria-haspopup="dialog"
      onClick={() => drawer.current?.showModal()}
      className="absolute left-3 top-3 z-30 grid size-11 place-items-center rounded-lg text-[#103d28] hover:bg-[#edf4e8] lg:hidden print:hidden">
      <Menu aria-hidden />
    </button>
    <dialog ref={drawer} aria-label={label} onClick={event => { if (event.target === drawer.current) close(); }}
      className="fixed inset-y-0 left-0 right-auto m-0 h-full max-h-none w-[310px] max-w-[95vw] bg-white p-0 backdrop:bg-[#0b231a]/40">
      <div className="flex h-full flex-col">{menu}</div>
    </dialog>
  </>;
}

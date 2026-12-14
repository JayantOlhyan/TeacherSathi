import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { hasTeacherLifetime } from "@/lib/billing/teacherLifetime";
import { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import DashboardAuthGuard from "@/components/dashboard/DashboardAuthGuard";

export const metadata: Metadata = {
  title: "Educator Dashboard",
  description: "Manage your Indian classrooms, generate AI lesson plans, access interactive whiteboards, and track student activity on your TeacherSathi dashboard.",
};

async function LifetimeStatus() {
  if (!await hasTeacherLifetime(createClient())) return null;
  const hi = (await getLocale()) === "hi";
  return (
    <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950">
      {hi ? "आजीवन शिक्षक सदस्यता सक्रिय है। नवीनीकरण की ज़रूरत नहीं है।" : "Lifetime teacher access active. No renewal required."}
    </p>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardAuthGuard>
      <div className="h-screen flex bg-[#F8FAF8] font-sans overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 overflow-y-auto p-8">
            <LifetimeStatus />
            {children}
          </main>
        </div>
      </div>
    </DashboardAuthGuard>
  );
}

import styles from "./workspace.module.css";
import { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import AdminRoleGuard from "@/components/admin/AdminRoleGuard";

export const metadata: Metadata = {
  title: "Admin CMS Portal – TeacherSathi",
  description: "Manage teaching resources and review platform health.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminRoleGuard>
      <div className="h-dvh flex bg-[#F8FAF8] font-sans overflow-hidden text-slate-800">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className={`${styles.screen} flex-1 overflow-y-auto p-4 sm:p-6 lg:p-9`}>
            {children}
          </main>
        </div>
      </div>
    </AdminRoleGuard>
  );
}

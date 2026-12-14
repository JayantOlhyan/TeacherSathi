"use client";

import { useState, useEffect } from "react";
import { Link } from "@/i18n/routing";
import {
  Users, BookOpen, Layers, HelpCircle, FileText,
  Terminal, Activity, Plus, ArrowRight, Database
} from "lucide-react";
import { adminStore, AuditLog } from "@/lib/adminStore";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalSubjects: 0,
    totalBooks: 0,
    totalChapters: 0,
    totalQuestions: 0,
    totalMedia: 0,
    totalVideos: 0,
    totalAnnouncements: 0,
    totalUsers: 0
  });

  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    // Load counts from local state manager
    setStats({
      totalClasses: adminStore.getClasses().filter(c => !c.is_archived).length,
      totalSubjects: adminStore.getSubjects().filter(s => !s.is_archived).length,
      totalBooks: adminStore.getBooks().filter(b => !b.is_archived).length,
      totalChapters: adminStore.getChapters().length,
      totalQuestions: adminStore.getQuestions().filter(q => !q.is_archived).length,
      totalMedia: adminStore.getMediaAssets().length,
      totalVideos: adminStore.getVideos().length,
      totalAnnouncements: adminStore.getAnnouncements().filter(a => a.status !== "ARCHIVED").length,
      totalUsers: adminStore.getUsers().length
    });

    setRecentLogs(adminStore.getAuditLogs().slice(0, 5));
  }, []);

  const cardData = [
    { title: "Classes", value: stats.totalClasses, href: "/admin/content/classes", icon: Layers },
    { title: "Subjects", value: stats.totalSubjects, href: "/admin/content/subjects", icon: BookOpen },
    { title: "Chapters", value: stats.totalChapters, href: "/admin/content/chapters", icon: FileText },
    { title: "Questions", value: stats.totalQuestions, href: "/admin/questions", icon: HelpCircle },
    { title: "Media Library", value: stats.totalMedia, href: "/admin/media", icon: Database },
    { title: "Administrators", value: stats.totalUsers, href: "/admin/users", icon: Users }
  ];

  const quickActions = [
    { title: "School billing", desc: "View institutional subscriptions & revenue", href: "/admin/billing", color: "hover:border-emerald-500/50" },
    { title: "Add Chapter", desc: "Add an NCERT chapter", href: "/admin/content/chapters", color: "hover:border-purple-500/50" },
    { title: "Add Question", desc: "Create a single test question", href: "/admin/questions", color: "hover:border-amber-500/50" },
    { title: "Bulk Import", desc: "Upload CSV/JSON question sheets", href: "/admin/questions/import", color: "hover:border-emerald-500/50" },
    { title: "New Announcement", desc: "Prepare a classroom notice", href: "/admin/announcements", color: "hover:border-sky-500/50" }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d9e4db] pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#103D28]">Administration</h1>
          <p className="mt-2 text-base text-slate-600">These catalogue totals and activity records come from the local preview.</p>
        </div>
        <Link href="/admin/operations" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#103D28] px-5 py-3 font-semibold text-white hover:bg-green-900">
          <Activity className="size-5" /> Platform operations
        </Link>
      </header>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {cardData.map((card, idx) => (
          <Link
            key={idx}
            href={card.href}
            className="bg-white hover:bg-[#E7F1DF] border border-[#d9e4db] rounded-xl p-3 sm:p-5 block transition-colors hover:border-[#103D28] "
          >
            <div className="flex flex-wrap gap-1 items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-600">
                {card.title}
              </span>
              <div className="p-1.5 rounded-lg bg-[#E7F1DF] text-[#103D28]">
                <card.icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#103D28]">{card.value}</p>
          </Link>
        ))}
      </div>

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions Panel */}
        <div className="bg-white border border-[#d9e4db] rounded-xl p-4 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#103D28] flex items-center gap-2 border-b border-[#d9e4db] pb-3">
            <Activity className="w-4 h-4 text-green-800" /> Quick actions
          </h3>
          <div className="grid grid-cols-1 gap-2.5">
            {quickActions.map((action, idx) => (
              <Link
                key={idx}
                href={action.href}
                className={`bg-[#fcfcf9] border border-[#d9e4db] p-3.5 rounded-xl flex items-center justify-between transition-all ${action.color} group`}
              >
                <div>
                  <h4 className="text-sm font-bold text-[#103D28] group-hover:text-green-800 transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-sm text-slate-600 mt-0.5">{action.desc}</p>
                </div>
                <Plus className="w-4 h-4 text-slate-600 group-hover:text-green-800 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Platform Operations / Audit log */}
        <div className="lg:col-span-2 bg-white border border-[#d9e4db] rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-3 justify-between items-center border-b border-[#d9e4db] pb-3">
            <h3 className="text-sm font-bold text-[#103D28] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-green-800" /> Recent activity
            </h3>
            <Link href="/admin/audit-logs" className="text-sm text-green-800 hover:text-green-900 font-bold flex items-center gap-1">
              Audit logs <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#d9e4db] text-slate-600 font-bold">
                  <th className="pb-3.5 font-semibold">User</th>
                  <th className="pb-3.5 font-semibold">Action</th>
                  <th className="pb-3.5 font-semibold">Target Entity</th>
                  <th className="pb-3.5 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#E7F1DF]">
                    <td className="py-3 font-semibold text-slate-800 max-w-[150px] truncate">{log.admin_email}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#E7F1DF] border border-[#d9e4db] text-sm text-slate-600 font-semibold font-mono">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600 font-medium font-mono">{log.entity_type} ({log.entity_id})</td>
                    <td className="py-3 text-slate-600">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

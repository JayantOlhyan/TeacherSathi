"use client";

import { WorkspaceHeading } from "../activity/WorkspaceHeading";
import { useState, useEffect } from "react";
import { Link } from "@/i18n/routing";
import {
  BookOpen,
  BrainCircuit,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface AssessmentItem {
  id: string;
  title: string;
  assessment_type: string;
  grade_id: string;
  subject_id: string;
  total_marks: number;
  duration_minutes: number;
  status: string;
  created_at: string;
}

export default function ReportsPage() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAssessments() {
      try {
        const res = await fetch("/api/assessments");
        if (res.ok) {
          const json = await res.json();
          setAssessments(json.data || []);
        }
      } catch (err) {
        console.error("Failed to load assessments for reports:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAssessments();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      <WorkspaceHeading
        title={["Assessment reports", "मूल्यांकन रिपोर्ट"]}
        description={["Review results by class or look at individual questions.", "कक्षा के परिणाम देखें या प्रत्येक प्रश्न का विश्लेषण करें।"]}
      >
        <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 rounded-xl bg-[#103D28] px-5 py-2 text-white hover:bg-green-900">
          <BrainCircuit className="size-5" /> Class insights
        </Link>
      </WorkspaceHeading>

      {/* Assessments Summary Table */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Completed & Published Assessments</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Click &quot;View Item Diagnostics&quot; to inspect question error rates and student score distributions.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-600">
            <Calendar className="w-4 h-4" /> Academic Year 2026-27
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm font-bold text-gray-500">
            Loading assessment records...
          </div>
        ) : assessments.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-sm font-bold text-gray-600">No assessments created or completed yet.</p>
            <Link href="/dashboard/assessments/create">
              <Button className="bg-[#14532D] text-white text-sm font-semibold px-4 py-2 rounded-xl mt-2">
                Create First Assessment
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-600 text-sm font-semibold">
                  <th className="py-3 px-4">Assessment Title</th>
                  <th className="py-3 px-4">Curriculum</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Marks & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm">
                {assessments.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FDFBF7] transition-all">
                    <td className="py-4 px-4 font-bold text-gray-800">
                      {a.title}
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-gray-600">
                      {a.grade_id} • {a.subject_id}
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-gray-500">
                      {a.assessment_type.replace(/_/g, " ")}
                    </td>
                    <td className="py-4 px-4 text-sm font-semibold text-gray-700">
                      {a.total_marks} Marks • {a.duration_minutes}m
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-sm font-semibold px-2.5 py-0.5 rounded-full ${
                        a.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-700"
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Link href={`/dashboard/assessments/${a.id}/results`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-sm font-semibold border-gray-200 hover:bg-gray-50 rounded-xl"
                        >
                          Item Diagnostics
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

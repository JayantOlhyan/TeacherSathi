"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Activity,
  CheckCircle2,
  Cpu,
  Database,
  RefreshCw,
  RotateCcw,
  Server,
  Trash2,
} from "lucide-react";

const services = [
  ["database", "Database", Database],
  ["aiProvider", "Guided assistant", Cpu],
  ["storage", "File storage", Server],
  ["queue", "Job queue", Activity],
] as const;

interface HealthData {
  status: "LIVE" | "READY" | "DEGRADED";
  uptimeSeconds?: number;
  dependencies?: Partial<Record<typeof services[number][0], {
    status: string;
    latencyMs?: number;
    message?: string;
  }>>;
  metrics?: { totalRequests?: number };
}

interface DeadLetterJob {
  id: string;
  originalJobId: string;
  jobType: string;
  queueName: string;
  failureReason: string;
  retryCount: number;
  status: "DEAD" | "REQUEUED" | "PURGED";
  lastAttemptedAt: string;
}

interface FeatureFlag {
  id: string;
  flagKey: string;
  description?: string;
  isEnabled: boolean;
  scope: string;
  rolloutPercentage: number;
  targetIds: string[];
}

export default function AdminOperationsPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [jobs, setJobs] = useState<DeadLetterJob[] | null>(null);
  const [flags, setFlags] = useState<FeatureFlag[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [operatorReason, setOperatorReason] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "dlq" | "flags">("overview");

  const fetchData = useCallback(async () => {
    setLoading(true);
    const load = async (url: string) => {
      try {
        const response = await fetch(url, { cache: "no-store" });
        // The health endpoint also returns a diagnostic payload when down.
        if (response.ok || (url === "/api/health" && response.status === 503)) {
          return await response.json();
        }
      } catch {
        // Preserve results from unrelated checks when one service fails.
      }
      return null;
    };
    const [snapshot, queue, controls] = await Promise.all([
      load("/api/health"),
      load("/api/admin/operations/jobs?status=DEAD"),
      load("/api/admin/operations/feature-flags"),
    ]);
    setHealth(snapshot?.status ? snapshot : null);
    setJobs(Array.isArray(queue?.jobs) ? queue.jobs : null);
    setFlags(Array.isArray(controls?.flags) ? controls.flags : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, 15000); // 15s refresh
    return () => clearInterval(timer);
  }, [fetchData]);

  const handleRequeue = async (deadLetterId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/operations/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deadLetterId,
          operatorNotes: operatorReason || "Operator manual retry from console",
        }),
      });
      if (res.ok) {
        setOperatorReason("");
        await fetchData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handlePurge = async (deadLetterId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/operations/jobs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deadLetterId,
          operatorNotes: operatorReason || "Operator manual purge from console",
        }),
      });
      if (res.ok) {
        setOperatorReason("");
        await fetchData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFlag = async (flag: FeatureFlag) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/operations/feature-flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flagKey: flag.flagKey,
          isEnabled: !flag.isEnabled,
          scope: flag.scope,
          rolloutPercentage: flag.rolloutPercentage,
          reason: `Operator toggled ${flag.flagKey} to ${!flag.isEnabled ? "ENABLED" : "DISABLED"}`,
        }),
      });
      if (res.ok) {
        await fetchData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Platform operations
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Admin
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Check service health, retry failed tasks and manage feature access. Updates every 15 seconds.
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-600" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 overflow-x-auto whitespace-nowrap border-b border-gray-200">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition ${
            activeTab === "overview"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Health
        </button>
        <button
          onClick={() => setActiveTab("dlq")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
            activeTab === "dlq"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Failed jobs
          {jobs && jobs.length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">
              {jobs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("flags")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition ${
            activeTab === "flags"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Feature flags
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              ["Platform", health?.status],
              ["Process uptime", health?.uptimeSeconds == null ? null : formatUptime(health.uptimeSeconds)],
              ["API calls", health?.metrics?.totalRequests?.toLocaleString()],
              ["Failed jobs", jobs?.length],
            ].map(([name, value]) => (
              <div key={name} className="rounded-xl border border-[#dce5de] bg-white p-4 sm:p-6">
                <dt className="text-sm font-medium text-slate-600">{name}</dt>
                <dd className="mt-2 text-base font-semibold tabular-nums tracking-tight text-[#103D28] sm:text-xl">
                  {value ?? (loading ? "Checking…" : "Unavailable")}
                </dd>
              </div>
            ))}
          </dl>
          <section className="overflow-hidden rounded-xl border border-[#dce5de] bg-white">
            <h2 className="bg-[#E7F1DF] px-5 py-4 text-lg font-semibold text-[#103D28]">Services</h2>
            <ul className="divide-y divide-[#dce5de]">
              {services.map(([key, name, Icon]) => {
                const service = health?.dependencies?.[key];
                const tone = service?.status === "HEALTHY" ? "text-green-800" :
                  service?.status ? "text-amber-900" : "text-slate-600";
                return (
                  <li key={key} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Icon aria-hidden className="size-5 shrink-0 text-[#103D28]" />
                      <div>
                        <h3 className="font-semibold text-slate-900">{name}</h3>
                        {service?.message && <p className="text-sm text-slate-600">{service.message}</p>}
                      </div>
                    </div>
                    <span className={`text-sm font-semibold tabular-nums ${tone}`}>
                      {service?.latencyMs != null && `${service.latencyMs} ms · `}
                      {service?.status || (health ? "Not monitored" : loading ? "Checking…" : "Unavailable")}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {/* Dead-Letter Queue Tab */}
      {activeTab === "dlq" && (
        <div className="p-6 bg-white border border-gray-200 rounded-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Dead-Letter Queue (DLQ)</h2>
              <p className="text-sm text-gray-500">Jobs that exceeded max retry thresholds quarantined for inspection.</p>
            </div>
          </div>

          {!jobs ? <p role="status">{loading ? "Checking…" : "Failed jobs could not be loaded."}</p> : jobs.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-lg">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="mt-3 text-base font-semibold text-gray-900">DLQ is clean</h3>
              <p className="text-sm text-gray-500 mt-1">No permanently failed jobs are waiting for manual intervention.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-500">
                <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-700">
                  <tr>
                    <th className="px-4 py-3">Job ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Failure Reason</th>
                    <th className="px-4 py-3">Attempts</th>
                    <th className="px-4 py-3">Last Attempt</th>
                    <th className="px-4 py-3 text-right">Operator Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-900">{job.originalJobId}</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{job.jobType}</td>
                      <td className="px-4 py-3 text-red-600 max-w-xs truncate">{job.failureReason}</td>
                      <td className="px-4 py-3">{job.retryCount}</td>
                      <td className="px-4 py-3 text-xs">{new Date(job.lastAttemptedAt).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleRequeue(job.id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-xs font-medium"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Requeue
                        </button>
                        <button
                          onClick={() => handlePurge(job.id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded text-xs font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Purge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Feature flags Tab */}
      {activeTab === "flags" && (
        <div className="p-6 bg-white border border-gray-200 rounded-xl space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Feature Flag Management</h2>
            <p className="text-sm text-gray-500">Control progressive rollouts and instant platform kill-switches.</p>
          </div>

          <div className="divide-y divide-gray-200">
            {!flags && <p role="status">{loading ? "Checking…" : "Feature settings could not be loaded."}</p>}
            {flags?.map((flag) => (
              <div key={flag.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="break-all font-semibold text-gray-900">{flag.flagKey}</span>
                    <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded font-mono">
                      {flag.scope}
                    </span>
                    <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded">
                      {flag.rolloutPercentage}% Rollout
                    </span>
                  </div>
                  {flag.description && <p className="text-xs text-gray-500 mt-1">{flag.description}</p>}
                </div>

                <button
                  onClick={() => handleToggleFlag(flag)}
                  disabled={actionLoading}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                    flag.isEnabled
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                  }`}
                >
                  {flag.isEnabled ? "ENABLED" : "DISABLED"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

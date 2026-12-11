"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Activity } from "lucide-react";

type LogRow = {
  id: string;
  level: "INFO" | "WARN" | "ERROR" | "CRITICAL";
  source: string;
  message: string;
  resolved: boolean;
  createdAt: string;
};

type Insights = {
  total: number;
  unresolvedErrors: number;
  criticalCount: number;
  topSource: string;
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [insights, setInsights] = useState<Insights>({
    total: 0,
    unresolvedErrors: 0,
    criticalCount: 0,
    topSource: "none",
  });
  const [filter, setFilter] = useState<"ALL" | LogRow["level"]>("ALL");

  async function loadLogs() {
    try {
      const res = await fetch("/api/logs");
      if (!res.ok) return;
      const data = await res.json();
      setLogs(data.logs || []);
      if (data.insights) setInsights(data.insights);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  async function markResolved(id: string) {
    await fetch("/api/logs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadLogs();
  }

  const visible =
    filter === "ALL" ? logs : logs.filter((l) => l.level === filter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          System Logs & Insights
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Monitor errors, webhook failures, and operational events.
        </p>
      </div>

      {/* Insights KPIs */}
      <div className="grid gap-px bg-zinc-800/70 sm:grid-cols-4 border border-zinc-800/70 rounded-lg overflow-hidden">
        {[
          { label: "Total Events", value: insights.total },
          { label: "Unresolved Errors", value: insights.unresolvedErrors },
          { label: "Critical", value: insights.criticalCount },
          { label: "Top Source", value: insights.topSource },
        ].map((k) => (
          <div key={k.label} className="bg-zinc-950 p-4">
            <p className="text-xs text-zinc-400">{k.label}</p>
            <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5">
        {(["ALL", "ERROR", "CRITICAL", "WARN", "INFO"] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === lvl
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Logs Table */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center gap-2 text-xs font-medium text-zinc-400">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          Event Stream
        </div>
        {visible.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-zinc-500">
            No system logs recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-zinc-900">
            {visible.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between px-5 py-3.5 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                        log.level === "CRITICAL" || log.level === "ERROR"
                          ? "bg-red-500/10 text-red-400"
                          : log.level === "WARN"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {log.level}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      [{log.source}]
                    </span>
                    <span className="text-zinc-200">{log.message}</span>
                  </div>
                </div>
                <div>
                  {log.resolved ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => markResolved(log.id)}
                      className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-900"
                    >
                      <AlertTriangle className="h-3 w-3 text-amber-400" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

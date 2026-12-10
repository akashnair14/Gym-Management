"use client";

import { useState } from "react";
import Link from "next/link";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Dumbbell,
} from "lucide-react";
import { evaluateCheckIn, type CheckInResult } from "@/lib/checkin";
import type { MemberItem } from "@/lib/members";
import { formatLocalTime, resolveLocaleFromTimezone } from "@/lib/locale";

const KIOSK_MEMBERS: MemberItem[] = [
  {
    id: "1",
    name: "Maya Lin",
    email: "maya@ironpulse.com",
    phone: "+91 98765 43210",
    planName: "Pro Monthly",
    status: "ACTIVE",
    qrToken: "GYM-8492A1",
    expiresAt: "2026-12-28",
  },
  {
    id: "2",
    name: "Jordan Vance",
    email: "jordan@ironpulse.com",
    phone: "+91 98111 22334",
    planName: "Annual All-Access",
    status: "ACTIVE",
    qrToken: "GYM-3910B4",
    expiresAt: "2027-06-01",
  },
  {
    id: "3",
    name: "Samir Patel",
    email: "samir@ironpulse.com",
    phone: "+91 91234 56789",
    planName: "Starter Monthly",
    status: "PAST_DUE",
    qrToken: "GYM-5521C9",
    expiresAt: "2026-12-05",
  },
  {
    id: "4",
    name: "Elena Rostova",
    email: "elena@ironpulse.com",
    phone: "+91 99887 76655",
    planName: "Pro Monthly",
    status: "FROZEN",
    qrToken: "GYM-7743D2",
    expiresAt: "2027-01-15",
  },
];

type LogEntry = {
  id: string;
  name: string;
  token: string;
  status: "GRANTED" | "DENIED";
  reason?: string;
  time: string;
};

export default function KioskPage() {
  const localeConfig = resolveLocaleFromTimezone("Asia/Kolkata");
  const [input, setInput] = useState("");
  const [lastResult, setLastResult] = useState<CheckInResult | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  function processToken(token: string) {
    const res = evaluateCheckIn(KIOSK_MEMBERS, token);
    setLastResult(res);
    setLogs((prev) => [
      {
        id: String(Date.now()),
        name: res.member?.name || "Unknown",
        token: token.trim().toUpperCase(),
        status: res.status,
        reason: res.reason,
        time: formatLocalTime(new Date(), localeConfig),
      },
      ...prev.slice(0, 9),
    ]);
    setInput("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    processToken(input);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-6">
        <div className="flex items-center gap-2.5 font-semibold text-white">
          <Dumbbell className="h-5 w-5 text-emerald-400" />
          <span>GymFlow Kiosk</span>
          <span className="ml-2 rounded bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-xs font-normal text-zinc-400">
            Main Studio · {localeConfig.timeZone}
          </span>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-12 space-y-8">
        {/* Scanner Input */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div className="flex items-center gap-2 text-emerald-400 mb-2">
            <QrCode className="h-5 w-5" />
            <span className="text-xs font-medium uppercase tracking-wider">
              Front-Desk Check-In
            </span>
          </div>
          <h1 className="text-xl font-semibold text-white mb-4">
            Scan QR code or enter member token
          </h1>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. GYM-8492A1 or maya@ironpulse.com"
              className="flex-1 rounded-md border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
            >
              Check In
            </button>
          </form>

          {/* Quick-test tokens */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span>Quick test:</span>
            {[
              { token: "GYM-8492A1", label: "Active (Maya)" },
              { token: "GYM-5521C9", label: "Past Due (Samir)" },
              { token: "GYM-7743D2", label: "Frozen (Elena)" },
            ].map((q) => (
              <button
                key={q.token}
                type="button"
                onClick={() => processToken(q.token)}
                className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Result Banner */}
        {lastResult && (
          <div
            className={`rounded-xl border p-6 flex items-start gap-4 ${
              lastResult.status === "GRANTED"
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-red-500/40 bg-red-500/10"
            }`}
          >
            {lastResult.status === "GRANTED" ? (
              <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-7 w-7 text-red-400 shrink-0 mt-0.5" />
            )}
            <div>
              <p
                className={`text-sm font-semibold uppercase tracking-wider ${
                  lastResult.status === "GRANTED"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                Access {lastResult.status}
              </p>
              {lastResult.member && (
                <p className="text-lg font-semibold text-white mt-1">
                  {lastResult.member.name} ·{" "}
                  <span className="text-sm font-normal text-zinc-300">
                    {lastResult.member.planName}
                  </span>
                </p>
              )}
              {lastResult.reason && (
                <p className="text-sm text-zinc-300 mt-1">{lastResult.reason}</p>
              )}
            </div>
          </div>
        )}

        {/* Shift Log */}
        <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-800/80 text-xs font-medium text-zinc-400 uppercase tracking-wider">
            Shift Check-In Log
          </div>
          {logs.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-zinc-500">
              No check-ins recorded yet this shift.
            </p>
          ) : (
            <div className="divide-y divide-zinc-900">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between px-5 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-zinc-200">{log.name}</p>
                    <p className="text-xs font-mono text-zinc-500">
                      {log.token}
                      {log.reason ? ` · ${log.reason}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500 tabular-nums">
                      {log.time}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        log.status === "GRANTED"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

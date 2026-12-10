"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  QrCode,
  Calendar,
  Receipt,
  Download,
  CheckCircle2,
} from "lucide-react";
import { bookClassSpot, cancelClassSpot, type GymClass } from "@/lib/classes";
import { formatMoney, resolveLocaleFromTimezone } from "@/lib/locale";

const MEMBER_CLASSES: GymClass[] = [
  {
    id: "c1",
    title: "Morning HIIT",
    trainer: "Coach Vikram",
    timeLabel: "07:00 AM IST",
    capacity: 15,
    bookedCount: 12,
    waitlistCount: 0,
  },
  {
    id: "c2",
    title: "Strength & Conditioning",
    trainer: "Coach Ananya",
    timeLabel: "06:00 PM IST",
    capacity: 12,
    bookedCount: 12,
    waitlistCount: 2,
  },
];

const MEMBER_INVOICES = [
  { id: "INV-1042", plan: "Pro Monthly", amountCents: 249900, date: "10 Dec 2026" },
  { id: "INV-0988", plan: "Pro Monthly", amountCents: 249900, date: "10 Nov 2026" },
];

export default function MemberPortalPage() {
  const localeConfig = resolveLocaleFromTimezone("Asia/Kolkata");
  const [classes, setClasses] = useState<GymClass[]>(MEMBER_CLASSES);
  const [bookedIds, setBookedIds] = useState<Set<string>>(new Set());

  function toggleBooking(id: string) {
    const isBooked = bookedIds.has(id);
    setClasses((prev) =>
      prev.map((c) =>
        c.id === id
          ? isBooked
            ? cancelClassSpot(c)
            : bookClassSpot(c).updated
          : c
      )
    );
    setBookedIds((prev) => {
      const next = new Set(prev);
      if (isBooked) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function downloadReceipt(inv: (typeof MEMBER_INVOICES)[number]) {
    const content = `GymFlow Receipt\nInvoice: ${inv.id}\nPlan: ${inv.plan}\nAmount: ${formatMoney(inv.amountCents, localeConfig)}\nDate: ${inv.date}\nStatus: PAID`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-16">
      <header className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-5">
        <div className="flex items-center gap-2 font-semibold text-white">
          <Dumbbell className="h-5 w-5 text-emerald-400" />
          <span>GymFlow</span>
        </div>
        <Link
          href="/dashboard"
          className="text-xs text-zinc-400 hover:text-white transition-colors"
        >
          Owner View
        </Link>
      </header>

      <main className="mx-auto max-w-md px-5 pt-6 space-y-6">
        {/* QR Pass Card */}
        <div className="rounded-xl border border-emerald-500/30 bg-zinc-900/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-zinc-400">Member Pass</p>
              <h1 className="text-lg font-semibold text-white">Maya Lin</h1>
            </div>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> ACTIVE
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-4">
            <div className="flex items-center gap-3">
              <QrCode className="h-10 w-10 text-emerald-400 shrink-0" />
              <div>
                <p className="font-mono text-base font-semibold text-white">
                  GYM-8492A1
                </p>
                <p className="text-xs text-zinc-500">
                  Pro Monthly · Expires 2026-12-28
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Book Classes */}
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-zinc-200 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-400" />
            Upcoming Classes
          </h2>
          <div className="space-y-2.5">
            {classes.map((c) => {
              const isBooked = bookedIds.has(c.id);
              const isFull = c.bookedCount >= c.capacity;
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{c.title}</p>
                    <p className="text-xs text-zinc-400">
                      {c.timeLabel} · {c.trainer}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleBooking(c.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      isBooked
                        ? "border border-zinc-700 text-zinc-300 hover:bg-zinc-900"
                        : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    }`}
                  >
                    {isBooked ? "Cancel" : isFull ? "Waitlist" : "Book"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Invoices */}
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-zinc-200 flex items-center gap-2">
            <Receipt className="h-4 w-4 text-emerald-400" />
            Invoices
          </h2>
          <div className="divide-y divide-zinc-900 rounded-lg border border-zinc-800/80 bg-zinc-950">
            {MEMBER_INVOICES.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-zinc-200">{inv.plan}</p>
                  <p className="text-xs text-zinc-500">
                    {inv.id} · {inv.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-white tabular-nums">
                    {formatMoney(inv.amountCents, localeConfig)}
                  </span>
                  <button
                    onClick={() => downloadReceipt(inv)}
                    aria-label={`Download ${inv.id}`}
                    className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

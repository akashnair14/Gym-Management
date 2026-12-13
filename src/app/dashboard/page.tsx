import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Overview of gym members, check-ins, revenue, and upcoming classes.",
};
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  memberships,
  plans,
  checkIns,
  organizationMembers,
  users,
} from "@/db/schema";
import { getTenantContext } from "@/lib/tenant";
import {
  computeDashboardMetrics,
  type MembershipRecord,
} from "@/lib/dashboard-metrics";
import { resolveLocaleFromTimezone, formatMoney } from "@/lib/locale";
import { ArrowUpRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";

async function DashboardData() {
  const ctx = await getTenantContext();

  const timezone = ctx?.timezone || "Asia/Kolkata";
  const branchName = ctx?.branchName || "Main Studio";
  const localeConfig = resolveLocaleFromTimezone(timezone);

  let records: MembershipRecord[] = [];
  let recentCheckIns: {
    id: string;
    name: string;
    plan: string;
    status: "GRANTED" | "DENIED";
  }[] = [];

  if (ctx?.organizationId) {
    try {
      const dbMemberships = await db
        .select({
          status: memberships.status,
          priceCents: plans.priceCents,
          interval: plans.interval,
          currentPeriodEnd: memberships.currentPeriodEnd,
        })
        .from(memberships)
        .innerJoin(plans, eq(memberships.planId, plans.id))
        .innerJoin(
          organizationMembers,
          eq(memberships.memberId, organizationMembers.id)
        )
        .where(eq(organizationMembers.organizationId, ctx.organizationId));

      records = dbMemberships.map((m) => ({
        status: m.status,
        priceCents: m.priceCents,
        interval: (m.interval as MembershipRecord["interval"]) || "month",
        currentPeriodEnd: m.currentPeriodEnd,
      }));

      const dbCheckIns = await db
        .select({
          id: checkIns.id,
          name: users.name,
          status: checkIns.status,
        })
        .from(checkIns)
        .innerJoin(
          organizationMembers,
          eq(checkIns.memberId, organizationMembers.id)
        )
        .innerJoin(users, eq(organizationMembers.userId, users.id))
        .where(eq(organizationMembers.organizationId, ctx.organizationId))
        .orderBy(desc(checkIns.checkedInAt))
        .limit(5);

      recentCheckIns = dbCheckIns.map((c) => ({
        id: c.id,
        name: c.name,
        plan: "Member",
        status: c.status,
      }));
    } catch (err) {
      console.error("Dashboard query error:", err);
    }
  }

  const metrics = computeDashboardMetrics(records, new Date());

  const kpis = [
    {
      label: "Monthly Recurring Revenue",
      value: formatMoney(metrics.mrrCents, localeConfig),
      note: `${localeConfig.currency} · Normalized from active plans`,
    },
    {
      label: "Active Members",
      value: metrics.activeCount.toString(),
      note: `${metrics.frozenCount} frozen`,
    },
    {
      label: "Expiring in 7 Days",
      value: metrics.expiringSoonCount.toString(),
      note: "Renewal reminders queued",
    },
    {
      label: "Past Due",
      value: metrics.pastDueCount.toString(),
      note: "Requires payment follow-up",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          Overview
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Real-time snapshot for {branchName} ({localeConfig.timeZone} ·{" "}
          {localeConfig.currency}).
        </p>
      </div>

      <div className="grid gap-px bg-zinc-800/70 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-800/70 rounded-lg overflow-hidden">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-zinc-950 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">
                {kpi.label}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-zinc-500">{kpi.note}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/80">
          <h3 className="text-sm font-medium text-white">Recent Check-Ins</h3>
          <span className="text-xs text-zinc-500 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Live feed
          </span>
        </div>
        {recentCheckIns.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-zinc-500">
            No check-ins recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-zinc-900">
            {recentCheckIns.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-3.5 text-sm"
              >
                <div>
                  <p className="font-medium text-zinc-200">{c.name}</p>
                  <p className="text-xs text-zinc-500">{c.plan}</p>
                </div>
                {c.status === "GRANTED" ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> Granted
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3 w-3" /> Denied
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-zinc-500 py-8">Loading dashboard...</div>
      }
    >
      <DashboardData />
    </Suspense>
  );
}

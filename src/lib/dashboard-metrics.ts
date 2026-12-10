export type MembershipRecord = {
  status: "ACTIVE" | "FROZEN" | "EXPIRED" | "PAST_DUE" | "CANCELLED";
  priceCents: number;
  interval: "month" | "year" | "one_time";
  currentPeriodEnd: Date;
};

export type DashboardMetrics = {
  mrrCents: number;
  activeCount: number;
  frozenCount: number;
  pastDueCount: number;
  expiringSoonCount: number;
};

/**
 * Computes normalized Monthly Recurring Revenue (MRR) and membership status counts.
 * Yearly plans are divided by 12; one-time packages are excluded from MRR.
 */
export function computeDashboardMetrics(
  records: MembershipRecord[],
  now: Date = new Date()
): DashboardMetrics {
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  let mrrCents = 0;
  let activeCount = 0;
  let frozenCount = 0;
  let pastDueCount = 0;
  let expiringSoonCount = 0;

  for (const r of records) {
    if (r.status === "ACTIVE") {
      activeCount++;
      if (r.interval === "month") {
        mrrCents += r.priceCents;
      } else if (r.interval === "year") {
        mrrCents += Math.round(r.priceCents / 12);
      }
      if (r.currentPeriodEnd >= now && r.currentPeriodEnd <= sevenDaysFromNow) {
        expiringSoonCount++;
      }
    } else if (r.status === "FROZEN") {
      frozenCount++;
    } else if (r.status === "PAST_DUE") {
      pastDueCount++;
    }
  }

  return {
    mrrCents,
    activeCount,
    frozenCount,
    pastDueCount,
    expiringSoonCount,
  };
}

export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

import { describe, it, expect } from "vitest";
import { computeDashboardMetrics, formatCurrency } from "../dashboard-metrics";

describe("computeDashboardMetrics", () => {
  const now = new Date("2026-12-10T12:00:00Z");

  it("calculates MRR from monthly and yearly active memberships, excluding one-time", () => {
    const result = computeDashboardMetrics(
      [
        {
          status: "ACTIVE",
          priceCents: 5000,
          interval: "month",
          currentPeriodEnd: new Date("2027-01-10T12:00:00Z"),
        },
        {
          status: "ACTIVE",
          priceCents: 120000,
          interval: "year",
          currentPeriodEnd: new Date("2027-12-10T12:00:00Z"),
        },
        {
          status: "ACTIVE",
          priceCents: 30000,
          interval: "one_time",
          currentPeriodEnd: new Date("2027-01-01T12:00:00Z"),
        },
      ],
      now
    );

    expect(result.mrrCents).toBe(15000); // 5000 + 120000/12
    expect(result.activeCount).toBe(3);
  });

  it("counts frozen, past-due, and expiring-soon memberships accurately", () => {
    const result = computeDashboardMetrics(
      [
        {
          status: "ACTIVE",
          priceCents: 4900,
          interval: "month",
          currentPeriodEnd: new Date("2026-12-13T12:00:00Z"), // within 7 days
        },
        {
          status: "FROZEN",
          priceCents: 4900,
          interval: "month",
          currentPeriodEnd: new Date("2027-01-10T12:00:00Z"),
        },
        {
          status: "PAST_DUE",
          priceCents: 4900,
          interval: "month",
          currentPeriodEnd: new Date("2026-12-01T12:00:00Z"),
        },
        {
          status: "EXPIRED",
          priceCents: 4900,
          interval: "month",
          currentPeriodEnd: new Date("2026-11-01T12:00:00Z"),
        },
      ],
      now
    );

    expect(result.activeCount).toBe(1);
    expect(result.frozenCount).toBe(1);
    expect(result.pastDueCount).toBe(1);
    expect(result.expiringSoonCount).toBe(1);
  });

  it("formats currency cleanly", () => {
    expect(formatCurrency(15000)).toBe("$150");
    expect(formatCurrency(0)).toBe("$0");
  });
});

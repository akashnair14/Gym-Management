export type PlanInterval = "month" | "year" | "one_time";

export type PlanItem = {
  id: string;
  name: string;
  priceCents: number;
  interval: PlanInterval;
  activeMembers: number;
};

export type InvoiceItem = {
  id: string;
  memberName: string;
  planName: string;
  amountCents: number;
  method: "STRIPE" | "CASH" | "POS_CARD";
  status: "PAID" | "OPEN";
  paidAt: string;
};

export function toMinorUnits(amountMajor: number, currency: string): number {
  const zeroDecimal = new Set(["JPY", "KRW", "VND"]);
  if (zeroDecimal.has(currency.toUpperCase())) {
    return Math.round(amountMajor);
  }
  return Math.round(amountMajor * 100);
}

export function createPlan({
  name,
  priceMajor,
  interval,
  currency,
}: {
  name: string;
  priceMajor: number;
  interval: PlanInterval;
  currency: string;
}): PlanItem {
  return {
    id: `plan-${Date.now()}`,
    name: name.trim(),
    priceCents: toMinorUnits(priceMajor, currency),
    interval,
    activeMembers: 0,
  };
}

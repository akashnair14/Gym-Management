import { describe, it, expect } from "vitest";
import { toMinorUnits, createPlan } from "../billing";

describe("billing helpers", () => {
  it("converts major currency units to minor units", () => {
    expect(toMinorUnits(99, "INR")).toBe(9900);
    expect(toMinorUnits(49.5, "USD")).toBe(4950);
    expect(toMinorUnits(5000, "JPY")).toBe(5000);
  });

  it("creates a normalized plan item", () => {
    const plan = createPlan({
      name: "  PT 10-Pack  ",
      priceMajor: 1500,
      interval: "one_time",
      currency: "INR",
    });
    expect(plan.name).toBe("PT 10-Pack");
    expect(plan.priceCents).toBe(150000);
    expect(plan.interval).toBe("one_time");
    expect(plan.activeMembers).toBe(0);
  });
});

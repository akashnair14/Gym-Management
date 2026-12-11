import { describe, it, expect } from "vitest";
import { summarizeLogs, type LogEntry } from "../log-insights";

const sampleLogs: LogEntry[] = [
  {
    id: "1",
    level: "ERROR",
    source: "auth",
    message: "Failed login attempt",
    resolved: false,
    createdAt: new Date(),
  },
  {
    id: "2",
    level: "CRITICAL",
    source: "stripe",
    message: "Webhook signature mismatch",
    resolved: false,
    createdAt: new Date(),
  },
  {
    id: "3",
    level: "ERROR",
    source: "auth",
    message: "Expired token",
    resolved: true,
    createdAt: new Date(),
  },
  {
    id: "4",
    level: "INFO",
    source: "kiosk",
    message: "Member checked in",
    resolved: true,
    createdAt: new Date(),
  },
];

describe("system log insights", () => {
  it("computes unresolved errors, critical count, and top source", () => {
    const summary = summarizeLogs(sampleLogs);
    expect(summary.total).toBe(4);
    expect(summary.unresolvedErrors).toBe(2);
    expect(summary.criticalCount).toBe(1);
    expect(summary.topSource).toBe("auth");
  });
});

export type LogLevel = "INFO" | "WARN" | "ERROR" | "CRITICAL";

export type LogEntry = {
  id: string;
  level: LogLevel;
  source: string;
  message: string;
  resolved: boolean;
  createdAt: Date;
};

export function summarizeLogs(logs: LogEntry[]) {
  let unresolvedErrors = 0;
  let criticalCount = 0;
  const bySource: Record<string, number> = {};

  for (const log of logs) {
    if (!log.resolved && (log.level === "ERROR" || log.level === "CRITICAL")) {
      unresolvedErrors++;
    }
    if (log.level === "CRITICAL") {
      criticalCount++;
    }
    bySource[log.source] = (bySource[log.source] || 0) + 1;
  }

  const topSource =
    Object.entries(bySource).sort((a, b) => b[1] - a[1])[0]?.[0] || "none";

  return {
    total: logs.length,
    unresolvedErrors,
    criticalCount,
    topSource,
  };
}

import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { systemLogs } from "@/db/schema";
import { getTenantContext, hasRole } from "@/lib/tenant";
import { summarizeLogs } from "@/lib/logger";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx || !hasRole(ctx.role, ["OWNER", "MANAGER", "SUPER_ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await db
    .select()
    .from(systemLogs)
    .orderBy(desc(systemLogs.createdAt))
    .limit(100);

  return NextResponse.json({
    logs,
    insights: summarizeLogs(logs),
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !hasRole(ctx.role, ["OWNER", "MANAGER", "SUPER_ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Log ID required" }, { status: 400 });
  }

  const [updated] = await db
    .update(systemLogs)
    .set({ resolved: true })
    .where(eq(systemLogs.id, id))
    .returning();

  return NextResponse.json({ log: updated });
}

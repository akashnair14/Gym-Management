import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { branches, organizationMembers, users } from "@/db/schema";
import { getTenantContext, hasRole } from "@/lib/tenant";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const staff = await db
    .select({
      id: organizationMembers.id,
      name: users.name,
      email: users.email,
      role: organizationMembers.role,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(organizationMembers.organizationId, ctx.organizationId));

  return NextResponse.json({
    branchName: ctx.branchName || "Main Studio",
    timezone: ctx.timezone || "UTC",
    saasPlan: ctx.saasPlan,
    staff,
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !ctx.branchId || !hasRole(ctx.role, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { branchName, timezone } = await req.json();

  const [updated] = await db
    .update(branches)
    .set({
      name: String(branchName).trim(),
      timezone: String(timezone).trim(),
    })
    .where(eq(branches.id, ctx.branchId))
    .returning();

  return NextResponse.json({ branch: updated });
}

import { NextRequest, NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { classes } from "@/db/schema";
import { getTenantContext, hasRole } from "@/lib/tenant";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx || !ctx.branchId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(classes)
    .where(eq(classes.branchId, ctx.branchId))
    .orderBy(asc(classes.startsAt));

  return NextResponse.json({ classes: rows });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !ctx.branchId || !hasRole(ctx.role, ["OWNER", "MANAGER", "TRAINER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { title, description, capacity, startsAt, endsAt } = await req.json();

  const [created] = await db
    .insert(classes)
    .values({
      branchId: ctx.branchId,
      title: String(title).trim(),
      description: description || null,
      capacity: Math.max(1, Number(capacity || 15)),
      startsAt: new Date(startsAt || Date.now()),
      endsAt: new Date(endsAt || Date.now() + 60 * 60 * 1000),
    })
    .returning();

  return NextResponse.json({ class: created }, { status: 201 });
}

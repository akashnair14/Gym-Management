import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { getTenantContext, hasRole } from "@/lib/tenant";
import { toMinorUnits } from "@/lib/billing";
import { resolveLocaleFromTimezone } from "@/lib/locale";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(plans)
    .where(eq(plans.organizationId, ctx.organizationId));

  return NextResponse.json({
    timezone: ctx.timezone || "UTC",
    plans: rows,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !hasRole(ctx.role, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, priceMajor, interval } = await req.json();
  const locale = resolveLocaleFromTimezone(ctx.timezone || "UTC");

  const [created] = await db
    .insert(plans)
    .values({
      organizationId: ctx.organizationId,
      name: String(name).trim(),
      priceCents: toMinorUnits(Number(priceMajor), locale.currency),
      currency: locale.currency.toLowerCase(),
      interval: interval || "month",
    })
    .returning();

  return NextResponse.json({ plan: created }, { status: 201 });
}

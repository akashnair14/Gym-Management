import { NextRequest, NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  users,
  organizationMembers,
  memberships,
  plans,
} from "@/db/schema";
import { getTenantContext, hasRole } from "@/lib/tenant";
import { generateQrToken } from "@/lib/members";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({
      id: organizationMembers.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      qrToken: organizationMembers.qrToken,
      status: memberships.status,
      expiresAt: memberships.currentPeriodEnd,
      planName: plans.name,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .leftJoin(memberships, eq(memberships.memberId, organizationMembers.id))
    .leftJoin(plans, eq(memberships.planId, plans.id))
    .where(eq(organizationMembers.organizationId, ctx.organizationId))
    .orderBy(desc(organizationMembers.createdAt));

  return NextResponse.json({
    members: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone || "",
      planName: r.planName || "No Plan",
      status: r.status || "ACTIVE",
      qrToken: r.qrToken || "",
      expiresAt: r.expiresAt ? r.expiresAt.toISOString().slice(0, 10) : "—",
    })),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !hasRole(ctx.role, ["OWNER", "MANAGER", "FRONT_DESK"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, phone, planId } = await req.json();
  if (!name || !email) {
    return NextResponse.json(
      { error: "Name and email are required" },
      { status: 400 }
    );
  }

  const [newUser] = await db
    .insert(users)
    .values({ name, email, phone: phone || null })
    .onConflictDoUpdate({
      target: users.email,
      set: { name, phone: phone || null },
    })
    .returning();

  const qrToken = generateQrToken("GYM");

  const [orgMember] = await db
    .insert(organizationMembers)
    .values({
      organizationId: ctx.organizationId,
      branchId: ctx.branchId,
      userId: newUser.id,
      role: "MEMBER",
      qrToken,
    })
    .returning();

  if (planId && ctx.branchId) {
    const now = new Date();
    const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await db.insert(memberships).values({
      memberId: orgMember.id,
      planId,
      status: "ACTIVE",
      currentPeriodStart: now,
      currentPeriodEnd: end,
    });
  }

  return NextResponse.json({ member: orgMember }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { eq, desc, or } from "drizzle-orm";
import { db } from "@/db";
import {
  organizationMembers,
  users,
  memberships,
  plans,
  checkIns,
} from "@/db/schema";
import { getTenantContext } from "@/lib/tenant";

export async function GET() {
  const ctx = await getTenantContext();
  if (!ctx || !ctx.branchId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const logs = await db
    .select({
      id: checkIns.id,
      name: users.name,
      token: organizationMembers.qrToken,
      status: checkIns.status,
      reason: checkIns.denialReason,
      checkedInAt: checkIns.checkedInAt,
    })
    .from(checkIns)
    .innerJoin(organizationMembers, eq(checkIns.memberId, organizationMembers.id))
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(checkIns.branchId, ctx.branchId))
    .orderBy(desc(checkIns.checkedInAt))
    .limit(15);

  return NextResponse.json({
    timezone: ctx.timezone || "UTC",
    branchName: ctx.branchName || "Main Studio",
    logs,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getTenantContext();
  if (!ctx || !ctx.branchId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tokenOrEmail } = await req.json();
  const q = String(tokenOrEmail || "").trim();
  if (!q) {
    return NextResponse.json(
      { status: "DENIED", reason: "Enter a QR token or email" },
      { status: 400 }
    );
  }

  const found = await db
    .select({
      memberId: organizationMembers.id,
      name: users.name,
      qrToken: organizationMembers.qrToken,
      membershipStatus: memberships.status,
      planName: plans.name,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .leftJoin(memberships, eq(memberships.memberId, organizationMembers.id))
    .leftJoin(plans, eq(memberships.planId, plans.id))
    .where(or(eq(organizationMembers.qrToken, q.toUpperCase()), eq(users.email, q.toLowerCase())))
    .limit(1);

  if (!found[0]) {
    return NextResponse.json({ status: "DENIED", reason: "Member not found" });
  }

  const m = found[0];
  const isGranted = m.membershipStatus === "ACTIVE";
  const reason = isGranted
    ? null
    : m.membershipStatus === "FROZEN"
      ? "Membership is currently frozen"
      : m.membershipStatus === "PAST_DUE"
        ? "Payment past due — please settle at front desk"
        : "Membership has expired";

  await db.insert(checkIns).values({
    branchId: ctx.branchId,
    memberId: m.memberId,
    status: isGranted ? "GRANTED" : "DENIED",
    denialReason: reason,
  });

  return NextResponse.json({
    status: isGranted ? "GRANTED" : "DENIED",
    member: { name: m.name, planName: m.planName || "No Plan" },
    reason,
  });
}

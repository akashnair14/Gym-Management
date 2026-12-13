import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { memberships, organizationMembers, plans, users } from "@/db/schema";
import { sendRenewalReminder } from "@/lib/notifications";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const channel =
    body.channel === "EMAIL" || body.channel === "WHATSAPP"
      ? body.channel
      : "BOTH";

  let memberData: {
    name: string;
    email: string;
    phone: string;
    planName: string;
    expiresAt: Date;
  } | null = null;

  if (UUID_REGEX.test(id)) {
    try {
      const [row] = await db
        .select({
          name: users.name,
          email: users.email,
          phone: users.phone,
          planName: plans.name,
          expiresAt: memberships.currentPeriodEnd,
        })
        .from(organizationMembers)
        .innerJoin(users, eq(organizationMembers.userId, users.id))
        .innerJoin(
          memberships,
          eq(memberships.memberId, organizationMembers.id)
        )
        .innerJoin(plans, eq(memberships.planId, plans.id))
        .where(eq(organizationMembers.id, id))
        .limit(1);

      if (row) {
        memberData = {
          name: row.name,
          email: row.email,
          phone: row.phone || "",
          planName: row.planName,
          expiresAt: row.expiresAt,
        };
      }
    } catch {
      // Fall back to payload if DB is unavailable in local/demo mode
    }
  }

  if (!memberData && body.email && body.name) {
    memberData = {
      name: String(body.name),
      email: String(body.email),
      phone: String(body.phone || ""),
      planName: String(body.planName || "Membership"),
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : new Date(),
    };
  }

  if (!memberData) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  const result = await sendRenewalReminder(memberData, channel);

  return NextResponse.json({
    ok: true,
    memberId: id,
    result,
  });
}

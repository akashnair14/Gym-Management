import { serve } from "inngest/next";
import { and, eq, gte, lte } from "drizzle-orm";
import { inngest } from "@/inngest/client";
import { db } from "@/db";
import {
  memberships,
  organizationMembers,
  plans,
  systemLogs,
  users,
} from "@/db/schema";
import {
  findMembersDueForRenewal,
  type RenewalCandidate,
} from "@/lib/reminders";
import { sendRenewalReminder } from "@/lib/notifications";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const dailyRenewalAlerts = inngest.createFunction(
  { id: "daily-renewal-alerts", triggers: [{ cron: "0 9 * * *" }] },
  async () => {
    const now = new Date();
    const sevenDaysAhead = new Date(now.getTime() + 7 * MS_PER_DAY);

    const rows = await db
      .select({
        id: organizationMembers.id,
        organizationId: organizationMembers.organizationId,
        name: users.name,
        email: users.email,
        phone: users.phone,
        planName: plans.name,
        expiresAt: memberships.currentPeriodEnd,
        status: memberships.status,
      })
      .from(memberships)
      .innerJoin(
        organizationMembers,
        eq(memberships.memberId, organizationMembers.id)
      )
      .innerJoin(plans, eq(memberships.planId, plans.id))
      .innerJoin(users, eq(organizationMembers.userId, users.id))
      .where(
        and(
          eq(memberships.status, "ACTIVE"),
          gte(memberships.currentPeriodEnd, now),
          lte(memberships.currentPeriodEnd, sevenDaysAhead)
        )
      );

    const candidates: RenewalCandidate[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone || "",
      planName: r.planName,
      expiresAt: r.expiresAt,
      status: r.status as RenewalCandidate["status"],
    }));

    const due = findMembersDueForRenewal(candidates, now, 7);
    let remindersSent = 0;
    let trainerAlertsLogged = 0;

    for (const member of due) {
      const daysLeft = Math.ceil(
        (member.expiresAt.getTime() - now.getTime()) / MS_PER_DAY
      );

      // Day 7 or Day 3 reminder cadence
      if (daysLeft === 7 || daysLeft === 3 || daysLeft <= 1) {
        await sendRenewalReminder(member, "BOTH");
        remindersSent += 1;
      }

      // Day 0 / expiring within 24h: log a trainer/front-desk alert
      if (daysLeft <= 1) {
        const orgRow = rows.find((r) => r.id === member.id);
        if (orgRow) {
          await db.insert(systemLogs).values({
            organizationId: orgRow.organizationId,
            level: "WARN",
            source: "renewal-cron",
            message: `Trainer/Front-desk alert: ${member.name}'s ${member.planName} expires today (${member.expiresAt.toISOString().slice(0, 10)}).`,
            metadata: JSON.stringify({
              memberId: member.id,
              email: member.email,
              daysLeft,
            }),
          });
          trainerAlertsLogged += 1;
        }
      }
    }

    return {
      scanned: candidates.length,
      due: due.length,
      remindersSent,
      trainerAlertsLogged,
    };
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [dailyRenewalAlerts],
});

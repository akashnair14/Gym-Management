import { serve } from "inngest/next";
import { Resend } from "resend";
import { inngest } from "@/inngest/client";
import {
  findMembersDueForRenewal,
  buildRenewalMessage,
  type RenewalCandidate,
} from "@/lib/reminders";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");

const dailyRenewalAlerts = inngest.createFunction(
  { id: "daily-renewal-alerts", triggers: [{ cron: "0 9 * * *" }] },
  async () => {
    // In production, query active memberships from Drizzle where currentPeriodEnd <= now + 7d
    const candidates: RenewalCandidate[] = [];
    const due = findMembersDueForRenewal(candidates, new Date(), 7);

    for (const member of due) {
      const msg = buildRenewalMessage(member, "EMAIL");
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "GymFlow <onboarding@resend.dev>",
        to: member.email,
        subject: msg.subject || "Membership Renewal Reminder",
        text: msg.body,
      });
    }

    return { processed: due.length };
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [dailyRenewalAlerts],
});

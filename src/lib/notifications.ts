import { Resend } from "resend";
import { buildRenewalMessage, type RenewalCandidate } from "@/lib/reminders";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");
const DEFAULT_FROM =
  process.env.RESEND_FROM_EMAIL || "GymFlow <onboarding@resend.dev>";

export type NotificationResult = {
  email: { sent: boolean; error?: string };
  whatsapp: { sent: boolean; pendingIntegration: boolean; reason?: string };
};

export async function sendEmailNotification(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; error?: string }> {
  if (!process.env.RESEND_API_KEY) {
    console.info(`[Email Skipped - No RESEND_API_KEY] To: ${params.to} | Subject: ${params.subject}`);
    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    await resend.emails.send({
      from: DEFAULT_FROM,
      to: params.to,
      subject: params.subject,
      text: params.text,
    });
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error("Email send failed:", message);
    return { sent: false, error: message };
  }
}

/**
 * WhatsApp provider abstraction.
 * Plug in Meta WhatsApp Cloud API, Interakt, or Twilio here later
 * by setting WHATSAPP_API_TOKEN and implementing the fetch call.
 */
export async function sendWhatsAppNotification(params: {
  to: string;
  body: string;
}): Promise<{ sent: boolean; pendingIntegration: boolean; reason?: string }> {
  if (!process.env.WHATSAPP_API_TOKEN) {
    console.info(`[WhatsApp Pending API] To: ${params.to} | Body: ${params.body}`);
    return {
      sent: false,
      pendingIntegration: true,
      reason: "WHATSAPP_API_TOKEN not configured",
    };
  }

  // Future Meta Cloud API / BSP integration goes here
  return {
    sent: false,
    pendingIntegration: true,
    reason: "WhatsApp provider not yet implemented",
  };
}

export async function sendRenewalReminder(
  member: Pick<RenewalCandidate, "name" | "email" | "phone" | "planName" | "expiresAt">,
  channel: "EMAIL" | "WHATSAPP" | "BOTH" = "BOTH"
): Promise<NotificationResult> {
  const result: NotificationResult = {
    email: { sent: false },
    whatsapp: { sent: false, pendingIntegration: true },
  };

  if (channel === "EMAIL" || channel === "BOTH") {
    const emailMsg = buildRenewalMessage(member, "EMAIL");
    result.email = await sendEmailNotification({
      to: member.email,
      subject: emailMsg.subject || "Membership Renewal Reminder",
      text: emailMsg.body,
    });
  }

  if (channel === "WHATSAPP" || channel === "BOTH") {
    const waMsg = buildRenewalMessage(member, "WHATSAPP");
    result.whatsapp = await sendWhatsAppNotification({
      to: member.phone,
      body: waMsg.body,
    });
  }

  return result;
}

export async function sendPaymentReceipt(params: {
  to: string;
  memberName: string;
  planName: string;
  amountFormatted: string;
  paidAt: Date;
}): Promise<{ sent: boolean; error?: string }> {
  const dateStr = params.paidAt.toISOString().slice(0, 10);
  return sendEmailNotification({
    to: params.to,
    subject: `Payment Receipt — ${params.planName} (${params.amountFormatted})`,
    text: `Hi ${params.memberName},\n\nThank you for your payment of ${params.amountFormatted} for ${params.planName} on ${dateStr}.\nYour membership is active and your QR pass remains enabled.\n\n— GymFlow`,
  });
}

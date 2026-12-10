export type RenewalCandidate = {
  id: string;
  name: string;
  email: string;
  phone: string;
  planName: string;
  expiresAt: Date;
  status: "ACTIVE" | "FROZEN" | "PAST_DUE" | "EXPIRED";
};

export function findMembersDueForRenewal(
  members: RenewalCandidate[],
  now: Date = new Date(),
  daysAhead = 7
): RenewalCandidate[] {
  const cutoff = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  return members.filter(
    (m) => m.status === "ACTIVE" && m.expiresAt >= now && m.expiresAt <= cutoff
  );
}

export function buildRenewalMessage(
  member: Pick<RenewalCandidate, "name" | "planName" | "expiresAt">,
  channel: "EMAIL" | "WHATSAPP"
): { subject?: string; body: string } {
  const dateStr = member.expiresAt.toISOString().slice(0, 10);
  if (channel === "WHATSAPP") {
    return {
      body: `Hi ${member.name}, your ${member.planName} membership expires on ${dateStr}. Renew in your GymFlow Member Portal to keep your QR pass active.`,
    };
  }
  return {
    subject: `Your ${member.planName} membership expires on ${dateStr}`,
    body: `Hi ${member.name},\n\nYour ${member.planName} membership is scheduled to expire on ${dateStr}. Open your GymFlow Member Portal to renew.\n\n— GymFlow`,
  };
}

import type { MemberItem } from "./members";

export type CheckInResult = {
  status: "GRANTED" | "DENIED";
  member?: MemberItem;
  reason?: string;
};

/**
 * Evaluates whether a member is allowed to check in based on their QR token or email.
 */
export function evaluateCheckIn(
  members: MemberItem[],
  tokenOrQuery: string
): CheckInResult {
  const q = tokenOrQuery.trim().toLowerCase();
  if (!q) {
    return { status: "DENIED", reason: "Enter a QR token or email" };
  }

  const member = members.find(
    (m) =>
      m.qrToken.toLowerCase() === q || m.email.toLowerCase() === q
  );

  if (!member) {
    return { status: "DENIED", reason: "Member not found" };
  }

  if (member.status === "ACTIVE") {
    return { status: "GRANTED", member };
  }

  const reasonMap: Record<Exclude<MemberItem["status"], "ACTIVE">, string> = {
    FROZEN: "Membership is currently frozen",
    PAST_DUE: "Payment past due — please settle at front desk",
    EXPIRED: "Membership has expired",
  };

  return {
    status: "DENIED",
    member,
    reason: reasonMap[member.status],
  };
}

export type MemberStatus = "ACTIVE" | "FROZEN" | "PAST_DUE" | "EXPIRED";

export type MemberItem = {
  id: string;
  name: string;
  email: string;
  phone: string;
  planName: string;
  status: MemberStatus;
  qrToken: string;
  expiresAt: string;
};

export function filterMembers(
  members: MemberItem[],
  { query = "", status = "ALL" }: { query?: string; status?: MemberStatus | "ALL" }
): MemberItem[] {
  const q = query.trim().toLowerCase();
  return members.filter((m) => {
    const matchesStatus = status === "ALL" || m.status === status;
    const matchesQuery =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

export function toggleFreezeStatus(status: MemberStatus): MemberStatus {
  if (status === "ACTIVE") return "FROZEN";
  if (status === "FROZEN") return "ACTIVE";
  return status;
}

export function generateQrToken(prefix = "GYM"): string {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

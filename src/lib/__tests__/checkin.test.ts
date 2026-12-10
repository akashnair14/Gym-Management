import { describe, it, expect } from "vitest";
import { evaluateCheckIn } from "../checkin";
import type { MemberItem } from "../members";

const members: MemberItem[] = [
  {
    id: "1",
    name: "Maya Lin",
    email: "maya@ironpulse.com",
    phone: "+91 98765 43210",
    planName: "Pro Monthly",
    status: "ACTIVE",
    qrToken: "GYM-8492A1",
    expiresAt: "2026-12-28",
  },
  {
    id: "2",
    name: "Samir Patel",
    email: "samir@ironpulse.com",
    phone: "+91 91234 56789",
    planName: "Starter Monthly",
    status: "PAST_DUE",
    qrToken: "GYM-5521C9",
    expiresAt: "2026-12-05",
  },
  {
    id: "3",
    name: "Elena Rostova",
    email: "elena@ironpulse.com",
    phone: "+91 99887 76655",
    planName: "Pro Monthly",
    status: "FROZEN",
    qrToken: "GYM-7743D2",
    expiresAt: "2027-01-15",
  },
];

describe("evaluateCheckIn", () => {
  it("grants access for ACTIVE member by QR token (case-insensitive)", () => {
    const res = evaluateCheckIn(members, "gym-8492a1");
    expect(res.status).toBe("GRANTED");
    expect(res.member?.name).toBe("Maya Lin");
  });

  it("denies access for PAST_DUE member with clear reason", () => {
    const res = evaluateCheckIn(members, "GYM-5521C9");
    expect(res.status).toBe("DENIED");
    expect(res.reason).toContain("past due");
  });

  it("denies access for FROZEN member", () => {
    const res = evaluateCheckIn(members, "GYM-7743D2");
    expect(res.status).toBe("DENIED");
    expect(res.reason).toContain("frozen");
  });

  it("denies access for unknown token", () => {
    const res = evaluateCheckIn(members, "GYM-000000");
    expect(res.status).toBe("DENIED");
    expect(res.reason).toBe("Member not found");
  });
});

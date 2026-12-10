import { describe, it, expect } from "vitest";
import {
  filterMembers,
  toggleFreezeStatus,
  generateQrToken,
  type MemberItem,
} from "../members";

const sample: MemberItem[] = [
  {
    id: "1",
    name: "Maya Lin",
    email: "maya@example.com",
    phone: "+91 98765 43210",
    planName: "Pro Monthly",
    status: "ACTIVE",
    qrToken: "GYM-101A",
    expiresAt: "2026-12-28",
  },
  {
    id: "2",
    name: "Samir Patel",
    email: "samir@example.com",
    phone: "+91 91234 56789",
    planName: "Starter Monthly",
    status: "PAST_DUE",
    qrToken: "GYM-102B",
    expiresAt: "2026-12-05",
  },
  {
    id: "3",
    name: "Elena Rostova",
    email: "elena@example.com",
    phone: "+91 99887 76655",
    planName: "Annual All-Access",
    status: "FROZEN",
    qrToken: "GYM-103C",
    expiresAt: "2027-06-01",
  },
];

describe("members domain helpers", () => {
  it("filters by search query across name and email", () => {
    expect(filterMembers(sample, { query: "maya" })).toHaveLength(1);
    expect(filterMembers(sample, { query: "samir@example" })).toHaveLength(1);
    expect(filterMembers(sample, { query: "nonexistent" })).toHaveLength(0);
  });

  it("filters by membership status", () => {
    expect(filterMembers(sample, { status: "ACTIVE" })).toHaveLength(1);
    expect(filterMembers(sample, { status: "FROZEN" })).toHaveLength(1);
    expect(filterMembers(sample, { status: "ALL" })).toHaveLength(3);
  });

  it("toggles freeze status only between ACTIVE and FROZEN", () => {
    expect(toggleFreezeStatus("ACTIVE")).toBe("FROZEN");
    expect(toggleFreezeStatus("FROZEN")).toBe("ACTIVE");
    expect(toggleFreezeStatus("PAST_DUE")).toBe("PAST_DUE");
  });

  it("generates formatted QR tokens", () => {
    const token = generateQrToken("GYM");
    expect(token).toMatch(/^GYM-[A-Z0-9]{6}$/);
  });
});

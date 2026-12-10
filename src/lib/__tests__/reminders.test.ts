import { describe, it, expect } from "vitest";
import {
  findMembersDueForRenewal,
  buildRenewalMessage,
  type RenewalCandidate,
} from "../reminders";

const now = new Date("2026-12-10T09:00:00Z");

const candidates: RenewalCandidate[] = [
  {
    id: "1",
    name: "Maya Lin",
    email: "maya@ironpulse.com",
    phone: "+919876543210",
    planName: "Pro Monthly",
    expiresAt: new Date("2026-12-15T09:00:00Z"), // 5 days
    status: "ACTIVE",
  },
  {
    id: "2",
    name: "Jordan Vance",
    email: "jordan@ironpulse.com",
    phone: "+919811122334",
    planName: "Annual All-Access",
    expiresAt: new Date("2027-06-01T09:00:00Z"), // > 7 days
    status: "ACTIVE",
  },
  {
    id: "3",
    name: "Elena Rostova",
    email: "elena@ironpulse.com",
    phone: "+919988776655",
    planName: "Pro Monthly",
    expiresAt: new Date("2026-12-12T09:00:00Z"), // frozen
    status: "FROZEN",
  },
];

describe("renewal reminders", () => {
  it("selects only ACTIVE members expiring within 7 days", () => {
    const due = findMembersDueForRenewal(candidates, now, 7);
    expect(due).toHaveLength(1);
    expect(due[0].name).toBe("Maya Lin");
  });

  it("builds Email and WhatsApp renewal messages", () => {
    const email = buildRenewalMessage(candidates[0], "EMAIL");
    expect(email.subject).toContain("Pro Monthly");
    expect(email.body).toContain("2026-12-15");

    const wa = buildRenewalMessage(candidates[0], "WHATSAPP");
    expect(wa.subject).toBeUndefined();
    expect(wa.body).toContain("GymFlow Member Portal");
  });
});

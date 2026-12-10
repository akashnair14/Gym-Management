import { describe, it, expect } from "vitest";
import { bookClassSpot, cancelClassSpot, type GymClass } from "../classes";

const baseClass: GymClass = {
  id: "c1",
  title: "Morning HIIT",
  trainer: "Coach Vikram",
  timeLabel: "07:00 AM IST",
  capacity: 10,
  bookedCount: 9,
  waitlistCount: 0,
};

describe("class scheduling & waitlist", () => {
  it("books a spot when capacity is available", () => {
    const res = bookClassSpot(baseClass);
    expect(res.status).toBe("BOOKED");
    expect(res.updated.bookedCount).toBe(10);
  });

  it("adds to waitlist when class is full", () => {
    const fullClass = { ...baseClass, bookedCount: 10 };
    const res = bookClassSpot(fullClass);
    expect(res.status).toBe("WAITLISTED");
    expect(res.updated.waitlistCount).toBe(1);
  });

  it("auto-promotes from waitlist when a booked spot is cancelled", () => {
    const fullWithWaitlist = { ...baseClass, bookedCount: 10, waitlistCount: 2 };
    const updated = cancelClassSpot(fullWithWaitlist);
    expect(updated.bookedCount).toBe(10);
    expect(updated.waitlistCount).toBe(1);
  });
});

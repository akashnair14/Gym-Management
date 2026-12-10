import { describe, it, expect } from "vitest";
import {
  resolveLocaleFromTimezone,
  formatMoney,
  formatLocalTime,
} from "../locale";

describe("location-based time and currency", () => {
  it("resolves INR and en-IN for Asia/Kolkata", () => {
    const cfg = resolveLocaleFromTimezone("Asia/Kolkata");
    expect(cfg.currency).toBe("INR");
    expect(cfg.locale).toBe("en-IN");
    expect(cfg.timeZone).toBe("Asia/Kolkata");
  });

  it("falls back to USD and en-US for unknown timezones", () => {
    const cfg = resolveLocaleFromTimezone("Pacific/Honolulu");
    expect(cfg.currency).toBe("USD");
    expect(cfg.locale).toBe("en-US");
  });

  it("formats money in INR, USD, and GBP", () => {
    expect(formatMoney(150000, { currency: "INR", locale: "en-IN" })).toBe(
      "₹1,500"
    );
    expect(formatMoney(15000, { currency: "USD", locale: "en-US" })).toBe(
      "$150"
    );
    expect(formatMoney(9900, { currency: "GBP", locale: "en-GB" })).toBe(
      "£99"
    );
  });

  it("formats timestamps in the branch local timezone", () => {
    const utcDate = new Date("2026-12-10T18:00:00Z");
    const ist = formatLocalTime(utcDate, {
      timeZone: "Asia/Kolkata",
      locale: "en-IN",
    });
    // 18:00 UTC = 23:30 IST
    expect(ist).toContain("11:30");
  });
});

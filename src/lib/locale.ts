export type LocaleConfig = {
  locale: string;
  currency: string;
  timeZone: string;
};

const TIMEZONE_CURRENCY_MAP: Record<string, { currency: string; locale: string }> = {
  "Asia/Kolkata": { currency: "INR", locale: "en-IN" },
  "Asia/Calcutta": { currency: "INR", locale: "en-IN" },
  "America/New_York": { currency: "USD", locale: "en-US" },
  "America/Chicago": { currency: "USD", locale: "en-US" },
  "America/Los_Angeles": { currency: "USD", locale: "en-US" },
  "Europe/London": { currency: "GBP", locale: "en-GB" },
  "Europe/Berlin": { currency: "EUR", locale: "de-DE" },
  "Europe/Paris": { currency: "EUR", locale: "fr-FR" },
  "Australia/Sydney": { currency: "AUD", locale: "en-AU" },
  "Asia/Tokyo": { currency: "JPY", locale: "ja-JP" },
  "Asia/Dubai": { currency: "AED", locale: "en-AE" },
};

/**
 * Resolves currency and locale from an IANA timezone (e.g. "Asia/Kolkata" -> INR, en-IN).
 * Falls back to USD / en-US for unknown timezones.
 */
export function resolveLocaleFromTimezone(timeZone: string): LocaleConfig {
  const match = TIMEZONE_CURRENCY_MAP[timeZone];
  if (match) {
    return {
      timeZone,
      currency: match.currency,
      locale: match.locale,
    };
  }
  return {
    timeZone: timeZone || "UTC",
    currency: "USD",
    locale: "en-US",
  };
}

/**
 * Formats minor currency units (e.g. cents/paise) using the resolved locale & currency.
 * Zero-decimal currencies (like JPY) are handled automatically.
 */
export function formatMoney(
  minorUnits: number,
  config: Pick<LocaleConfig, "currency" | "locale">
): string {
  const zeroDecimalCurrencies = new Set(["JPY", "KRW", "VND"]);
  const amount = zeroDecimalCurrencies.has(config.currency)
    ? minorUnits
    : minorUnits / 100;

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a Date in the branch's local timezone.
 */
export function formatLocalTime(
  date: Date,
  config: Pick<LocaleConfig, "timeZone" | "locale">
): string {
  return new Intl.DateTimeFormat(config.locale, {
    timeZone: config.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  }).format(date);
}

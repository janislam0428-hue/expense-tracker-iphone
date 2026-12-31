// Input validation helpers for the webhook and other entry points.
import { createHash } from "node:crypto";

export const MAX_BODY_BYTES = 64 * 1024;
export const MAX_TEXT_CHARS = 20_000;
export const MAX_BATCH_RECORDS = 200;
/** HK$1,000,000.00 in cents. Anything above this is almost certainly a typo or a bad parse. */
export const MAX_AMOUNT_MINOR = 100_000_000;
export const ALLOWED_CURRENCIES = ["HKD", "CNY", "USD", "EUR", "GBP", "JPY"] as const;

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

/** Accepts "500", "1,234.5", "HK$80.00". Rejects anything else, including "1.2.3" or "-50". */
export function parseAmountMinor(input: unknown): Validated<number> {
  if (typeof input !== "string" && typeof input !== "number") {
    return { ok: false, error: "Amount must be a number" };
  }
  const cleaned = String(input).replace(/HK\$|\$|,|\s/gi, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(cleaned)) {
    return { ok: false, error: "Amount is not a valid number, for example 80 or 80.50" };
  }
  const minor = Math.round(Number(cleaned) * 100);
  if (minor <= 0) return { ok: false, error: "Amount must be greater than 0" };
  if (minor > MAX_AMOUNT_MINOR) return { ok: false, error: "Amount is above the HK$1,000,000 limit" };
  return { ok: true, value: minor };
}

/** Strips control characters, collapses spaces, enforces a length limit. */
export function cleanText(input: unknown, max: number, label: string): Validated<string> {
  if (typeof input !== "string") return { ok: false, error: `${label} must be text` };
  const value = input.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!value) return { ok: false, error: `${label} is empty` };
  if (value.length > max) return { ok: false, error: `${label} is longer than ${max} characters` };
  return { ok: true, value };
}

export function parseCurrency(input: unknown): Validated<string> {
  const value = typeof input === "string" && input.trim() ? input.trim().toUpperCase() : "HKD";
  if (!(ALLOWED_CURRENCIES as readonly string[]).includes(value)) {
    return { ok: false, error: `Currency ${value} is not supported` };
  }
  return { ok: true, value };
}

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

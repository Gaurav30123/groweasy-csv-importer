export function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function cleanCell(value: unknown): string {
  return String(value ?? "")
    .replace(/\r?\n/g, "\\n")
    .replace(/\s+/g, " ")
    .trim();
}

export function findEmails(text: string): string[] {
  return [...text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((m) => m[0]);
}

export function findPhones(text: string): string[] {
  return [...text.matchAll(/(?:\+\d{1,3}[\s-]?)?(?:\d[\s-]?){8,14}\d/g)]
    .filter((m) => !/\b20\d{2}[-/]/.test(m[0]))
    .map((m) => m[0].replace(/[^\d+]/g, ""))
    .filter((phone) => phone.replace(/\D/g, "").length >= 10);
}

export function splitPhone(phone: string): { country_code: string; mobile_without_country_code: string } {
  const normalized = phone.replace(/[^\d+]/g, "");
  if (normalized.startsWith("+91") && normalized.length > 3) {
    return { country_code: "+91", mobile_without_country_code: normalized.slice(3) };
  }
  if (normalized.startsWith("91") && normalized.length === 12) {
    return { country_code: "+91", mobile_without_country_code: normalized.slice(2) };
  }
  if (normalized.startsWith("+")) {
    const digits = normalized.slice(1);
    if (digits.length > 10) {
      return { country_code: `+${digits.slice(0, digits.length - 10)}`, mobile_without_country_code: digits.slice(-10) };
    }
  }
  return { country_code: "", mobile_without_country_code: normalized.replace(/\D/g, "").slice(-10) };
}

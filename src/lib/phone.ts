/**
 * Algerian phone helpers.
 * Accepts: 0555 12 34 56, 05.55.12.34.56, +213 555 12 34 56, 00213555123456, 555123456 ...
 */

/** Returns the national representation (starts with 0 when recognised) as raw digits. */
export function toNationalDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (!digits) return "";

  let fromInternational = false;
  if (digits.startsWith("00213")) {
    digits = digits.slice(5);
    fromInternational = true;
  } else if (digits.startsWith("213")) {
    digits = digits.slice(3);
    fromInternational = true;
  }

  if (fromInternational) {
    if (digits.startsWith("0")) digits = digits.slice(1);
    return `0${digits}`;
  }
  if (digits.startsWith("0")) return digits;
  if (digits.length === 9 && /^[567]/.test(digits)) return `0${digits}`;
  return digits;
}

export function isValidDzMobile(input: string): boolean {
  return /^0[567]\d{8}$/.test(toNationalDigits(input));
}

/** 0555123456 -> 213555123456 (null when invalid) */
export function toInternational(input: string): string | null {
  const national = toNationalDigits(input);
  if (!/^0[567]\d{8}$/.test(national)) return null;
  return `213${national.slice(1)}`;
}

/** 0555123456 -> "0555 12 34 56" */
export function formatNational(input: string): string {
  const n = toNationalDigits(input);
  if (n.length !== 10) return input;
  return `${n.slice(0, 4)} ${n.slice(4, 6)} ${n.slice(6, 8)} ${n.slice(8, 10)}`;
}

/** 213555123456 -> "+213 555 12 34 56" */
export function formatInternational(input: string): string {
  const i = toInternational(input);
  if (!i) return input;
  return `+213 ${i.slice(3, 6)} ${i.slice(6, 8)} ${i.slice(8, 10)} ${i.slice(10, 12)}`;
}

export function waLink(phone: string, text: string): string | null {
  const i = toInternational(phone);
  if (!i) return null;
  return `https://wa.me/${i}?text=${encodeURIComponent(text)}`;
}

/** Loose match used by the instant phone search (works with partial input). */
export function phoneMatches(phone: string, query: string): boolean {
  const q = toNationalDigits(query);
  if (q.length < 2) return false;
  return toNationalDigits(phone).includes(q);
}

/**
 * Built-in data privacy masking utilities for public student views.
 */
export function maskStudentId(nim: string): string {
  const clean = String(nim || "").trim();
  if (!clean) return "******";
  if (clean.length > 6) {
    return clean.slice(0, 6) + "*".repeat(clean.length - 6);
  }
  const keep = Math.max(1, Math.ceil(clean.length / 2));
  return clean.slice(0, keep) + "*".repeat(Math.max(2, clean.length - keep));
}

export function maskEmail(email: string): string {
  const clean = String(email || "").trim();
  const atIdx = clean.indexOf("@");
  if (atIdx === -1) return "***";
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  const visible = local.length <= 3 ? local.slice(0, 1) : local.slice(0, 3);
  return `${visible}***@${domain}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}


import { DEMO_ACCOUNTS } from "@/data/mockData";
import type { AuthAccount, AuthUser, UserRole } from "@/types/booking";

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; reason: "missing" | "invalidCredentials" | "wrongPortal"; expectedRole?: UserRole };

/**
 * Authenticates a user by email/ID and password.
 * When `portalRole` is omitted, the system automatically detects the user's role
 * from the matched account (unified login flow).
 */
export function authenticateUser(
  identifierOrEmail: string,
  password: string,
  accounts: AuthAccount[] = DEMO_ACCOUNTS,
  portalRole?: UserRole
): AuthResult {
  const cleanId = identifierOrEmail.trim().toLowerCase();
  const cleanPw = password.trim();

  if (!cleanId || !cleanPw) {
    return { ok: false, reason: "missing" };
  }

  const matched = accounts.find(
    (acc) =>
      acc.email.toLowerCase() === cleanId || acc.identifier.toLowerCase() === cleanId
  );

  if (!matched || matched.password !== cleanPw) {
    return { ok: false, reason: "invalidCredentials" };
  }

  if (portalRole && matched.role !== portalRole) {
    return { ok: false, reason: "wrongPortal", expectedRole: matched.role };
  }

  const { password: _pw, ...safeUser } = matched;
  void _pw;
  return { ok: true, user: safeUser };
}

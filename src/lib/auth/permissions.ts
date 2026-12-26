import type { AuthUser } from "@/modules/auth/types";

/** Droits de l'utilisateur dans l'organisation active. Le backend les revérifie à chaque appel. */
export function hasPermission(user: AuthUser | null, code: string): boolean {
  return user?.organization?.permissions.includes(code) ?? false;
}

export function hasAnyPermission(user: AuthUser | null, codes: string[]): boolean {
  return codes.some((code) => hasPermission(user, code));
}

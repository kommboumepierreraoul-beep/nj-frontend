"use client";

import type { ReactNode } from "react";
import { useAuthStore } from "@/stores/auth.store";

interface PermissionGuardProps {
  children: ReactNode;
  /** Un seul des codes suffit (OR) — reflète les paires view/manage du plan du site. */
  permissions?: string[];
  fallback?: ReactNode;
}

/** Équivalent frontend d'EnsureUserHasPermission : masque plutôt que de laisser l'API refuser en 403. */
export function PermissionGuard({ children, permissions, fallback = null }: PermissionGuardProps) {
  const user = useAuthStore((state) => state.user);
  const checkPermission = useAuthStore((state) => state.hasPermission);

  const permissionOk = !permissions || permissions.some((code) => checkPermission(code));

  if (!user || !permissionOk) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

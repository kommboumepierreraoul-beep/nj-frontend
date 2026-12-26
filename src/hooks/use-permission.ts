"use client";

import { useAuthStore } from "@/stores/auth.store";

/** `usePermission("clients.manage")` — droit dans l'organisation active. */
export function usePermission(code: string): boolean {
  return useAuthStore((state) => state.hasPermission(code));
}

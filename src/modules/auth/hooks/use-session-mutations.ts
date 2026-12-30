"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "@/stores/auth.store";
import { routes } from "@/config/routes";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) => authApi.revokeSession(tokenId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "sessions"] });
      toast.success(translate("security.signedOut"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.revocationImpossible")),
  });
}

/** `POST /auth/logout-all` ferme toutes les sessions, celle en cours comprise : retour à la connexion. */
export function useLogoutAllDevices() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  return useMutation({
    mutationFn: () => authApi.logoutAll(),
    onSuccess: () => {
      toast.success(translate("security.signedOutAll"));
      clearSession(true);
      router.replace(routes.auth.login);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.actionImpossible")),
  });
}

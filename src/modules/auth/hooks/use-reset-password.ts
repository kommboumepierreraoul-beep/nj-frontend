"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "@/stores/auth.store";
import { routes } from "@/config/routes";
import { ApiError } from "@/lib/http/api-error";
import type { ResetPasswordPayload } from "../types";
import { translate } from "@/i18n/translate";

export function useResetPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => authApi.resetPassword(payload),
    onSuccess: () => {
      toast.success(translate("toast.motDePasseReinitialiseVousPouvezVousConnecter"));
      // Ce navigateur peut porter la session d'un autre compte (invitation ouverte par un collègue).
      useAuthStore.getState().clearSession(true);
      router.replace(routes.auth.login);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : translate("toast.echecReinitialisation"));
    },
  });
}

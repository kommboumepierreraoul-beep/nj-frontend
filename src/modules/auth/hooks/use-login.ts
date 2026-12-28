"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "@/stores/auth.store";
import { ApiError } from "@/lib/http/api-error";
import type { LoginPayload } from "../types";
import { translate } from "@/i18n/translate";

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    // LoginForm quitte la page dès que la session existe.
    onSuccess: (data) => setSession(data.user, data.access_token),
    onError: (error) => {
      // Les erreurs de champ (422) et l'attente imposée (429) restent affichées dans LoginForm ;
      // ce toast couvre les cas globaux (401 identifiants invalides, 403 désactivé, réseau).
      if (error instanceof ApiError && error.kind === "rate_limited") return;
      toast.error(error instanceof ApiError ? error.message : translate("toast.connexionImpossible"));
    },
  });
}

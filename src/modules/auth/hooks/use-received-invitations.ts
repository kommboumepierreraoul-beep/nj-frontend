"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "@/stores/auth.store";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";

const KEY = ["auth", "invitations"] as const;

/** Invitations reçues par la personne connectée, même sans organisation. */
export function useReceivedInvitations() {
  const isPlatform = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  return useQuery({ queryKey: KEY, queryFn: () => authApi.invitations(), select: (data) => data.data, enabled: !isPlatform });
}

export function useAnswerInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, accept }: { id: string; accept: boolean }) => {
      if (!accept) return authApi.declineInvitation(id);
      const answer = await authApi.acceptInvitation(id);
      // useCurrentUser reporte cette réponse dans la session : la nouvelle organisation y figure.
      queryClient.setQueryData(["auth", "me"], { user: answer.user });
      return answer;
    },
    onSuccess: (data) => toast.success(data.message),
    onError: (error) => {
      const gone = error instanceof ApiError && error.kind === "not_found";
      toast.error(gone ? translate("invitations.gone") : error instanceof ApiError ? error.message : translate("toast.actionImpossible"));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

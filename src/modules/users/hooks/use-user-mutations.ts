"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersApi } from "../api/users.api";
import { ApiError } from "@/lib/http/api-error";
import type { OrganizationRole } from "@/types/permissions";
import { translate } from "@/i18n/translate";

function useMemberMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: (variables: T) => string, failureKey: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_data, variables) => toast.success(success(variables)),
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate(failureKey)),
    // Après un échec aussi : l'invitation a pu être acceptée ou annulée entre-temps.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useInviteUser() {
  return useMemberMutation(usersApi.invite, () => translate("toast.invitationEnvoyee"), "toast.invitationImpossible");
}

export function useCancelInvitation() {
  return useMemberMutation((id: string) => usersApi.cancelInvitation(id), () => translate("toast.invitationAnnulee"), "toast.actionImpossible");
}

export function useUpdateMemberRole() {
  return useMemberMutation(
    ({ id, role }: { id: string; role: OrganizationRole }) => usersApi.updateRole(id, role),
    () => translate("toast.utilisateurMisAJour"),
    "toast.miseAJourImpossible",
  );
}

export function useUpdateMemberStatus() {
  return useMemberMutation(
    ({ id, isActive }: { id: string; isActive: boolean }) => usersApi.updateStatus(id, isActive),
    ({ isActive }) => translate(isActive ? "toast.utilisateurReactive" : "toast.utilisateurDesactive"),
    "toast.actionImpossible",
  );
}

export function useRemoveMember() {
  return useMemberMutation((id: string) => usersApi.remove(id), () => translate("toast.membreRetire"), "toast.suppressionImpossible");
}

export function useResendInvitation() {
  return useMemberMutation((email: string) => usersApi.resendInvitation(email), () => translate("toast.invitationRenvoyee"), "toast.envoiImpossible");
}

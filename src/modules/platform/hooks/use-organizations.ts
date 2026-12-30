"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { organizationsApi, type NewOrganization, type OrganizationUpdate } from "../api/organizations.api";
import type { OwnerSchema } from "../schemas/organization.schema";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";

const KEY = ["platform", "organizations"] as const;

export function useOrganizations() {
  return useQuery({ queryKey: KEY, queryFn: () => organizationsApi.list(), select: (data) => data.data });
}

export function useOrganization(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => organizationsApi.detail(id), select: (data) => data.data });
}

export function useAddOwner(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: OwnerSchema) => organizationsApi.addOwner(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      toast.success(translate("toast.proprietaireAjoute"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.enregistrementImpossible")),
  });
}

/** Renvoie à un propriétaire, membre ou invité, l'e-mail qui lui permet de se connecter. */
export function useResendOwnerAccess(id: string) {
  return useMutation({
    mutationFn: (email: string) => organizationsApi.resendOwnerAccess(id, email),
    onSuccess: ({ message }) => toast.success(message),
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.actionImpossible")),
  });
}

/** Sans `id` : création de l'organisation et de son propriétaire. */
export function useSaveOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; values: OrganizationUpdate } | { id?: undefined; values: NewOrganization }) =>
      input.id ? organizationsApi.update(input.id, input.values) : organizationsApi.create(input.values as NewOrganization),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      toast.success(translate("toast.organisationEnregistree"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.enregistrementImpossible")),
  });
}

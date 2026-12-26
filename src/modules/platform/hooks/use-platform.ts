"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";
import { platformApi } from "../api/platform.api";

export function usePlatformOverview() {
  return useQuery({ queryKey: ["platform", "overview"], queryFn: platformApi.overview });
}

export interface AccountFilters {
  page: number;
  search?: string;
  is_platform_admin?: 1;
}

export function usePlatformAccounts(filters: AccountFilters) {
  return useQuery({ queryKey: ["platform", "accounts", filters], queryFn: () => platformApi.accounts(filters), placeholderData: keepPreviousData });
}

export function useInviteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: platformApi.inviteAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      toast.success(translate("toast.adminInvite"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.enregistrementImpossible")),
  });
}

export function useServiceStatus() {
  return useQuery({ queryKey: ["platform", "services"], queryFn: platformApi.services, select: (data) => data.data });
}

export function useSetAccountStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => platformApi.setAccountStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      toast.success(translate("toast.statutMisAJour"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.miseAJourImpossible")),
  });
}

export function usePlatformLogs(filters: { page: number; per_page?: number }) {
  return useQuery({ queryKey: ["platform", "audit-logs", filters], queryFn: () => platformApi.auditLogs(filters), placeholderData: keepPreviousData });
}

export function useSystemTraces(page: number) {
  return useQuery({ queryKey: ["platform", "system-traces", page], queryFn: () => platformApi.systemTraces(page), placeholderData: keepPreviousData });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/http/api-error";
import type { CurrencyPayload } from "@/modules/company/types";
import { translate } from "@/i18n/translate";
import { platformApi } from "../api/platform.api";

export function usePlatformCurrencies() {
  return useQuery({ queryKey: ["platform", "currencies"], queryFn: platformApi.currencies, select: (data) => data.data });
}

export function useCurrencyMutations() {
  const queryClient = useQueryClient();
  const options = (success: string, failure: string) => ({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      toast.success(translate(success));
    },
    onError: (error: unknown) => toast.error(error instanceof ApiError ? error.message : translate(failure)),
  });

  return {
    create: useMutation({ mutationFn: (payload: CurrencyPayload) => platformApi.createCurrency(payload), ...options("toast.deviseCreee", "toast.creationImpossible") }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<CurrencyPayload> }) => platformApi.updateCurrency(id, payload),
      ...options("toast.deviseMiseAJour", "toast.miseAJourImpossible"),
    }),
    remove: useMutation({ mutationFn: (id: string) => platformApi.deleteCurrency(id), ...options("toast.deviseSupprimee", "toast.suppressionImpossible") }),
  };
}

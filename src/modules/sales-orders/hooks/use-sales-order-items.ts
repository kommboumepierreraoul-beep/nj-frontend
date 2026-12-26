"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { salesOrdersApi } from "../api/sales-orders.api";
import { ApiError } from "@/lib/http/api-error";
import type { SalesOrderItemPayload, SalesOrderItemUpdatePayload } from "../types";
import { translate } from "@/i18n/translate";

/** Les lignes sont lues avec la fiche : c'est elle qu'on recharge, montants et commission compris. */
export function useCreateSalesOrderItem(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SalesOrderItemPayload) => salesOrdersApi.createItem(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", id] });
      toast.success(translate("toast.ligneAjoutee"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.ajoutImpossible")),
  });
}

export function useUpdateSalesOrderItem(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, payload }: { itemId: string; payload: SalesOrderItemUpdatePayload }) => salesOrdersApi.updateItem(id, itemId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", id] });
      toast.success(translate("toast.ligneMiseAJour"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.miseAJourImpossible")),
  });
}

export function useDeleteSalesOrderItem(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => salesOrdersApi.removeItem(id, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", id] });
      toast.success(translate("toast.ligneSupprimee"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.suppressionImpossible")),
  });
}

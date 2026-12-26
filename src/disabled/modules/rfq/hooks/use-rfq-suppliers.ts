"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { rfqApi } from "../api/rfq.api";
import { ApiError } from "@/lib/http/api-error";
import type { RfqSupplierPayload } from "../types";
import { translate } from "@/i18n/translate";

function key(rfqId: string) {
  return ["rfqs", "suppliers", rfqId] as const;
}

export function useRfqSuppliers(rfqId: string) {
  return useQuery({
    queryKey: key(rfqId),
    queryFn: () => rfqApi.suppliers(rfqId),
    select: (data) => data.data,
  });
}

export function useCreateRfqSupplier(rfqId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RfqSupplierPayload) => rfqApi.createSupplier(rfqId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(rfqId) });
      toast.success(translate("toast.fournisseurSollicite"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.actionImpossible")),
  });
}

export function useUpdateRfqSupplier(rfqId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ rfqSupplierId, payload }: { rfqSupplierId: string; payload: Partial<RfqSupplierPayload> & { response_date?: string } }) =>
      rfqApi.updateSupplier(rfqId, rfqSupplierId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(rfqId) });
      toast.success(translate("toast.misAJour"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.miseAJourImpossible")),
  });
}

export function useDeleteRfqSupplier(rfqId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rfqSupplierId: string) => rfqApi.removeSupplier(rfqId, rfqSupplierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(rfqId) });
      toast.success(translate("toast.fournisseurRetire"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.suppressionImpossible")),
  });
}

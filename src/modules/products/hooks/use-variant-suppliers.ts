"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi } from "../api/products.api";
import { ApiError } from "@/lib/http/api-error";
import type { LinkVariantSupplierPayload } from "../types";
import { translate } from "@/i18n/translate";

function variantKey(productId: string, variantId: string) {
  return ["products", "detail", productId, "variants", variantId] as const;
}

export function useVariantSuppliers(productId: string, variantId: string) {
  return useQuery({
    queryKey: [...variantKey(productId, variantId), "suppliers"],
    queryFn: () => productsApi.variantSuppliers(variantId),
    select: (data) => data.data,
  });
}

export function useLinkVariantSupplier(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LinkVariantSupplierPayload) => productsApi.linkSupplier(variantId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: variantKey(productId, variantId) });
      toast.success(translate("toast.fournisseurLie"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.liaisonImpossible")),
  });
}

export function useUpdateVariantSupplierLink(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ linkId, payload }: { linkId: string; payload: Partial<LinkVariantSupplierPayload> }) =>
      productsApi.updateSupplierLink(variantId, linkId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: variantKey(productId, variantId) });
      toast.success(translate("toast.liaisonMiseAJour"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.miseAJourImpossible")),
  });
}

export function useRemoveVariantSupplierLink(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => productsApi.removeSupplierLink(variantId, linkId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: variantKey(productId, variantId) });
      toast.success(translate("toast.liaisonSupprimee"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.suppressionImpossible")),
  });
}

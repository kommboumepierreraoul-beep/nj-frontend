"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi } from "../api/products.api";
import { ApiError } from "@/lib/http/api-error";
import type { RecordVariantPricePayload } from "../types";
import { translate } from "@/i18n/translate";

function key(productId: string, variantId: string) {
  return ["products", "detail", productId, "variants", variantId, "price-history"] as const;
}

export function useVariantPriceHistory(productId: string, variantId: string) {
  return useQuery({
    queryKey: key(productId, variantId),
    queryFn: () => productsApi.priceHistory(variantId),
    select: (data) => data.data,
  });
}

export function useRecordVariantPrice(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordVariantPricePayload) => productsApi.recordPrice(variantId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key(productId, variantId) });
      queryClient.invalidateQueries({ queryKey: ["products", "detail", productId, "variants", variantId] });
      toast.success(translate("toast.prixEnregistre"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.enregistrementImpossible")),
  });
}

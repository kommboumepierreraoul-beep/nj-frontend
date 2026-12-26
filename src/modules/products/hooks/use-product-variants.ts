"use client";

import { useQuery } from "@tanstack/react-query";
import { productsApi } from "../api/products.api";

export function useProductVariants(productId: string) {
  return useQuery({
    queryKey: ["products", "detail", productId, "variants"],
    queryFn: () => productsApi.variants(productId),
    select: (data) => data.data,
    enabled: Boolean(productId),
  });
}

export function useProductVariant(productId: string, variantId: string) {
  return useQuery({
    queryKey: ["products", "detail", productId, "variants", variantId],
    queryFn: () => productsApi.variant(productId, variantId),
    select: (data) => data.data,
    enabled: Number.isFinite(variantId),
  });
}

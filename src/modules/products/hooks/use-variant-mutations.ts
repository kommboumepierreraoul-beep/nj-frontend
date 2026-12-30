"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi } from "../api/products.api";
import { attachmentsApi } from "@/modules/attachments/api/attachments.api";
import { ApiError } from "@/lib/http/api-error";
import type { VariantFormValues } from "../types";
import { translate } from "@/i18n/translate";

function variantsKey(productId: string) {
  return ["products", "detail", productId, "variants"] as const;
}

interface VariantImage {
  /** Fichier choisi, `null` pour retirer l'image, absent si elle ne change pas. */
  image?: File | null;
}

/** La variante est déjà enregistrée : un échec ici ne doit ni la perdre, ni faire croire qu'elle n'existe pas. */
async function saveImage(variantId: string, image?: File | null) {
  if (image === undefined) return;
  const target = { attachable_type: "product_variant", attachable_id: variantId } as const;
  try {
    const previous = await attachmentsApi.list(target);
    if (image) await attachmentsApi.create({ ...target, file: image, media_types: ["PRODUCT_IMAGE"], is_primary: true });
    await Promise.all(previous.data.filter((item) => item.media_types.includes("PRODUCT_IMAGE")).map((item) => attachmentsApi.remove(item.id)));
  } catch (error) {
    toast.error(translate("toast.imageDeLaVarianteNonEnregistree", { a: error instanceof ApiError ? error.message : "" }));
  }
}

export function useCreateVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ image, ...payload }: VariantFormValues & VariantImage) => {
      const created = await productsApi.createVariant(productId, payload);
      await saveImage(created.data.id, image);
      return created;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: variantsKey(productId) });
      queryClient.invalidateQueries({ queryKey: ["products", "detail", productId] });
      toast.success(translate("toast.varianteCreeeX", { a: data.data.sku }));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.creationImpossible")),
  });
}

export function useUpdateVariant(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ image, ...payload }: Partial<VariantFormValues> & VariantImage) => {
      const updated = await productsApi.updateVariant(productId, variantId, payload);
      await saveImage(variantId, image);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: variantsKey(productId) });
      queryClient.invalidateQueries({ queryKey: [...variantsKey(productId), variantId] });
      toast.success(translate("toast.varianteMiseAJour"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.miseAJourImpossible")),
  });
}

export function useDeleteVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variantId: string) => productsApi.removeVariant(productId, variantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: variantsKey(productId) });
      queryClient.invalidateQueries({ queryKey: ["products", "detail", productId] });
      toast.success(translate("toast.varianteSupprimee"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.suppressionImpossible")),
  });
}

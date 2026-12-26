import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type {
  CreateProductCategoryPayload,
  LinkVariantSupplierPayload,
  Product,
  ProductCategory,
  ProductFormValues,
  ProductListFilters,
  ProductVariant,
  RecordVariantPricePayload,
  UpdateProductCategoryPayload,
  VariantFormValues,
  VariantPriceHistoryEntry,
  VariantSupplierLink,
} from "../types";

/**
 * Le logo est un fichier téléversé, pas une chaîne (§ demande frontend :
 * plus de saisie manuelle d'URL) — la création et la mise à jour d'une
 * catégorie passent donc toujours en `multipart/form-data`, même sans
 * fichier, pour rester cohérentes avec `ProductCategoryController::store/update`
 * (nj-backend), qui valide `image` comme un fichier optionnel.
 */
function categoryFormData(payload: CreateProductCategoryPayload | UpdateProductCategoryPayload): FormData {
  const formData = new FormData();
  if (payload.parent_id !== undefined) formData.set("parent_id", String(payload.parent_id));
  if (payload.name !== undefined) formData.set("name", payload.name);
  if (payload.slug !== undefined) formData.set("slug", payload.slug);
  if (payload.description !== undefined) formData.set("description", payload.description);
  if (payload.sort_order !== undefined) formData.set("sort_order", String(payload.sort_order));
  if (payload.is_active !== undefined) formData.set("is_active", payload.is_active ? "1" : "0");
  if (payload.image) formData.set("image", payload.image);
  if ((payload as UpdateProductCategoryPayload).remove_image) formData.set("remove_image", "1");
  return formData;
}

export const productCategoriesApi = {
  list: () => apiClient.get<{ data: ProductCategory[] }>(endpoints.products.categories),
  create: (payload: CreateProductCategoryPayload) =>
    apiClient.postForm<{ data: ProductCategory }>(endpoints.products.categories, categoryFormData(payload)),
  update: (id: string, payload: UpdateProductCategoryPayload) => {
    // PHP ne peuple $_FILES que pour une requête POST multipart : on "spoof"
    // donc un PUT via `_method` (mécanisme natif Laravel) plutôt que
    // `apiClient.put`, qui enverrait un vrai PUT dont le corps multipart ne
    // serait pas parsé côté serveur (route réelle : `Route::put(...)`, voir
    // routes/product/product.php).
    const formData = categoryFormData(payload);
    formData.set("_method", "PUT");
    return apiClient.postForm<{ data: ProductCategory }>(endpoints.products.categoryDetail(id), formData);
  },
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.products.categoryDetail(id)),
};

export const productsApi = {
  list: (filters: ProductListFilters) => apiClient.get<ApiCollection<Product>>(`${endpoints.products.base}${toQueryString(filters)}`),
  get: (id: string) => apiClient.get<{ data: Product }>(endpoints.products.detail(id)),
  create: (payload: ProductFormValues) => apiClient.post<{ data: Product }>(endpoints.products.base, payload),
  update: (id: string, payload: Partial<ProductFormValues>) => apiClient.put<{ data: Product }>(endpoints.products.detail(id), payload),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.products.detail(id)),


  variants: (productId: string) => apiClient.get<{ data: ProductVariant[] }>(endpoints.products.variants(productId)),
  createVariant: (productId: string, payload: VariantFormValues) =>
    apiClient.post<{ data: ProductVariant }>(endpoints.products.variants(productId), payload),
  variant: (productId: string, variantId: string) =>
    apiClient.get<{
      data: ProductVariant;
    }>(endpoints.products.variantDetail(productId, variantId)),
  updateVariant: (productId: string, variantId: string, payload: Partial<VariantFormValues>) =>
    apiClient.put<{ data: ProductVariant }>(endpoints.products.variantDetail(productId, variantId), payload),
  removeVariant: (productId: string, variantId: string) =>
    apiClient.delete<ApiMessage>(endpoints.products.variantDetail(productId, variantId)),

  variantSuppliers: (variantId: string) => apiClient.get<{ data: VariantSupplierLink[] }>(endpoints.products.variantSuppliers(variantId)),
  linkSupplier: (variantId: string, payload: LinkVariantSupplierPayload) =>
    apiClient.post<{ data: VariantSupplierLink }>(endpoints.products.variantSuppliers(variantId), payload),
  updateSupplierLink: (variantId: string, linkId: string, payload: Partial<LinkVariantSupplierPayload>) =>
    apiClient.put<{ data: VariantSupplierLink }>(endpoints.products.variantSupplierDetail(variantId, linkId), payload),
  removeSupplierLink: (variantId: string, linkId: string) =>
    apiClient.delete<ApiMessage>(endpoints.products.variantSupplierDetail(variantId, linkId)),

  priceHistory: (variantId: string) =>
    apiClient.get<{ data: VariantPriceHistoryEntry[] }>(endpoints.products.variantPriceHistory(variantId)),
  recordPrice: (variantId: string, payload: RecordVariantPricePayload) =>
    apiClient.post<{ data: VariantPriceHistoryEntry }>(endpoints.products.variantPriceHistory(variantId), payload),
};

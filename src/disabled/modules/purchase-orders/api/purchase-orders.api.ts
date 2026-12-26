import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type { PurchaseOrder, PurchaseOrderFormValues, PurchaseOrderItem, PurchaseOrderItemPayload, PurchaseOrderListFilters } from "../types";

export const purchaseOrdersApi = {
  list: (filters: PurchaseOrderListFilters) => apiClient.get<ApiCollection<PurchaseOrder>>(`${endpoints.purchaseOrders.base}${toQueryString(filters)}`),
  get: (id: string) => apiClient.get<{ data: PurchaseOrder }>(endpoints.purchaseOrders.detail(id)),
  create: (payload: PurchaseOrderFormValues) => apiClient.post<{ data: PurchaseOrder }>(endpoints.purchaseOrders.base, payload),
  update: (id: string, payload: Partial<PurchaseOrderFormValues>) => apiClient.put<{ data: PurchaseOrder }>(endpoints.purchaseOrders.detail(id), payload),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.purchaseOrders.detail(id)),

  items: (poId: string) => apiClient.get<{ data: PurchaseOrderItem[] }>(endpoints.purchaseOrders.items(poId)),
  createItem: (poId: string, payload: PurchaseOrderItemPayload) => apiClient.post<{ data: PurchaseOrderItem }>(endpoints.purchaseOrders.items(poId), payload),
  updateItem: (poId: string, itemId: string, payload: Partial<PurchaseOrderItemPayload>) =>
    apiClient.put<{ data: PurchaseOrderItem }>(endpoints.purchaseOrders.itemDetail(poId, itemId), payload),
  removeItem: (poId: string, itemId: string) => apiClient.delete<ApiMessage>(endpoints.purchaseOrders.itemDetail(poId, itemId)),
};

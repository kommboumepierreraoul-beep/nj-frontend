import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type {
  ChangeStatusPayload,
  PaymentSafety,
  RecordedPayment,
  RecordPaymentPayload,
  SalesOrder,
  SalesOrderCreatePayload,
  SalesOrderItem,
  SalesOrderItemPayload,
  SalesOrderItemUpdatePayload,
  SalesOrderListFilters,
  SalesOrderPayment,
  SalesOrderPaymentListFilters,
  SalesOrderPaymentRegistryResponse,
  SalesOrderStatusHistoryEntry,
  SalesOrderUpdatePayload,
  VoidPaymentPayload,
} from "../types";

export const salesOrdersApi = {
  list: (filters: SalesOrderListFilters) => apiClient.get<ApiCollection<SalesOrder>>(`${endpoints.salesOrders.base}${toQueryString(filters)}`),
  get: (id: string) => apiClient.get<{ data: SalesOrder }>(endpoints.salesOrders.detail(id)),
  create: (payload: SalesOrderCreatePayload) => apiClient.post<{ data: SalesOrder }>(endpoints.salesOrders.base, payload),
  update: (id: string, payload: SalesOrderUpdatePayload) => apiClient.put<{ data: SalesOrder }>(endpoints.salesOrders.detail(id), payload),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.salesOrders.detail(id)),
  changeStatus: (id: string, payload: ChangeStatusPayload) => apiClient.put<{ data: SalesOrder }>(endpoints.salesOrders.status(id), payload),

  items: (id: string) => apiClient.get<{ data: SalesOrderItem[] }>(endpoints.salesOrders.items(id)),
  createItem: (id: string, payload: SalesOrderItemPayload) => apiClient.post<{ data: SalesOrderItem }>(endpoints.salesOrders.items(id), payload),
  updateItem: (id: string, itemId: string, payload: SalesOrderItemUpdatePayload) =>
    apiClient.put<{ data: SalesOrderItem }>(endpoints.salesOrders.itemDetail(id, itemId), payload),
  removeItem: (id: string, itemId: string) => apiClient.delete<ApiMessage>(endpoints.salesOrders.itemDetail(id, itemId)),

  payments: (id: string) => apiClient.get<{ data: SalesOrderPayment[] }>(endpoints.salesOrders.payments(id)),
  recordPayment: (id: string, payload: RecordPaymentPayload & PaymentSafety) => apiClient.post<RecordedPayment>(endpoints.salesOrders.payments(id), payload),
  voidPayment: (id: string, paymentId: string, payload: VoidPaymentPayload) =>
    apiClient.post<{ data: SalesOrderPayment }>(endpoints.salesOrders.voidPayment(id, paymentId), payload),

  statusHistory: (id: string) => apiClient.get<{ data: SalesOrderStatusHistoryEntry[] }>(endpoints.salesOrders.statusHistory(id)),

  /** Doc/design_system_maquette_complete.md § 6.2 — registre transverse, toutes commandes confondues. */
  listAllPayments: (filters: SalesOrderPaymentListFilters) =>
    apiClient.get<SalesOrderPaymentRegistryResponse>(`${endpoints.salesOrderPayments.base}${toQueryString(filters)}`),
};

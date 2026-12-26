import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type {
  Rfq,
  RfqFormValues,
  RfqItem,
  RfqItemPayload,
  RfqListFilters,
  RfqSupplier,
  RfqSupplierPayload,
  RfqSupplierQuote,
  RfqSupplierQuotePayload,
} from "../types";

export const rfqApi = {
  list: (filters: RfqListFilters) => apiClient.get<ApiCollection<Rfq>>(`${endpoints.rfqs.base}${toQueryString(filters)}`),
  get: (id: string) => apiClient.get<{ data: Rfq }>(endpoints.rfqs.detail(id)),
  create: (payload: RfqFormValues) => apiClient.post<{ data: Rfq }>(endpoints.rfqs.base, payload),
  update: (id: string, payload: Partial<RfqFormValues>) => apiClient.put<{ data: Rfq }>(endpoints.rfqs.detail(id), payload),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.rfqs.detail(id)),

  items: (rfqId: string) => apiClient.get<{ data: RfqItem[] }>(endpoints.rfqs.items(rfqId)),
  createItem: (rfqId: string, payload: RfqItemPayload) => apiClient.post<{ data: RfqItem }>(endpoints.rfqs.items(rfqId), payload),
  updateItem: (rfqId: string, itemId: string, payload: Partial<RfqItemPayload>) =>
    apiClient.put<{ data: RfqItem }>(endpoints.rfqs.itemDetail(rfqId, itemId), payload),
  removeItem: (rfqId: string, itemId: string) => apiClient.delete<ApiMessage>(endpoints.rfqs.itemDetail(rfqId, itemId)),

  suppliers: (rfqId: string) => apiClient.get<{ data: RfqSupplier[] }>(endpoints.rfqs.suppliers(rfqId)),
  createSupplier: (rfqId: string, payload: RfqSupplierPayload) => apiClient.post<{ data: RfqSupplier }>(endpoints.rfqs.suppliers(rfqId), payload),
  updateSupplier: (rfqId: string, rfqSupplierId: string, payload: Partial<RfqSupplierPayload> & { response_date?: string }) =>
    apiClient.put<{ data: RfqSupplier }>(endpoints.rfqs.supplierDetail(rfqId, rfqSupplierId), payload),
  removeSupplier: (rfqId: string, rfqSupplierId: string) => apiClient.delete<ApiMessage>(endpoints.rfqs.supplierDetail(rfqId, rfqSupplierId)),

  quotes: (rfqSupplierId: string) => apiClient.get<{ data: RfqSupplierQuote[] }>(endpoints.rfqs.quotes(rfqSupplierId)),
  createQuote: (rfqSupplierId: string, payload: RfqSupplierQuotePayload) =>
    apiClient.post<{ data: RfqSupplierQuote }>(endpoints.rfqs.quotes(rfqSupplierId), payload),
  updateQuote: (rfqSupplierId: string, quoteId: string, payload: Partial<RfqSupplierQuotePayload>) =>
    apiClient.put<{ data: RfqSupplierQuote }>(endpoints.rfqs.quoteDetail(rfqSupplierId, quoteId), payload),
  removeQuote: (rfqSupplierId: string, quoteId: string) => apiClient.delete<ApiMessage>(endpoints.rfqs.quoteDetail(rfqSupplierId, quoteId)),
  selectQuote: (rfqSupplierId: string, quoteId: string) => apiClient.post<{ data: RfqSupplierQuote }>(endpoints.rfqs.selectQuote(rfqSupplierId, quoteId), {}),
};

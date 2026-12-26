import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type {
  BlacklistSupplierPayload,
  Supplier,
  SupplierContact,
  SupplierContactPayload,
  SupplierFormValues,
  SupplierListFilters,
  VerifySupplierPayload,
} from "../types";

export const suppliersApi = {
  list: (filters: SupplierListFilters) => apiClient.get<ApiCollection<Supplier>>(`${endpoints.suppliers.base}${toQueryString(filters)}`),
  get: (id: string) => apiClient.get<{ data: Supplier }>(endpoints.suppliers.detail(id)),
  create: (payload: SupplierFormValues) => apiClient.post<{ data: Supplier }>(endpoints.suppliers.base, payload),
  update: (id: string, payload: Partial<SupplierFormValues>) => apiClient.put<{ data: Supplier }>(endpoints.suppliers.detail(id), payload),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.suppliers.detail(id)),
  verify: (id: string, payload: VerifySupplierPayload) => apiClient.post<{ data: Supplier }>(endpoints.suppliers.verify(id), payload),
  blacklist: (id: string, payload: BlacklistSupplierPayload) => apiClient.post<{ data: Supplier }>(endpoints.suppliers.blacklist(id), payload),

  contacts: (supplierId: string) => apiClient.get<{ data: SupplierContact[] }>(endpoints.suppliers.contacts(supplierId)),
  createContact: (supplierId: string, payload: SupplierContactPayload) =>
    apiClient.post<{ data: SupplierContact }>(endpoints.suppliers.contacts(supplierId), payload),
  updateContact: (supplierId: string, contactId: string, payload: Partial<SupplierContactPayload>) =>
    apiClient.put<{ data: SupplierContact }>(endpoints.suppliers.contactDetail(supplierId, contactId), payload),
  removeContact: (supplierId: string, contactId: string) => apiClient.delete<ApiMessage>(endpoints.suppliers.contactDetail(supplierId, contactId)),
};

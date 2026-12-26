import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage } from "@/types/api";
import type {
  BlacklistSupplierPayload,
  Supplier,
  SupplierBankAccount,
  SupplierBankAccountPayload,
  SupplierCommunicationLog,
  SupplierCommunicationLogPayload,
  SupplierContact,
  SupplierContactPayload,
  SupplierDocument,
  SupplierDocumentPayload,
  SupplierEvaluation,
  SupplierEvaluationPayload,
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

  bankAccounts: (supplierId: string) => apiClient.get<{ data: SupplierBankAccount[] }>(endpoints.suppliers.bankAccounts(supplierId)),
  createBankAccount: (supplierId: string, payload: SupplierBankAccountPayload) =>
    apiClient.post<{ data: SupplierBankAccount }>(endpoints.suppliers.bankAccounts(supplierId), payload),
  updateBankAccount: (supplierId: string, accountId: string, payload: Partial<SupplierBankAccountPayload>) =>
    apiClient.put<{ data: SupplierBankAccount }>(endpoints.suppliers.bankAccountDetail(supplierId, accountId), payload),
  removeBankAccount: (supplierId: string, accountId: string) =>
    apiClient.delete<ApiMessage>(endpoints.suppliers.bankAccountDetail(supplierId, accountId)),

  documents: (supplierId: string) => apiClient.get<{ data: SupplierDocument[] }>(endpoints.suppliers.documents(supplierId)),
  createDocument: (supplierId: string, payload: SupplierDocumentPayload) =>
    apiClient.post<{ data: SupplierDocument }>(endpoints.suppliers.documents(supplierId), payload),
  updateDocument: (supplierId: string, documentId: string, payload: Partial<SupplierDocumentPayload>) =>
    apiClient.put<{ data: SupplierDocument }>(endpoints.suppliers.documentDetail(supplierId, documentId), payload),
  removeDocument: (supplierId: string, documentId: string) => apiClient.delete<ApiMessage>(endpoints.suppliers.documentDetail(supplierId, documentId)),

  evaluations: (supplierId: string) => apiClient.get<{ data: SupplierEvaluation[] }>(endpoints.suppliers.evaluations(supplierId)),
  createEvaluation: (supplierId: string, payload: SupplierEvaluationPayload) =>
    apiClient.post<{ data: SupplierEvaluation }>(endpoints.suppliers.evaluations(supplierId), payload),
  updateEvaluation: (supplierId: string, evaluationId: string, payload: Partial<SupplierEvaluationPayload>) =>
    apiClient.put<{ data: SupplierEvaluation }>(endpoints.suppliers.evaluationDetail(supplierId, evaluationId), payload),
  removeEvaluation: (supplierId: string, evaluationId: string) =>
    apiClient.delete<ApiMessage>(endpoints.suppliers.evaluationDetail(supplierId, evaluationId)),

  communicationLogs: (supplierId: string) => apiClient.get<{ data: SupplierCommunicationLog[] }>(endpoints.suppliers.communicationLogs(supplierId)),
  createCommunicationLog: (supplierId: string, payload: SupplierCommunicationLogPayload) =>
    apiClient.post<{ data: SupplierCommunicationLog }>(endpoints.suppliers.communicationLogs(supplierId), payload),
  updateCommunicationLog: (supplierId: string, logId: string, payload: Partial<SupplierCommunicationLogPayload>) =>
    apiClient.put<{ data: SupplierCommunicationLog }>(endpoints.suppliers.communicationLogDetail(supplierId, logId), payload),
  removeCommunicationLog: (supplierId: string, logId: string) =>
    apiClient.delete<ApiMessage>(endpoints.suppliers.communicationLogDetail(supplierId, logId)),
};

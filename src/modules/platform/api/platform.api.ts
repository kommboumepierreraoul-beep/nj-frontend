import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage, ApiResource } from "@/types/api";
import type { AdminCurrency, CurrencyPayload } from "@/modules/company/types";
import type { OwnerSchema } from "../schemas/organization.schema";
import type { PlatformAccount, PlatformLog, PlatformOverview, ServiceStatus, SystemTrace } from "../types";

export const platformApi = {
  overview: () => apiClient.get<PlatformOverview>(endpoints.platform.overview),
  accounts: (filters: { page: number; search?: string; is_platform_admin?: 1 }) => apiClient.get<ApiCollection<PlatformAccount>>(`${endpoints.platform.accounts}${toQueryString(filters)}`),
  setAccountStatus: (id: string, isActive: boolean) => apiClient.put<ApiResource<PlatformAccount>>(endpoints.platform.accountStatus(id), { is_active: isActive }),
  inviteAdmin: (payload: OwnerSchema) => apiClient.post<ApiResource<PlatformAccount>>(endpoints.platform.admins, payload),
  services: () => apiClient.get<{ data: ServiceStatus[] }>(endpoints.platform.services),
  auditLogs: (filters: { page: number; per_page?: number }) => apiClient.get<ApiCollection<PlatformLog>>(`${endpoints.platform.auditLogs}${toQueryString(filters)}`),
  systemTraces: (page: number) => apiClient.get<ApiCollection<SystemTrace>>(`${endpoints.platform.systemTraces}${toQueryString({ page })}`),

  currencies: () => apiClient.get<{ data: AdminCurrency[] }>(endpoints.platform.currencies),
  createCurrency: (payload: CurrencyPayload) => apiClient.post<ApiResource<AdminCurrency>>(endpoints.platform.currencies, payload),
  updateCurrency: (id: string, payload: Partial<CurrencyPayload>) => apiClient.put<ApiResource<AdminCurrency>>(endpoints.platform.currencyDetail(id), payload),
  deleteCurrency: (id: string) => apiClient.delete<ApiMessage>(endpoints.platform.currencyDetail(id)),
};

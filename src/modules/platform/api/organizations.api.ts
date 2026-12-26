import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import type { ApiMessage, ApiResource } from "@/types/api";
import type { NewOrganizationSchema, OwnerSchema } from "../schemas/organization.schema";
import type { Organization, OrganizationDetail } from "../types";

export type OrganizationUpdate = Partial<Pick<Organization, "name" | "document_prefix" | "default_currency_id" | "status">>;

export const organizationsApi = {
  list: () => apiClient.get<{ data: Organization[] }>(endpoints.platform.organizations),
  detail: (id: string) => apiClient.get<ApiResource<OrganizationDetail>>(endpoints.platform.organizationDetail(id)),
  addOwner: (id: string, payload: OwnerSchema) => apiClient.post<ApiMessage>(endpoints.platform.organizationOwners(id), payload),
  create: (payload: NewOrganizationSchema) => apiClient.post<ApiResource<Organization>>(endpoints.platform.organizations, payload),
  update: (id: string, payload: OrganizationUpdate) => apiClient.put<ApiResource<Organization>>(endpoints.platform.organizationDetail(id), payload),
};

import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import type { ApiMessage, ApiResource } from "@/types/api";
import type { NewOrganizationSchema, OwnerSchema } from "../schemas/organization.schema";
import type { Organization, OrganizationDetail } from "../types";

export type OrganizationUpdate = Partial<Pick<Organization, "name" | "document_prefix" | "default_currency_id" | "whatsapp_sender_number" | "status">>;
export type NewOrganization = Omit<NewOrganizationSchema, "whatsapp_sender_number"> & Pick<Organization, "whatsapp_sender_number">;

export const organizationsApi = {
  list: () => apiClient.get<{ data: Organization[] }>(endpoints.platform.organizations),
  detail: (id: string) => apiClient.get<ApiResource<OrganizationDetail>>(endpoints.platform.organizationDetail(id)),
  addOwner: (id: string, payload: OwnerSchema) => apiClient.post<ApiMessage>(endpoints.platform.organizationOwners(id), payload),
  resendOwnerAccess: (id: string, email: string) => apiClient.post<ApiMessage>(endpoints.platform.organizationOwnerAccess(id), { email }),
  create: (payload: NewOrganization) => apiClient.post<ApiResource<Organization>>(endpoints.platform.organizations, payload),
  update: (id: string, payload: OrganizationUpdate) => apiClient.put<ApiResource<Organization>>(endpoints.platform.organizationDetail(id), payload),
};

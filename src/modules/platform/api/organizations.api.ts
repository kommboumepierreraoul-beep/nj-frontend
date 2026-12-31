import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import type { ApiMessage, ApiResource } from "@/types/api";
import type { NewOrganizationSchema, OwnerSchema } from "../schemas/organization.schema";
import type { Organization, OrganizationDetail } from "../types";

type LogoChange = { logo?: File | null; remove_logo?: boolean };
export type OrganizationUpdate = Partial<Pick<Organization, "name" | "document_prefix" | "default_currency_id" | "whatsapp_sender_number" | "status">> & LogoChange;
export type NewOrganization = Omit<NewOrganizationSchema, "whatsapp_sender_number"> & Pick<Organization, "whatsapp_sender_number"> & LogoChange;

/** Un fichier ne part qu'en formulaire ; un champ vide y vaut null côté API. */
function toFormData(values: object, method?: "PUT"): FormData {
  const form = new FormData();
  if (method) form.set("_method", method);
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) form.set(key, value instanceof File ? value : value === true ? "1" : String(value ?? ""));
  }
  return form;
}

export const organizationsApi = {
  list: () => apiClient.get<{ data: Organization[] }>(endpoints.platform.organizations),
  detail: (id: string) => apiClient.get<ApiResource<OrganizationDetail>>(endpoints.platform.organizationDetail(id)),
  addOwner: (id: string, payload: OwnerSchema) => apiClient.post<ApiMessage>(endpoints.platform.organizationOwners(id), payload),
  resendOwnerAccess: (id: string, email: string) => apiClient.post<ApiMessage>(endpoints.platform.organizationOwnerAccess(id), { email }),
  create: ({ logo, ...payload }: NewOrganization) => apiClient.postForm<ApiResource<Organization>>(endpoints.platform.organizations, toFormData({ ...payload, logo: logo ?? undefined })),
  update: (id: string, { logo, ...payload }: OrganizationUpdate) =>
    apiClient.postForm<ApiResource<Organization>>(endpoints.platform.organizationDetail(id), toFormData({ ...payload, logo: logo ?? undefined }, "PUT")),
};

import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection, ApiMessage, ApiResource } from "@/types/api";
import type { OrganizationRole } from "@/types/permissions";
import type { Invitation, InviteMemberPayload, Member, MemberListFilters } from "../types";

export const usersApi = {
  list: (filters: MemberListFilters) => apiClient.get<ApiCollection<Member>>(`${endpoints.users.base}${toQueryString(filters)}`),
  invite: (payload: InviteMemberPayload) => apiClient.post<ApiResource<Invitation>>(endpoints.users.base, payload),
  invitations: () => apiClient.get<{ data: Invitation[] }>(endpoints.users.invitations),
  cancelInvitation: (id: string) => apiClient.delete<ApiMessage>(endpoints.users.invitationDetail(id)),
  updateRole: (id: string, role: OrganizationRole) => apiClient.put<ApiResource<Member>>(endpoints.users.detail(id), { role }),
  updateStatus: (id: string, isActive: boolean) => apiClient.put<ApiResource<Member>>(endpoints.users.status(id), { is_active: isActive }),
  remove: (id: string) => apiClient.delete<ApiMessage>(endpoints.users.detail(id)),
  /** Le lien d'invitation est celui du mot de passe oublié : pas de route dédiée. */
  resendInvitation: (email: string) => apiClient.post<ApiMessage>(endpoints.auth.forgotPassword, { email }, { skipAuth: true }),
};

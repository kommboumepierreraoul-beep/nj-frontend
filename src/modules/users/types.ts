import type { OrganizationRole } from "@/types/permissions";

/** Membre de l'organisation active (`MemberResource` côté backend). */
export interface Member {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: OrganizationRole;
  is_active: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
  joined_at: string | null;
}

export interface MemberListFilters {
  search?: string;
  role?: OrganizationRole;
  is_active?: boolean;
  page?: number;
  per_page?: number;
}

export interface InviteMemberPayload {
  full_name: string;
  email: string;
  role: OrganizationRole;
}

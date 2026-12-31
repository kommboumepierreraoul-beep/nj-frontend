import type { OrganizationRole } from "@/types/permissions";

export interface AuthOrganization {
  id: string;
  name: string;
  /** Lien qui expire ; absent d'une session enregistrée avant les logos. */
  logo_url?: string | null;
  default_currency_id: string | null;
  /** Début des références (KM) ; absent d'une session enregistrée avant les références automatiques. */
  document_prefix?: string;
  /** Fin de l'essai ; null pour une vraie organisation, absent d'une session enregistrée avant les essais. */
  demo_expires_at?: string | null;
  role: OrganizationRole;
  /** Codes `module.action`. */
  permissions: string[];
}

/** Reflète `UserResource::toArray()` côté backend. */
export interface ApiUser {
  id: string;
  full_name: string;
  name: string;
  email: string;
  google_id: string | null;
  avatar_url: string | null;
  is_active: boolean;
  is_platform_admin: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
  organizations: AuthOrganization[];
  created_at: string;
  updated_at: string;
}

/** Utilisateur tel que gardé en session : ses droits sont ceux de l'organisation active. */
export interface AuthUser extends ApiUser {
  organization: AuthOrganization | null;
}

export interface LoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

/** Forme commune à la réponse de POST /auth/login et POST /auth/google/callback. */
export interface AuthSessionResponse {
  message: string;
  user: ApiUser;
  access_token: string;
  token_type: string;
}

export interface GoogleRedirectResponse {
  url: string;
  state: string;
}

export interface GoogleCallbackPayload {
  code: string;
  state: string;
  device_name?: string;
}

/** Une entrée de GET /auth/invitations. */
export interface ReceivedInvitation {
  id: string;
  organization: { id: string; name: string };
  role: OrganizationRole;
  invited_at: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

/** Une entrée de GET /auth/sessions (page "Sécurité & sessions", B2). */
export interface SessionItem {
  id: string;
  name: string;
  is_current: boolean;
  last_used_at: string | null;
  ip_address: string | null;
  expires_at: string | null;
  created_at: string;
}

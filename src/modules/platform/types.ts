import type { Invitation, Member } from "@/modules/users/types";
import type { OrganizationRole } from "@/types/permissions";

export type OrganizationStatus = "ACTIVE" | "SUSPENDUE";

export interface Organization {
  id: string;
  name: string;
  document_prefix: string;
  default_currency_id: string;
  default_currency_code: string | null;
  /** Numéro d'envoi WhatsApp, chiffres seuls avec l'indicatif ; sans lui, l'envoi est refusé. */
  whatsapp_sender_number: string | null;
  /** Logo de l'entreprise, aussi sur ses documents. */
  logo_url: string | null;
  status: OrganizationStatus;
  members_count: number;
  /** Propriétaires actifs ; à 0, personne ne peut gérer l'organisation. */
  owners_count: number;
  last_login_at: string | null;
  /** Commandes créées sur 30 jours. */
  recent_orders_count: number;
  created_at: string;
}

export interface OrganizationDetail extends Organization {
  members: Member[];
  invitations: Invitation[];
  usage: Record<"clients" | "suppliers" | "products" | "sales_orders", number>;
}

export interface PlatformOverview {
  accounts: { total: number; active: number };
  orders: { date: string; count: number }[];
}

export interface PlatformAccount {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_active: boolean;
  is_platform_admin: boolean;
  last_login_at: string | null;
  created_at: string;
  organizations: { id: string; name: string; role: OrganizationRole }[];
}

export interface ServiceStatus {
  key: "email" | "whatsapp" | "google" | "jobs" | "debug";
  ok: boolean;
}

interface LogPerson {
  id: string;
  full_name: string;
  email: string;
}

export interface PlatformLog {
  id: string;
  action: string;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  ip_address: string | null;
  actor: LogPerson | null;
  created_at: string;
}

export interface SystemTrace {
  id: string;
  event: string;
  email_attempted: string | null;
  ip_address: string | null;
  user: LogPerson | null;
  created_at: string;
}

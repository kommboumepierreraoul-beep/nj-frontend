import type { BadgeProps } from "@/components/ui/badge";
import type { OrganizationRole } from "@/types/permissions";
import { translate } from "@/i18n/translate";

export const ROLE_LABELS: Record<OrganizationRole, string> = {
  get PROPRIETAIRE() { return translate("badge.users.role.PROPRIETAIRE"); },
  get GESTIONNAIRE() { return translate("badge.users.role.GESTIONNAIRE"); },
  get LECTURE() { return translate("badge.users.role.LECTURE"); },
};

export const ROLE_TONES: Record<OrganizationRole, NonNullable<BadgeProps["tone"]>> = {
  PROPRIETAIRE: "accent",
  GESTIONNAIRE: "neutral",
  LECTURE: "neutral",
};

export function statusLabel(isActive: boolean): string {
  return isActive ? translate("value.active") : translate("value.inactive");
}

export function statusTone(isActive: boolean): NonNullable<BadgeProps["tone"]> {
  return isActive ? "success" : "destructive";
}

/** § 7 « Badge « Mot de passe à changer » » — point orange discret plutôt qu'un badge pleine largeur, réservé aux comptes jamais connectés. */
export const PASSWORD_PENDING_LABEL = translate("tooltip.pwChangePending");

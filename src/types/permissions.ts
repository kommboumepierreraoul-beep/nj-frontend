/** Rôle d'un membre dans une organisation (enum `OrganizationRole` et config/permissions.php côté backend). */
export type OrganizationRole = "PROPRIETAIRE" | "GESTIONNAIRE" | "LECTURE";

export const ORGANIZATION_ROLES: OrganizationRole[] = ["PROPRIETAIRE", "GESTIONNAIRE", "LECTURE"];

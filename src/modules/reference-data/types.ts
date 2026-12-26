/**
 * Référentiels transverses réutilisés par plusieurs modules (Clients,
 * Fournisseurs, Commandes, Produits) : pays, devises, étiquettes libres.
 * Pas de page de gestion dédiée pour pays/devises dans le plan du site (§ 3) —
 * uniquement des sélecteurs en lecture ; Tags a sa propre page côté module
 * Produits (`spec_pages_produits.md` § 6) mais le référentiel est partagé.
 */
export interface Country {
  id: string;
  name: string;
  iso_code: string;
}

export interface Currency {
  id: string;
  code: string;
  name: string;
  is_default: boolean;
  /** Dernier taux connu vers le XAF ; null si aucun relevé. */
  latest_rate_to_xaf?: string | null;
}

/** Sélecteur "unité de mesure" (Doc/design_system_maquette_complete.md § 5.10, domaine Catalogue) — pas de page de gestion dédiée dans le plan du site, lecture seule ici. */
export interface Unit {
  id: string;
  name: string;
  code: string;
}

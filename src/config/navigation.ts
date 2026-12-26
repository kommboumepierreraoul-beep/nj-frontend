import type { AuthUser } from "@/modules/auth/types";
import { hasPermission } from "@/lib/auth/permissions";
import { translate } from "@/i18n/translate";
import { routes } from "./routes";

/**
 * Sous-entrée d'un module (flyout en barre réduite, liste indentée en barre
 * déployée — voir NJ Global Trade Dashboard.dc.html lignes 322-338).
 *
 * `href: null` = le template prévoit cette entrée mais aucune des 44 pages du
 * plan du site ne lui correspond (point de cadrage ouvert, voir
 * Doc/frontend_architecture_structure.md). L'entrée reste visible pour
 * respecter le template fourni, mais AppSidebar la rend inerte (survol atténué,
 * clic → toast) plutôt que de pointer vers une route inventée.
 */
export interface NavChild {
  label: string;
  /** Clé i18n (src/i18n/messages.ts) — `label` reste le repli français. */
  labelKey?: string;
  href: string | null;
  permissions?: string[];
}

export interface NavItem {
  label: string;
  labelKey?: string;
  /** Clé résolue vers un composant lucide-react par src/config/nav-icons.tsx. */
  icon: string;
  /** Route directe si l'entrée n'a pas de sous-menu. */
  href?: string | null;
  children?: NavChild[];
  /** Un seul des codes suffit (OR) — reflète les paires view/manage du plan du site § 3. */
  permissions?: string[];
}

export interface NavGroup {
  label: string;
  labelKey?: string;
  items: NavItem[];
}

/** Aussi affiché en onglets en haut des pages de paramètres. */
export const settingsNavItem: NavItem = {
  label: "Paramètres",
  labelKey: "nav.settings",
  icon: "settings",
  permissions: ["company_settings.view"],
  children: [
    { label: "Entreprise", labelKey: "nav.settings.company", href: routes.settings.company },
    { label: "Commissions", labelKey: "nav.settings.commissions", href: routes.settings.commissions, permissions: ["commission_rules.view"] },
    { label: "Tarifs de transport", labelKey: "nav.settings.shippingRates", href: routes.settings.shippingRates, permissions: ["shipping_rates.view"] },
  ],
};

/** Menu de l'espace super admin : aucun écran d'une organisation n'y figure. */
export const platformSettingsNavItem: NavItem = {
  label: "Paramètres",
  labelKey: "nav.settings",
  icon: "settings",
  href: null,
  children: [
    { label: "Administrateurs", labelKey: "nav.platformAdmins", href: routes.platform.settings },
    { label: "Devises", labelKey: "nav.currencies", href: routes.platform.currencies },
    { label: "État des services", labelKey: "nav.services", href: routes.platform.services },
  ],
};

export const platformNavigation: NavGroup[] = [
  {
    label: "Plateforme",
    labelKey: "nav.group.platform",
    items: [
      { label: "Organisations", labelKey: "nav.organizations", icon: "domain", href: routes.platform.organizations },
      { label: "Comptes", labelKey: "nav.accounts", icon: "groups", href: routes.platform.accounts },
      { label: "Journal", labelKey: "nav.platformLog", icon: "description", href: routes.platform.log },
      platformSettingsNavItem,
    ],
  },
  {
    label: "Mon espace",
    labelKey: "nav.group.monEspace",
    items: [
      { label: "Mon compte", labelKey: "nav.account", icon: "account_circle", href: routes.account.profile },
      { label: "Sécurité & sessions", labelKey: "nav.account.security", icon: "admin_panel_settings", href: routes.account.security },
    ],
  },
];

/**
 * Structure calquée sur `navGroups()` de NJ Global Trade Dashboard.dc.html
 * (lignes 915-943) : mêmes groupes, mêmes libellés, mêmes icônes, mêmes
 * sous-entrées, dans le même ordre. Chaque sous-entrée est reliée à sa route
 * réelle dans src/config/routes.ts quand elle existe ; `null` sinon (voir
 * NavChild ci-dessus). Deux choix d'association méritent d'être tracés :
 *
 * - Clients → « Provenances » est relié à `routes.clients.categories` (aucun
 *   nom de route plus proche n'existe) ; à corriger si "provenance" recouvre
 *   en réalité une autre notion côté backend.
 * - Paramètres → les 6 sous-domaines du template (Entreprise, Commercial,
 *   Clients, Catalogue, Documents, Accès) pointent tous vers le même
 *   `routes.settings.hub`, faute de filtrage par domaine côté page (module
 *   Paramètres pas encore construit) — pas d'URL inventée par domaine.
 */
export const navigation: NavGroup[] = [
  {
    label: "Gestion",
    labelKey: "nav.group.gestion",
    items: [
      { label: "Commandes", labelKey: "nav.salesOrders", icon: "shopping_cart", href: routes.salesOrders.list, permissions: ["sales_orders.view"] },
      {
        label: "Clients",
        labelKey: "nav.clients",
        icon: "groups",
        permissions: ["clients.view"],
        children: [
          { label: "Clients", labelKey: "nav.clients.list", href: routes.clients.list },
          { label: "Provenances", labelKey: "nav.clients.provenances", href: routes.clients.categories },
          { label: "Canaux", labelKey: "nav.clients.channels", href: routes.clients.contactChannels },
        ],
      },
      { label: "Fournisseurs", labelKey: "nav.suppliers", icon: "local_shipping", href: routes.suppliers.list, permissions: ["suppliers.view"] },
      {
        label: "Produits",
        labelKey: "nav.products",
        icon: "inventory_2",
        permissions: ["products.view"],
        children: [
          { label: "Catalogue", labelKey: "nav.products.catalog", href: routes.products.list },
          { label: "Catégories", labelKey: "nav.products.categories", href: routes.products.categories },
        ],
      },
    ],
  },
  {
    label: "Finances",
    labelKey: "nav.group.finances",
    items: [
      { label: "Paiements", labelKey: "nav.payments", icon: "credit_card", href: routes.payments.registry, permissions: ["sales_orders.view"] },
      { label: "Factures", labelKey: "nav.invoices", icon: "receipt_long", href: routes.invoices.registry, permissions: ["invoices.view"] },
    ],
  },
  {
    label: "Administration",
    labelKey: "nav.group.administration",
    items: [
      settingsNavItem,
      { label: "Membres", labelKey: "nav.members", icon: "admin_panel_settings", href: routes.users.list, permissions: ["users.view"] },
      { label: "Journal d'activité", labelKey: "nav.auditLog", icon: "description", href: routes.audit.log, permissions: ["audit_logs.view"] },
    ],
  },
  {
    label: "Mon espace",
    labelKey: "nav.group.monEspace",
    items: [
      {
        label: "Mon espace",
        labelKey: "nav.myspace",
        icon: "account_circle",
        children: [
          { label: "Centre de notifications", labelKey: "nav.notifications.center", href: routes.notifications.list },
          { label: "Mon compte", labelKey: "nav.account", href: routes.account.profile },
          { label: "Sécurité & sessions", labelKey: "nav.account.security", href: routes.account.security },
        ],
      },
    ],
  },
];

/** Libellé d'entrée de navigation dans la locale active (repli sur `label` français). */
export function navLabel(entry: { label: string; labelKey?: string }): string {
  return entry.labelKey ? translate(entry.labelKey) : entry.label;
}

export function isNavItemVisible(item: NavItem | NavChild, user: AuthUser | null): boolean {
  if (item.permissions && !item.permissions.some((code) => hasPermission(user, code))) return false;
  return true;
}

/** Sous-entrées visibles d'un module, en respectant leurs propres rôles/permissions. */
export function getVisibleChildren(item: NavItem, user: AuthUser | null): NavChild[] {
  return (item.children ?? []).filter((child) => isNavItemVisible(child, user));
}

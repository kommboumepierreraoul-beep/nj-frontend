"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Banknote,
  Building2,
  Lock,
  Megaphone,
  Paperclip,
  Percent,
  Plane,
  Ruler,
  Tag,
  Tags,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/data-display/page-header";
import { InfoBanner } from "@/components/data-display/info-banner";
import { useAuthStore } from "@/stores/auth.store";
import { hasAnyPermission } from "@/lib/auth/permissions";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

interface HubItem {
  label: string;
  hint: string;
  icon: LucideIcon;
  href: string;
  permissions?: string[];
}

interface HubDomain {
  key: string;
  title: string;
  description: string;
  items: HubItem[];
}

/**
 * Doc/design_system_maquette_complete.md § 5.10 « Paramètres (hub transverse) » —
 * page unique regroupant les six domaines de configuration du tableau § 5.10.
 * Chaque domaine reprend exactement les sections listées dans ce tableau ;
 * seul ajout : « Tags produits » dans Catalogue, référentiel déjà construit
 * (routes.products.tags) et absent du tableau par omission plutôt que par
 * exclusion volontaire — il a sa place naturelle ici au même titre que
 * Catégories/Attributs.
 */
const buildDomains = (): HubDomain[] => [
  {
    key: "entreprise",
    title: translate("t.entreprise"),
    description: translate("t.identiteDeLEntrepriseMoyensDePaiementDevises"),
    items: [
      { label: translate("page.company.identitySection"), icon: Building2, hint: translate("t.informationsReprisesEnEnTeteDeTousLesDocumentsPdfP"), href: routes.settings.company, permissions: ["company_settings.view", "company_settings.manage"] },
      { label: translate("section.paymentMethods"), icon: Wallet, hint: translate("t.comptesDeReglementImprimesAuBasDesProformasEtFactu2"), href: `${routes.settings.company}#moyens-de-paiement`, permissions: ["company_settings.view", "company_settings.manage"] },
      { label: translate("nav.currencies"), icon: Banknote, hint: translate("t.devisesProposeesDansLesFormulairesDeCommandeDePaie"), href: `${routes.settings.company}#devises`, permissions: ["company_settings.view", "company_settings.manage"] },
    ],
  },
  {
    key: "commercial",
    title: translate("nav.settings.commercial"),
    description: translate("t.baremesEtSeuilsAppliquesAuxCommandesEtALeurSuivi"),
    items: [
      { label: translate("guide.p.baremeDeCommission"), icon: Percent, hint: translate("t.paliersEvaluesDansLOrdreALaCreationDUneCommandeLaC"), href: routes.settings.commissions, permissions: ["commission_rules.view"] },
      { label: translate("nav.settings.shippingRates"), icon: Plane, hint: translate("t.grilleAerienneEtMaritimeUtiliseePourLEstimationLog"), href: routes.settings.shippingRates, permissions: ["shipping_rates.view"] },
    ],
  },
  {
    key: "clients",
    title: "Clients",
    description: translate("t.referentielsUtilisesSurLesFichesEtFiltresClients"),
    items: [
      { label: translate("t.categoriesClientsProvenances"), icon: Award, hint: translate("t.segmentationDuPortefeuilleUtiliseeDansLesFiltresEt"), href: routes.clients.categories, permissions: ["clients.view", "clients.manage"] },
      { label: translate("t.canauxDeContact"), icon: Megaphone, hint: translate("t.commentLeClientEstEntreEnRelationAvecNjGlobalTrade"), href: routes.clients.contactChannels, permissions: ["clients.view", "clients.manage"] },
    ],
  },
  {
    key: "catalogue",
    title: translate("dashboard.panel.catalogue.title"),
    description: translate("t.referentielsUtilisesSurLesFichesEtVariantesProduit"),
    items: [
      { label: translate("t.categoriesProduits"), icon: Tags, hint: translate("t.arborescenceDuCatalogueRepriseDansLesFichesEtLesFilt"), href: routes.products.categories, permissions: ["products.view", "products.manage"] },
    ],
  },
];

export default function SettingsHubPage() {
  const user = useAuthStore((state) => state.user);

  const isItemVisible = (item: HubItem) => {
    if (item.permissions && !hasAnyPermission(user, item.permissions)) return false;
    return true;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: translate("t.tableauDeBord"), href: routes.dashboard.home }, { label: translate("nav.settings") }]}
        title={translate("page.settings.title")}
        description={translate("page.settings.desc")}
      />

      <InfoBanner>
        {translate("t.deuxReglesValentPartoutDesactiverConserveLHistorique")}
      </InfoBanner>

      <div className="space-y-8">
        {buildDomains().map((domain) => {
          const visibleItems = domain.items.filter(isItemVisible);
          if (visibleItems.length === 0) return null;

          return (
            <section key={domain.key} className="space-y-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{domain.title}</h2>
                <p className="text-xs text-text-tertiary sm:text-right">{domain.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group flex items-start gap-3.5 rounded-[14px] border border-border bg-surface p-[18px] transition-colors hover:border-accent"
                  >
                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] bg-accent-bg">
                      <item.icon className="h-5 w-5 text-link" />
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="block text-[14.5px] font-bold text-foreground">{item.label}</span>
                      <span className="block text-xs leading-[1.5] text-text-tertiary text-pretty">{item.hint}</span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 flex-none text-text-quaternary group-hover:text-link" />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

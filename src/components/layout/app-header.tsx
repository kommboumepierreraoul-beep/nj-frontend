"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, HelpCircle, LogOut, Menu, Moon, Search, ShieldCheck, Sparkles, Sun, X } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { useLocale, useT } from "@/i18n";
import { useLogout } from "@/modules/auth/hooks/use-logout";
import { useHasUnseenWhatsNew } from "@/components/onboarding/whats-new-modal";
import { NotificationBell } from "@/modules/notifications/components/notification-bell";
import { Avatar } from "@/components/data-display/avatar";
import { InfoItem } from "@/components/data-display/summary-card";
import { ROLE_LABELS, statusLabel } from "@/modules/users/badges";
import { OrganizationSwitcher } from "@/modules/auth/components/organization-switcher";
import { formatDateTime } from "@/lib/format";
import { routes } from "@/config/routes";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { translate } from "@/i18n/translate";

function shortName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];
  return parts.length > 1 && first && last ? `${first.charAt(0)}. ${last}` : name;
}

const SEARCH_SHORTCUT = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";

interface AppHeaderProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenGuide: () => void;
  onOpenWhatsNew: () => void;
}

/**
 * En-tête calqué sur NJ Global Trade Dashboard.dc.html (lignes 44-77 pour le
 * markup, 126-180 pour la modale de profil). Recherche globale (⌘K) et Guide
 * (⌘/) sont de vrais composants (voir global-search-dialog.tsx,
 * guide-panel.tsx), montés par AppShell — au même titre que les
 * notifications (icône cloche, vrai composant du module Notifications,
 * Doc/spec_pages_notifications.md § 1). La bascule de thème clair/sombre est
 * active (Doc/theme_sombre_addendum.md) : `useUiStore.toggleTheme()` pose la
 * classe `dark` sur <html> et persiste le choix. Le sélecteur de langue FR/EN
 * s'appuie sur la couche i18n maison (`src/i18n/`).
 * La modale de profil ne garde que les champs réels de `UserResource` (le
 * template en propose d'autres — fonction, téléphone, préférences de
 * notification — qui n'existent pas côté API, voir
 * Doc/frontend_architecture_structure.md) et renvoie vers les pages « Mon
 * compte » (/account/profile, /account/security) pour toute modification.
 * Icônes lucide-react (sur demande explicite) ; bouton de menu mobile ajouté
 * pour la version responsive (absent du template, mockup desktop fixe).
 */
export function AppHeader({ onOpenMobileMenu, onOpenSearch, onOpenGuide, onOpenWhatsNew }: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const router = useRouter();
  const t = useT();
  const { locale, setLocale } = useLocale();
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const hasUnseenWhatsNew = useHasUnseenWhatsNew();
  const [profileOpen, setProfileOpen] = useState(false);

  const fullName = user?.full_name || user?.name || "Utilisateur";
  const isPlatform = user?.is_platform_admin ?? false;
  const roleLabel = isPlatform ? t("platform.role") : user?.organization ? ROLE_LABELS[user.organization.role] : "";

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[68px] min-w-0 shrink-0 items-center gap-3 overflow-hidden border-b border-border bg-surface px-4 md:gap-6 md:px-6">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          title={t("header.openMenu")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-foreground hover:bg-background md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {isPlatform ? (
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-foreground">{t("platform.space")}</span>
        ) : (
        <div className="relative flex min-w-0 flex-1 items-center md:max-w-[460px]">
          <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-text-quaternary" />
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-[42px] w-full items-center justify-between gap-3 rounded-[10px] border-[1.5px] border-border bg-surface pl-10 pr-2 text-left text-[13.5px] text-text-quaternary hover:border-accent"
          >
            <span className="min-w-0 truncate">
              {t("header.searchShort")}
            </span>
            <kbd className="hidden h-6 shrink-0 items-center whitespace-nowrap rounded-[6px] border border-border bg-background px-2 font-sans text-[11px] font-medium text-text-tertiary sm:flex">
              {SEARCH_SHORTCUT}
            </kbd>
          </button>
        </div>
        )}

        <OrganizationSwitcher className="hidden lg:flex" />

        <div className="ml-auto flex min-w-0 flex-none items-center gap-2 md:gap-2.5">
          <div className="hidden h-10 shrink-0 items-center gap-1 rounded-full border border-sidebar-border bg-sidebar p-1 sm:flex">
            {isPlatform ? null : (
            <>
            <NotificationBell />
            <button
              type="button"
              onClick={onOpenWhatsNew}
              title={t("whatsNew.badge")}
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-sidebar-label hover:bg-sidebar-hover"
            >
              <Sparkles className="h-[18px] w-[18px]" />
              {hasUnseenWhatsNew ? (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-sidebar" />
              ) : null}
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              title={t("header.guide")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-sidebar-label hover:bg-sidebar-hover"
            >
              <HelpCircle className="h-[19px] w-[19px]" />
            </button>
            </>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              title={t("header.theme")}
              aria-pressed={theme === "dark"}
              className="flex h-8 w-8 items-center justify-center rounded-full text-sidebar-label hover:bg-sidebar-hover"
            >
              {theme === "dark" ? <Sun className="h-[19px] w-[19px]" /> : <Moon className="h-[19px] w-[19px]" />}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
              title={t("header.language")}
              className="hidden h-8 items-center rounded-full bg-sidebar-hover px-3 text-[11.5px] font-semibold tracking-[0.04em] text-sidebar-label hover:text-accent sm:flex"
            >
              {locale.toUpperCase()}
            </button>
          </div>

          {/* Voyant de notifications toujours visible : la pastille de contrôles
              ci-dessus est masquée sous `sm`, donc la cloche y est reprise en
              autonome pour rester accessible sur mobile. */}
          {isPlatform ? null : <NotificationBell tone="plain" className="sm:hidden" />}

          <button
            type="button"
            onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
            title={t("header.language")}
            aria-label={t("header.language")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[11px] font-bold tracking-[0.04em] text-foreground hover:bg-background sm:hidden"
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title={t("header.profile")}
            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full py-0 pl-0.5 pr-1.5 hover:bg-background sm:gap-2.5 sm:pr-2.5"
          >
            <Avatar name={fullName} src={user?.avatar_url} size={36} />
            <span className="hidden min-w-0 max-w-[130px] flex-col gap-[1px] overflow-hidden text-left sm:flex">
              <span className="truncate text-[12.5px] font-semibold leading-[1.2] text-foreground">
                {shortName(fullName)}
              </span>
              <span className="truncate text-[10px] font-semibold tracking-[0.1em] text-text-tertiary uppercase">
                {roleLabel}
              </span>
            </span>
            <ChevronDown className="hidden h-[18px] w-[18px] shrink-0 text-text-quaternary sm:block" />
          </button>
        </div>
      </header>

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        {/* Modale « Gérer mon profil » calquée sur NJ Global Trade Dashboard.dc.html
            lignes 126-180 : panneau 660px, en-tête avatar/nom/rôle, corps en grille
            2 colonnes, carte de bascule de thème, pied avec « Se déconnecter » à gauche. */}
        <DialogContent className="max-w-[calc(100vw-2rem)] rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.3)] sm:max-w-[660px]">
          <DialogTitle className="sr-only">{translate("header.profile")}</DialogTitle>
          <DialogDescription className="sr-only">
            {translate("t.coordonneesDeVotreCompteThemeDeLInterfaceEtDeconnexi")}
          </DialogDescription>

          <div className="flex flex-wrap items-center gap-[15px] border-b border-border px-5 py-[22px] sm:px-[26px]">
            <Avatar name={fullName} src={user?.avatar_url} size={54} />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <div className="truncate text-[18px] font-bold tracking-[-0.015em] text-foreground">{fullName}</div>
              <div className="truncate text-[12.5px] text-text-tertiary">{user?.email}</div>
            </div>
            <span className="flex h-[26px] shrink-0 items-center rounded-full bg-accent-bg px-[11px] text-[11.5px] font-semibold text-link">
              {roleLabel}
            </span>
            <DialogClose
              aria-label={translate("action.close")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-background text-muted-foreground hover:bg-border hover:text-foreground"
            >
              <X className="h-[19px] w-[19px]" />
            </DialogClose>
          </div>

          <div className="flex flex-col gap-5 px-5 py-[22px] sm:px-[26px]">
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {user?.organization ? <InfoItem label={translate("t.organisationActive")} value={<OrganizationSwitcher className="lg:hidden" plainClassName="hidden lg:block" />} /> : null}
              <InfoItem label={translate("col.status")} value={statusLabel(user?.is_active ?? false)} />
              <InfoItem label={translate("t.methodeDeConnexion")} value={translate(user?.google_id ? "t.googleOuMotDePasse" : "field.motDePasseSimple")} />
              <InfoItem label={translate("t.derniereConnexion")} value={user?.last_login_at ? formatDateTime(user.last_login_at) : null} />
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-3 rounded-[11px] border border-border bg-surface-subtle px-4 py-[14px] text-left hover:border-foreground"
            >
              {theme === "dark" ? <Sun className="h-5 w-5 shrink-0 text-muted-foreground" /> : <Moon className="h-5 w-5 shrink-0 text-muted-foreground" />}
              <span className="min-w-0 flex-1 text-[12.5px] font-medium text-foreground">
                {translate("t.themeDeLInterface")} {theme === "dark" ? translate("t.sombre") : translate("t.clair")}
              </span>
              <span className="shrink-0 text-[12px] font-semibold text-link">{translate("t.basculer")}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border px-5 py-4 sm:px-[26px]">
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex h-[42px] items-center gap-2 rounded-[10px] border-[1.5px] border-destructive/30 bg-surface pl-3 pr-4 text-[13px] font-semibold text-destructive hover:bg-destructive-bg disabled:opacity-50"
            >
              <LogOut className="h-[19px] w-[19px]" />{t("header.logout")}</button>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  router.push(routes.account.security);
                }}
                className="flex h-[42px] items-center gap-1.5 rounded-[10px] border-[1.5px] border-border bg-surface px-4 text-[13px] font-semibold text-muted-foreground hover:border-foreground hover:text-foreground"
              >
                <ShieldCheck className="h-[15px] w-[15px]" />
                {translate("nav.account.security")}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

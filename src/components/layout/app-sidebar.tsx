"use client";

import { createElement, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LayoutDashboard, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import {
  navigation,
  platformNavigation,
  navLabel,
  isNavItemVisible,
  getVisibleChildren,
  type NavItem,
  type NavChild,
} from "@/config/navigation";
import { getNavIcon } from "@/config/nav-icons";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { useUnreadCount } from "@/modules/notifications/hooks/use-unread-count";
import { routes } from "@/config/routes";
import { homeRoute } from "@/config/space";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

interface AppSidebarProps {
  /** Tiroir mobile ouvert (< md) — la sidebar est fixe au-delà, voir AppShell. */
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/**
 * Barre latérale calquée sur NJ Global Trade Dashboard.dc.html (lignes
 * 283-344 pour le markup, 915-943 pour les groupes, 1526-1542 pour la
 * logique de largeur/bascule). Deux ajouts par rapport au template d'origine
 * (mockup desktop fixe, non responsive) :
 *
 * - en dessous du breakpoint `md`, la sidebar devient un tiroir plein écran
 *   (252px, recouvrement + fond assombri) plutôt que de pousser le contenu ;
 * - les icônes Material Symbols du template sont remplacées par leurs
 *   équivalents lucide-react (voir src/config/nav-icons.tsx), sur demande
 *   explicite.
 */
export function AppSidebar({ mobileOpen, onCloseMobile }: AppSidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const unreadCount = useUnreadCount().data ?? 0;
  const [openLabels, setOpenLabels] = useState<Record<string, boolean>>({});
  const asideRef = useRef<HTMLElement>(null);
  const isPlatform = user?.is_platform_admin ?? false;
  const home = homeRoute(isPlatform);

  // Sur mobile le tiroir est toujours déployé : seul le bureau a un rail réduit à bulles.
  const rail = collapsed && !mobileOpen;

  // Une bulle du rail se ferme au clic ailleurs et avec Échap, sinon elle couvre la page.
  useEffect(() => {
    if (!rail) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !asideRef.current?.contains(event.target as Node)) setOpenLabels({});
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [rail]);

  const groups = (isPlatform ? platformNavigation : navigation)
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => isNavItemVisible(item, user))
        .map((item) => ({ item, children: getVisibleChildren(item, user) }))
        .filter(({ item, children }) => item.href || children.length > 0),
    }))
    .filter((group) => group.items.length > 0);

  // L'entrée la plus précise l'emporte : /clients/categories n'allume pas aussi /clients.
  const activeHref = groups
    .flatMap((group) => group.items.flatMap(({ item, children }) => [item.href, ...children.map((child) => child.href)]))
    .filter((href): href is string => !!href && (pathname === href || pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  const onNavigate = () => {
    onCloseMobile();
    if (rail) setOpenLabels({});
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#111111]/55 md:hidden"
          style={{ animation: "njFade 140ms ease" }}
          onClick={onCloseMobile}
        />
      )}

      <aside
        ref={asideRef}
        className={cn(
          "fixed left-0 top-0 z-40 flex h-dvh w-[252px] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 md:translate-x-0 md:transition-[width]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "md:w-[76px] md:overflow-visible" : "md:w-[252px] md:overflow-hidden",
        )}
      >
        <div className="flex h-[68px] shrink-0 items-center gap-2.5 border-b border-sidebar-border px-3">
          <Link href={home} onClick={onNavigate} className={cn("flex min-w-0 flex-1 items-center rounded-[10px] px-2", FOCUS, collapsed && "md:hidden")}>
            {/* Le menu de l'application est sombre dans les deux thèmes, celui de la plateforme non. */}
            {user?.organization && !isPlatform ? <OrganizationBrand key={user.organization.id} name={user.organization.name} logoUrl={user.organization.logo_url} /> : <BrandLogo onDark className="h-11" />}
          </Link>

          <button
            type="button"
            onClick={() => {
              setOpenLabels({});
              toggleSidebar();
            }}
            title={collapsed ? translate("t.deployerLeMenu") : translate("guide.nav.collapse.label")}
            aria-expanded={!collapsed}
            className={cn("hidden h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-sidebar-icon hover:bg-sidebar-hover hover:text-sidebar-label md:flex", FOCUS, collapsed && "mx-auto")}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            title={translate("t.fermerLeMenu")}
            className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-sidebar-hover text-sidebar-label md:hidden", FOCUS)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label={translate("t.menuPrincipal")} className={cn("flex flex-1 flex-col gap-[22px] overflow-y-auto px-3 py-[18px]", collapsed && "md:overflow-visible")}>
          <Link href={home} onClick={onNavigate} title={rail ? translate(isPlatform ? "nav.overview" : "page.dashboard.title") : undefined} aria-current={pathname === home ? "page" : undefined} className={rowClass(pathname === home, pathname === home)}>
            <LayoutDashboard className={iconClass(pathname === home)} />
            <span className={cn("truncate", collapsed && "md:hidden")}>{translate(isPlatform ? "nav.overview" : "page.dashboard.title")}</span>
          </Link>

          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-0.5">
              <p className={cn("whitespace-nowrap px-3 pb-2 text-[10px] font-semibold tracking-[0.14em] text-sidebar-inline-child uppercase", collapsed && "md:hidden")}>{navLabel(group)}</p>
              {group.items.map(({ item, children }) => (
                <SidebarItem
                  key={item.label}
                  item={item}
                  rail={rail}
                  // Déployé, le module de la page affichée est ouvert d'office.
                  open={openLabels[item.label] ?? (!rail && children.some((child) => child.href === activeHref))}
                  visibleChildren={children}
                  unreadCount={unreadCount}
                  activeHref={activeHref}
                  onToggle={(open) => setOpenLabels((previous) => (rail ? { [item.label]: open } : { ...previous, [item.label]: open }))}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const rowClass = (selected: boolean, active: boolean) =>
  cn(
    "flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[13.5px] transition-colors",
    FOCUS,
    active ? "font-semibold text-accent" : "font-medium text-sidebar-label",
    selected ? "bg-accent/[0.12]" : "hover:bg-sidebar-hover",
  );

const iconClass = (active: boolean) => cn("h-5 w-5 shrink-0", active ? "text-accent" : "text-sidebar-icon");

/** Logo de l'entreprise, sinon son nom. Un contour clair garde lisibles les parties noires sur le menu sombre. */
function OrganizationBrand({ name, logoUrl }: { name: string; logoUrl?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!logoUrl || logoUrl === failedUrl) return <span className="line-clamp-2 text-[15px] font-bold leading-tight text-sidebar-foreground">{name}</span>;
  // eslint-disable-next-line @next/next/no-img-element -- lien signé de l'API, déjà à la bonne taille
  return <img src={logoUrl} alt={name} onError={() => setFailedUrl(logoUrl)} className="h-11 max-w-full object-contain [filter:drop-shadow(0_0_.6px_#fff)_drop-shadow(0_0_.6px_#fff)]" />;
}

/** Pastille de compteur (non-lues). */
function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-accent px-[5px] text-[10px] font-bold leading-none text-accent-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function SidebarItem({
  item,
  rail,
  open,
  visibleChildren,
  unreadCount,
  activeHref,
  onToggle,
  onNavigate,
}: {
  item: NavItem;
  rail: boolean;
  open: boolean;
  visibleChildren: NavChild[];
  unreadCount: number;
  activeHref: string | undefined;
  onToggle: (open: boolean) => void;
  onNavigate: () => void;
}) {
  const hasChildren = visibleChildren.length > 0;
  const selected = !!item.href && item.href === activeHref;
  const active = selected || visibleChildren.some((child) => child.href === activeHref);
  const badge = (child: NavChild) => (child.href === routes.notifications.list ? <CountBadge count={unreadCount} /> : null);
  // `createElement` : le React Compiler refuse un composant choisi dynamiquement comme balise JSX.
  const icon = createElement(getNavIcon(item.icon), { className: iconClass(active) });
  const label = navLabel(item);
  const text = <span className={cn("flex-1 truncate", rail && "md:hidden")}>{label}</span>;

  if (!hasChildren) {
    return (
      <Link href={item.href ?? "#"} onClick={onNavigate} title={rail ? label : undefined} aria-current={selected ? "page" : undefined} className={rowClass(selected, active)}>
        {icon}
        {text}
      </Link>
    );
  }

  return (
    <div className="relative flex flex-col">
      <button type="button" onClick={() => onToggle(!open)} title={rail ? label : undefined} aria-expanded={open} className={rowClass(rail && active, active)}>
        {icon}
        {text}
        {!open && !rail && visibleChildren.some((child) => child.href === routes.notifications.list) ? <CountBadge count={unreadCount} /> : null}
        <ChevronDown className={cn("h-[18px] w-[18px] shrink-0 text-sidebar-icon transition-transform", open && "rotate-180", rail && "md:hidden")} />
      </button>

      {open ? (
        <div
          className={
            rail
              ? "absolute left-[calc(100%+20px)] top-0 z-[45] flex min-w-[220px] flex-col gap-0.5 rounded-[14px] border border-sidebar-flyout-border bg-sidebar-flyout-bg p-2 shadow-[0_18px_42px_rgba(0,0,0,0.28)]"
              : "mb-1.5 ml-[21px] mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-inline-border pl-2.5"
          }
        >
          {rail ? <p className="px-2.5 pb-1.5 pt-1 text-[12px] font-semibold text-sidebar-foreground">{label}</p> : null}
          {visibleChildren.map((child) => {
            const childActive = child.href === activeHref;
            return (
              <Link
                key={child.label}
                href={child.href ?? "#"}
                onClick={onNavigate}
                aria-current={childActive ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2 whitespace-nowrap rounded-[8px] px-2.5 text-[13px] transition-colors",
                  FOCUS,
                  childActive ? "bg-accent/[0.12] font-semibold text-accent" : "text-sidebar-flyout-child hover:bg-sidebar-hover hover:text-sidebar-foreground",
                )}
              >
                <span className="flex-1 truncate">{navLabel(child)}</span>
                {badge(child)}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

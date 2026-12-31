"use client";

import { useEffect, useRef, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Building2, CreditCard, FileText, LayoutGrid, PackageSearch, Search, ShoppingBag, Users } from "lucide-react";
import { clientsApi } from "@/modules/clients/api/clients.api";
import { invoicesApi } from "@/modules/invoices/api/invoices.api";
import { INVOICE_DOCUMENT_TYPE_LABELS } from "@/modules/invoices/badges";
import { productsApi } from "@/modules/products/api/products.api";
import { salesOrdersApi } from "@/modules/sales-orders/api/sales-orders.api";
import { suppliersApi } from "@/modules/suppliers/api/suppliers.api";
import { navigation, isNavItemVisible, getVisibleChildren, navLabel } from "@/config/navigation";
import { routes } from "@/config/routes";
import { useAuthStore } from "@/stores/auth.store";
import { hasPermission } from "@/lib/auth/permissions";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { searchable } from "@/components/ui/combobox";
import { useReturnFocus } from "@/components/ui/dialog";
import { translate } from "@/i18n/translate";

interface SearchRow {
  key: string;
  title: string;
  sub: string;
  meta?: string;
  href: string;
}

const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ") || "—";

/** Une liste de l'API par groupe ; chacune cherche dans tous les détails utiles de ses fiches. */
const SOURCES: { titleKey: string; permission: string; icon: typeof Search; load: (filters: { search: string; per_page: number }) => Promise<SearchRow[]> }[] = [
  {
    titleKey: "nav.salesOrders",
    permission: "sales_orders.view",
    icon: ShoppingBag,
    load: async (filters) => (await salesOrdersApi.list(filters)).data.map((row) => ({ key: row.id, title: row.reference, sub: join(row.client.full_name, row.need), href: routes.salesOrders.detail(row.id) })),
  },
  {
    titleKey: "nav.clients",
    permission: "clients.view",
    icon: Users,
    load: async (filters) => (await clientsApi.list(filters)).data.map((row) => ({ key: row.id, title: row.full_name, sub: join(row.legal_name, row.city), href: routes.clients.detail(row.id) })),
  },
  {
    titleKey: "nav.products",
    permission: "products.view",
    icon: PackageSearch,
    load: async (filters) => (await productsApi.list(filters)).data.map((row) => ({ key: row.id, title: row.name, sub: join(row.reference), href: routes.products.detail(row.id) })),
  },
  {
    titleKey: "nav.suppliers",
    permission: "suppliers.view",
    icon: Building2,
    load: async (filters) => (await suppliersApi.list(filters)).data.map((row) => ({ key: row.id, title: row.company_name, sub: join(row.contact_name, row.city, row.country?.name), href: routes.suppliers.detail(row.id) })),
  },
  {
    titleKey: "nav.invoices",
    permission: "invoices.view",
    icon: FileText,
    load: async (filters) =>
      (await invoicesApi.registry(filters)).data.map((row) => ({
        key: row.id,
        title: row.invoice_number,
        sub: join(INVOICE_DOCUMENT_TYPE_LABELS[row.document_type], row.client_name),
        meta: formatCurrency(row.total_amount, row.currency.code),
        href: routes.salesOrders.detail(row.sales_order_id),
      })),
  },
  {
    titleKey: "nav.payments",
    permission: "sales_orders.view",
    icon: CreditCard,
    load: async (filters) =>
      (await salesOrdersApi.listAllPayments(filters)).data.map((row) => ({
        key: row.id,
        title: row.receipt_number,
        sub: join(row.sales_order.reference, row.sales_order.client?.full_name),
        meta: formatCurrency(row.amount, row.currency.code),
        href: routes.salesOrders.detail(row.sales_order.id),
      })),
  },
];

/** Recherche globale (Ctrl+K) : fiches des modules permis à l'utilisateur, puis pages du menu. */
export function GlobalSearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useReturnFocus();
  const [query, setQuery] = useState("");
  const typed = query.trim();
  // Une demande par pause de frappe, pas par lettre.
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQ(typed), 250);
    return () => clearTimeout(timer);
  }, [typed]);
  const enabled = open && typed.length > 0;

  const sources = SOURCES.filter((source) => hasPermission(user, source.permission));
  const results = useQueries({
    queries: sources.map((source) => ({
      queryKey: ["global-search", user?.organization?.id, source.titleKey, q],
      queryFn: () => source.load({ search: q, per_page: 5 }),
      enabled: enabled && q.length > 0,
    })),
  });

  const go = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  const pages = [
    { label: translate("t.tableauDeBord"), href: routes.dashboard.home as string | null | undefined },
    ...navigation
      .flatMap((group) => group.items.filter((item) => isNavItemVisible(item, user)))
      .flatMap((item) => [item, ...getVisibleChildren(item, user)])
      .map((entry) => ({ label: navLabel(entry), href: entry.href })),
  ].filter((page): page is { label: string; href: string } => Boolean(page.href) && searchable(page.label).includes(searchable(typed)));

  // Tant que la nouvelle recherche n'est pas partie, les anciens résultats ne sont pas montrés.
  const isSearching = typed !== q || results.some((result) => result.isFetching);
  const groups = !enabled
    ? []
    : [
        ...sources.map((source, index) => ({ title: translate(source.titleKey), icon: source.icon, accent: false, rows: typed === q ? (results[index]?.data ?? []) : [] })),
        { title: "Modules", icon: LayoutGrid, accent: true, rows: pages.slice(0, 5).map((page): SearchRow => ({ key: page.href, title: page.label, sub: translate("t.ouvrirLeModule"), href: page.href })) },
      ].filter((group) => group.rows.length > 0);

  const resultCount = groups.reduce((sum, group) => sum + group.rows.length, 0);
  const isEmpty = enabled && !isSearching && resultCount === 0;

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="fixed inset-0 z-[60] bg-[#111111]/55"
          style={{ animation: "njFade 140ms ease" }}
        />
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto px-6 pb-10 pt-[90px]">
          <DialogPrimitive.Content
            className="flex max-h-full w-full max-w-[680px] flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
            style={{ animation: "njPop 180ms ease" }}
            onCloseAutoFocus={returnFocus.onCloseAutoFocus}
            onOpenAutoFocus={(event) => {
              returnFocus.onOpenAutoFocus();
              event.preventDefault();
              inputRef.current?.focus();
            }}
          >
            <DialogPrimitive.Title className="sr-only">{translate("header.search")}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              {translate("t.recherchezUnClientUnProduitUnFournisseurOuUnModule")}
            </DialogPrimitive.Description>

            <div className="flex h-[62px] shrink-0 items-center gap-3 border-b border-border px-[18px]">
              <Search className="h-[21px] w-[21px] shrink-0 text-link" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !isSearching && groups[0]?.rows[0]) go(groups[0].rows[0].href);
                }}
                placeholder={translate("t.commandeClientProduitFournisseur")}
                className="h-full min-w-0 flex-1 border-none bg-transparent text-[15px] font-medium text-foreground outline-none placeholder:text-text-quaternary"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex h-6 shrink-0 items-center rounded-md bg-background px-2 text-[10.5px] font-semibold text-text-tertiary"
              >
                ESC
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
              {!enabled ? (
                <div className="flex flex-col items-center gap-1.5 px-5 py-9 text-center">
                  <p className="text-[12.5px] text-muted-foreground">{translate("t.tapezPourChercherDansLApplication")}</p>
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.title} className="flex flex-col gap-0.5 py-1.5">
                    <div className="px-2.5 py-1.5 text-[9.5px] font-bold tracking-[0.14em] text-text-quaternary uppercase">{group.title}</div>
                    {group.rows.map((row) => (
                      <button
                        key={row.key}
                        type="button"
                        onClick={() => go(row.href)}
                        className="flex items-center gap-3 rounded-[10px] p-2.5 text-left hover:bg-accent-bg/50"
                      >
                        <span className={cn("flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px]", group.accent ? "bg-accent-bg text-link" : "bg-background text-muted-foreground")}>
                          <group.icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-semibold text-foreground">{row.title}</span>
                          <span className="block truncate text-[11.5px] text-text-tertiary">{row.sub}</span>
                        </span>
                        {row.meta ? <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">{row.meta}</span> : null}
                      </button>
                    ))}
                  </div>
                ))
              )}
              {isEmpty ? (
                <div className="flex flex-col items-center gap-1.5 px-5 py-9 text-center">
                  <p className="text-[13.5px] font-semibold text-foreground">{translate("t.aucunResultat")}</p>
                  <p className="text-[12.5px] text-text-tertiary">{translate("t.essayezUnNomUneReferenceOuUnNumeroDeDocument")}</p>
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border bg-surface-subtle px-[18px] py-[11px]">
              <span className="text-[11.5px] text-text-tertiary">
                {enabled ? (isSearching ? translate("search.loading") : translate("search.count", { n: resultCount, x: query })) : translate("t.tapezPourChercherEtNaviguerEntreLesPages")}
              </span>
              <span className="hidden text-[11.5px] font-medium text-text-quaternary sm:inline">{translate("t.entreePourOuvrirLePremierResultat")}</span>
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

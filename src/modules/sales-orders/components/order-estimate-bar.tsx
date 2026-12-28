"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { useClient } from "@/modules/clients/hooks/use-client";
import { useCommissionRules } from "@/modules/commission-rules/hooks/use-commission-rules";
import { useCompanySettings, usePurchaseQuote } from "@/modules/company/hooks/use-company";
import { useCurrencies } from "@/modules/reference-data/hooks/use-currencies";
import { useAuthStore } from "@/stores/auth.store";
import { formatCurrency, formatPercent, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";
import { estimateOrder, type EstimateContext, type EstimateLine } from "../estimate";
import type { SalesOrderSchema } from "../schemas/sales-order.schema";

/** Montants de la commande pendant la saisie ; « — » quand une donnée manque pour les calculer. À placer dans le `FormProvider` de la commande. */
export function OrderEstimateBar() {
  const { control } = useFormContext<SalesOrderSchema>();
  const values = useWatch({ control });
  const currencies = useCurrencies().data;
  const baseId = useAuthStore((state) => state.user?.organization?.default_currency_id) ?? undefined;
  const client = useClient(values.client_id ?? "").data;
  const rules = useCommissionRules().data;
  const settings = useCompanySettings().data;
  const quote = usePurchaseQuote(values.currency_id, baseId);

  const currency = currencies?.find((entry) => entry.id === values.currency_id);
  if (!currency) return null;

  const context: EstimateContext = {
    currency,
    base: currencies?.find((entry) => entry.id === baseId),
    rateToBase: toNumber(quote.data?.market_rate) ?? undefined,
    client,
    rules,
    discount: values.discount_amount,
    // Champ vidé : l'API applique le taux par défaut de l'agence.
    taxRate: toNumber(values.tax_rate) ?? settings?.default_tax_rate,
  };
  const lines = (values.items ?? []) as EstimateLine[];
  const money = (amount: number | null) => (amount === null ? "—" : formatCurrency(amount, currency.code));

  return (
    <div role="group" aria-label={translate("estimate.title")} className="shrink-0 bg-sidebar px-6 py-3 text-sidebar-foreground">
      {values.type === "PRODUIT_UNIQUE_MULTI_CHOIX" ? (
        <div role="region" aria-label={translate("section.offres")} tabIndex={0} className="flex gap-5 overflow-x-auto">
          {lines.map((line, index) => {
            const offer = estimateOrder([line], context);
            return (
              <div key={index} className="shrink-0">
                <Figure label={translate("t.offreN", { x: index + 1 })} value={money(offer.total)} strong />
                <p className="text-[11px] whitespace-nowrap text-sidebar-flyout-child tabular-nums">{translate("t.commission")} {money(offer.commission)}</p>
                <p className="text-[11px] whitespace-nowrap text-sidebar-flyout-child tabular-nums">{translate("dashboard.margin")} {money(offer.margin)}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <OrderFigures estimate={estimateOrder(lines, context)} money={money} included={client?.billing_mode === "PRIX_GLOBAL"} />
      )}
      <p className="mt-1.5 text-[11px] text-sidebar-flyout-child">{translate("estimate.note")}</p>
    </div>
  );
}

function OrderFigures({ estimate, money, included }: { estimate: ReturnType<typeof estimateOrder>; money: (amount: number | null) => string; included: boolean }) {
  const commission = translate(included ? "estimate.commissionIncluded" : "t.commission");
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
      <Figure label={translate("t.sousTotalLabel")} value={money(estimate.subtotal)} />
      <Figure label={estimate.commissionRate === null ? commission : `${commission} (${formatPercent(estimate.commissionRate, 2)})`} value={money(estimate.commission)} />
      <Figure label={translate("t.totalLabel")} value={money(estimate.total)} strong />
      <Figure label={translate("dashboard.margin")} value={money(estimate.margin)} className="sm:ml-auto" />
    </div>
  );
}

function Figure({ label, value, strong, className }: { label: string; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[11px] font-medium text-sidebar-flyout-child">{label}</p>
      <p className={cn("font-bold whitespace-nowrap tabular-nums", strong ? "text-[17px] text-accent" : "text-[13.5px]")}>{value}</p>
    </div>
  );
}

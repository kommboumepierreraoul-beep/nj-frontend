"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-section";
import { usePurchaseQuote } from "@/modules/company/hooks/use-company";
import type { ExchangeQuote } from "@/modules/company/types";
import type { Currency } from "@/modules/reference-data/types";
import { formatPercent, formatRate, toNumber } from "@/lib/format";
import { translate } from "@/i18n/translate";
import type { SalesOrderItemsSchema } from "../schemas/sales-order-item.schema";

/** D'où vient le taux proposé : taux précis de l'agence, marge, ou taux du marché tel quel. */
function originOf(quote: ExchangeQuote): string {
  if (quote.margin_percent === null) return translate("orderRate.precise");
  const vars = { market: formatRate(quote.market_rate), margin: formatPercent(quote.margin_percent, 2) };
  return translate(toNumber(quote.margin_percent) ? "orderRate.margin" : "orderRate.market", vars);
}

/** Taux d'achat d'une ligne : celui de l'agence est proposé, l'agent garde la main ; à monter seulement entre deux devises différentes. */
export function PurchaseRateField({ index, purchaseCurrency, orderCurrency, clientId }: { index: number; purchaseCurrency?: Currency; orderCurrency?: Currency; clientId?: string }) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const { register, setValue, getValues, control, formState } = useFormContext<SalesOrderItemsSchema>();
  const path = `items.${index}.purchase_exchange_rate` as const;
  const quote = usePurchaseQuote(purchaseCurrency?.id, orderCurrency?.id, clientId);
  const applied = toNumber(quote.data?.applied_rate);
  // Dix décimales : ce que la ligne conserve.
  const proposed = applied === null ? null : Number(applied.toFixed(10));
  const settled = quote.isSuccess || quote.isError;
  const lastProposal = useRef<number | null>(null);
  const current = toNumber(useWatch({ control, name: path }));

  // Ne remplace que le vide ou la proposition précédente : ni un taux saisi, ni le taux figé d'une ligne.
  useEffect(() => {
    if (!settled) return;
    const value = toNumber(getValues(path));
    if (value !== null && value !== lastProposal.current) return;
    if (value !== proposed) setValue(path, proposed ?? undefined);
    lastProposal.current = proposed;
  }, [settled, proposed, purchaseCurrency?.id, orderCurrency?.id, path, getValues, setValue]);

  return (
    <FormField
      label={translate("field.tauxDeChange", { from: purchaseCurrency?.code ?? "", to: orderCurrency?.code ?? "" })}
      htmlFor={path}
      required
      error={formState.errors.items?.[index]?.purchase_exchange_rate?.message}
      span={2}
    >
      <Input id={path} type="number" step="any" min={0} aria-describedby={`${path}-hint`} {...register(path)} />
      <div id={`${path}-hint`} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground" aria-live="polite">
        {!settled ? (
          <span>{translate("orderRate.loading")}</span>
        ) : proposed === null || !quote.data ? (
          <span>{translate("orderRate.unknown")}</span>
        ) : (
          <>
            <span>
              {translate("orderRate.proposed", { rate: formatRate(proposed) })} {originOf(quote.data)}
            </span>
            {current !== proposed ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setValue(path, proposed)}>
                {translate("orderRate.restore")}
              </Button>
            ) : null}
          </>
        )}
      </div>
    </FormField>
  );
}

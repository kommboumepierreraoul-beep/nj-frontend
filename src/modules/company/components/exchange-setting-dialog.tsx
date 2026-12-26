"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField, FormSection } from "@/components/forms/form-section";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { useCountries } from "@/modules/reference-data/hooks/use-countries";
import { applyApiErrors } from "@/lib/http/form-errors";
import { formatCurrency, formatPercent, formatRate, toNumber } from "@/lib/format";
import { translate } from "@/i18n/translate";
import { appliedRates } from "../exchange";
import { exchangeSettingSchema, type ExchangeSettingSchema } from "../schemas";
import { useExchangeSettingMutations } from "../hooks/use-company";
import type { AdminCurrency, ExchangeSetting } from "../types";

/** Montants ronds de l'exemple : un achat en devise, une vente dans la devise de l'agence. */
const PURCHASE_EXAMPLE = 1000;
const SALE_EXAMPLE = 100000;

/** Taux pratiqué pour une devise : une marge, ou un taux d'achat et un taux de vente. Sans `setting` : création. */
export function ExchangeSettingDialog({
  open,
  onOpenChange,
  setting,
  currencies,
  baseCode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setting: ExchangeSetting | null;
  /** Devises autres que celle de l'agence. */
  currencies: AdminCurrency[];
  baseCode: string;
}) {
  const { save } = useExchangeSettingMutations();
  const countries = useCountries();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<ExchangeSettingSchema>({ resolver: zodResolver(exchangeSettingSchema), defaultValues: { mode: "MARGIN" } });

  useEffect(() => {
    if (!open) return;
    reset(
      setting
        ? {
            currency_id: setting.currency_id,
            country_id: setting.country_id ?? undefined,
            mode: setting.margin_percent === null ? "RATES" : "MARGIN",
            margin_percent: toNumber(setting.margin_percent) ?? undefined,
            purchase_rate: toNumber(setting.purchase_rate) ?? undefined,
            sale_rate: toNumber(setting.sale_rate) ?? undefined,
          }
        : { mode: "MARGIN" },
    );
  }, [open, setting, reset]);

  const values = watch();
  const isMargin = values.mode === "MARGIN";
  const currency = currencies.find((item) => item.id === values.currency_id);
  const code = currency?.code ?? translate("t.unite");
  const market = toNumber(currency?.latest_rate);
  const rates = appliedRates(market, isMargin ? { margin_percent: values.margin_percent } : { purchase_rate: values.purchase_rate, sale_rate: values.sale_rate });
  const margin = formatPercent(toNumber(values.margin_percent) ?? 0, 2);

  function onSubmit({ mode, currency_id, country_id, margin_percent, purchase_rate, sale_rate }: ExchangeSettingSchema) {
    const rule = mode === "MARGIN" ? { margin_percent: margin_percent ?? null, purchase_rate: null, sale_rate: null } : { margin_percent: null, purchase_rate: purchase_rate ?? null, sale_rate: sale_rate ?? null };
    save.mutate(
      { id: setting?.id, payload: { currency_id, country_id: country_id ?? null, ...rule } },
      { onSuccess: () => onOpenChange(false), onError: (error) => applyApiErrors(error, setError) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]">
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader title={translate(setting ? "exchange.edit" : "exchange.new")} subtitle={translate("exchange.dialogHint")} pending={save.isPending} />
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <FormSection cols={2}>
              <FormField label={translate("ph.devise")} htmlFor="setting-currency" required error={errors.currency_id?.message}>
                <Controller
                  control={control}
                  name="currency_id"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger id="setting-currency">
                        <SelectValue placeholder={translate("ph.selectionner")} />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("exchange.clientCountry")} htmlFor="setting-country" error={errors.country_id?.message}>
                <Controller
                  control={control}
                  name="country_id"
                  render={({ field }) => (
                    <Combobox
                      id="setting-country"
                      value={field.value}
                      onValueChange={field.onChange}
                      options={(countries.data ?? []).map((country) => ({ value: country.id, label: country.name }))}
                      placeholder={translate("exchange.allCountries")}
                    />
                  )}
                />
              </FormField>
            </FormSection>

            <div className="flex flex-wrap gap-2" role="group" aria-label={translate("exchange.howToSet")}>
              <Button type="button" size="sm" variant={isMargin ? "default" : "outline"} aria-pressed={isMargin} onClick={() => setValue("mode", "MARGIN")}>
                {translate("exchange.modeMargin")}
              </Button>
              <Button type="button" size="sm" variant={isMargin ? "outline" : "default"} aria-pressed={!isMargin} onClick={() => setValue("mode", "RATES")}>
                {translate("exchange.modeRates")}
              </Button>
            </div>

            {isMargin ? (
              <FormField label={translate("exchange.margin")} htmlFor="margin_percent" required error={errors.margin_percent?.message}>
                <Input id="margin_percent" type="number" step="0.01" min={0} max={99.99} {...register("margin_percent")} placeholder="5" />
              </FormField>
            ) : (
              <FormSection cols={2}>
                <FormField label={translate("exchange.purchaseRate", { x: code, base: baseCode })} htmlFor="purchase_rate" required error={errors.purchase_rate?.message}>
                  <Input id="purchase_rate" type="number" step="any" min={0} {...register("purchase_rate")} />
                </FormField>
                <FormField label={translate("exchange.saleRate", { x: code, base: baseCode })} htmlFor="sale_rate" required error={errors.sale_rate?.message}>
                  <Input id="sale_rate" type="number" step="any" min={0} {...register("sale_rate")} />
                </FormField>
              </FormSection>
            )}

            {currency ? (
              <div className="space-y-3 rounded-[14px] border border-border bg-background/40 p-4 text-[13px]" aria-live="polite">
                <p className="text-muted-foreground">
                  {market === null ? translate("exchange.noMarketRate", { x: code }) : translate("exchange.marketIs", { x: code, rate: formatRate(market), base: baseCode })}
                </p>
                {rates.purchase !== null ? (
                  <div>
                    <p className="font-semibold tabular-nums text-foreground">
                      {translate("exchange.onPurchase")} {isMargin ? `${formatRate(market)} + ${margin} = ` : ""}
                      {formatRate(rates.purchase)}
                    </p>
                    <p className="text-muted-foreground">
                      {translate("exchange.purchaseExample", { amount: formatCurrency(PURCHASE_EXAMPLE, code), cost: formatCurrency(PURCHASE_EXAMPLE * rates.purchase, baseCode) })}
                    </p>
                  </div>
                ) : null}
                {rates.sale !== null ? (
                  <div>
                    <p className="font-semibold tabular-nums text-foreground">
                      {translate("exchange.onSale")} {isMargin ? `${formatRate(market)} − ${margin} = ` : ""}
                      {formatRate(rates.sale)}
                    </p>
                    <p className="text-muted-foreground">
                      {translate("exchange.saleExample", { amount: formatCurrency(SALE_EXAMPLE, baseCode), paid: formatCurrency(SALE_EXAMPLE / rates.sale, code) })}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {translate("action.cancel")}
            </Button>
            <Button type="submit" loading={save.isPending}>
              {translate("action.save")}
            </Button>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/forms/form-section";
import type { ComboboxOption } from "@/components/ui/combobox";
import { VariantPickerField } from "@/modules/products/components/variant-picker-field";
import { SupplierPickerField } from "@/modules/suppliers/components/supplier-picker-field";
import { useCurrencies } from "@/modules/reference-data/hooks/use-currencies";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SalesOrderItemsSchema } from "../schemas/sales-order-item.schema";
import { lineMargin } from "../utils";
import { amountStep } from "@/lib/money";
import { translate } from "@/i18n/translate";
import { PurchaseRateField } from "./purchase-rate-field";

/**
 * Champs d'une ligne (ou d'une offre) : à placer dans un `FormProvider` dont les valeurs
 * contiennent `items`. `fixedVariantLabel` : ligne existante, dont le produit ne change plus.
 * `clientId` : son pays peut avoir son propre taux d'achat.
 * `suggestedProduct` : les offres d'un comparatif portent en général sur le même produit.
 */
export function SalesOrderItemFields({
  index,
  currencyId,
  clientId,
  fixedVariantLabel,
  suggestedProduct,
  onProductChange,
}: {
  index: number;
  currencyId?: string;
  clientId?: string;
  fixedVariantLabel?: string;
  suggestedProduct?: ComboboxOption | null;
  onProductChange?: (product: ComboboxOption) => void;
}) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const {
    register,
    setValue,
    getValues,
    control,
    formState: { errors, defaultValues },
  } = useFormContext<SalesOrderItemsSchema>();
  const currencies = useCurrencies().data ?? [];
  const [pickedVariantLabel, setPickedVariantLabel] = useState<string | null>(null);

  const path = `items.${index}` as const;
  // `watch` du contexte resterait figé : le compilateur React garde son premier résultat.
  const line = useWatch({ control, name: path });
  const rowErrors = errors.items?.[index];
  const saved = defaultValues?.items?.[index];
  const orderCurrency = currencies.find((currency) => currency.id === currencyId);
  const purchaseCurrencyId = line?.purchase_currency_id ?? currencyId;
  const sameCurrency = purchaseCurrencyId === currencyId;
  const margin = line ? lineMargin(line, sameCurrency) : null;
  const isProduct = line?.item_type === "PRODUIT";

  function selectPurchaseCurrency(id: string) {
    setValue(`${path}.purchase_currency_id`, id);
    // Le taux saisi valait pour l'ancienne devise.
    setValue(`${path}.purchase_exchange_rate`, undefined);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {isProduct ? (
          <FormField label={translate("field.produitDuCatalogue")} htmlFor={`${path}.product_variant_id`} span={2}>
            {fixedVariantLabel || line.product_variant_id ? (
              <div className="flex items-center justify-between rounded-[10px] border border-border bg-surface px-3 py-2 text-sm">
                <span>{fixedVariantLabel ?? pickedVariantLabel ?? translate("t.varianteSelectionnee")}</span>
                {fixedVariantLabel ? null : (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setValue(`${path}.product_variant_id`, undefined)}>
                    {translate("t.changer")}
                  </Button>
                )}
              </div>
            ) : (
              <VariantPickerField
                id={`${path}.product_variant_id`}
                suggested={suggestedProduct}
                onProductChange={onProductChange}
                onSelect={(variant) => {
                  setPickedVariantLabel(`${variant.sku} — ${variant.name}`);
                  setValue(`${path}.product_variant_id`, variant.id);
                  // Le catalogue propose, la saisie déjà faite l'emporte.
                  const current = getValues(path);
                  if (!current.purchase_unit_price) {
                    setValue(`${path}.purchase_unit_price`, variant.purchase_price);
                    if (variant.purchase_currency) selectPurchaseCurrency(variant.purchase_currency.id);
                  }
                  if (!Number(current.unit_price) && variant.sale_price && variant.sale_currency?.id === currencyId) setValue(`${path}.unit_price`, variant.sale_price);
                  if (!current.moq && variant.moq) setValue(`${path}.moq`, variant.moq);
                }}
              />
            )}
          </FormField>
        ) : null}
        <FormField
          label={translate(isProduct ? "field.designation" : "field.libelleDeLaPrestation")}
          htmlFor={`${path}.label`}
          required={!line?.product_variant_id && !fixedVariantLabel}
          error={rowErrors?.label?.message}
          span={2}
        >
          <Input id={`${path}.label`} {...register(`${path}.label`)} />
        </FormField>
        <FormField label={translate("field.description")} htmlFor={`${path}.description`} span={2}>
          <Textarea id={`${path}.description`} {...register(`${path}.description`)} rows={2} />
        </FormField>
        <FormField label={translate("field.quantite")} htmlFor={`${path}.quantity`} required error={rowErrors?.quantity?.message}>
          <Input id={`${path}.quantity`} type="number" step="0.01" min={0.01} {...register(`${path}.quantity`)} />
        </FormField>
        <FormField label={`${translate("field.prixDeVenteUnitaire")}${orderCurrency ? ` (${orderCurrency.code})` : ""}`} htmlFor={`${path}.unit_price`} required error={rowErrors?.unit_price?.message}>
          <Input id={`${path}.unit_price`} type="number" step={amountStep(orderCurrency?.code, saved?.unit_price)} min={0} {...register(`${path}.unit_price`)} />
        </FormField>
        <FormField label={translate("field.remise")} htmlFor={`${path}.discount_amount`} error={rowErrors?.discount_amount?.message}>
          <Input id={`${path}.discount_amount`} type="number" step={amountStep(orderCurrency?.code, saved?.discount_amount)} min={0} {...register(`${path}.discount_amount`)} placeholder="0" />
        </FormField>
        <FormField label={translate("section.notes")} htmlFor={`${path}.notes`}>
          <Input id={`${path}.notes`} {...register(`${path}.notes`)} />
        </FormField>
      </div>

      {isProduct ? (
        <div className="space-y-4 rounded-[14px] border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{translate("section.achat")}</span> — {translate("t.jamaisVisibleParLeClient")}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label={translate("field.fournisseur")} htmlFor={`${path}.supplier_id`} error={rowErrors?.supplier_id?.message} span={2}>
              <Controller control={control} name={`${path}.supplier_id`} render={({ field }) => <SupplierPickerField id={field.name} value={field.value} onChange={field.onChange} />} />
            </FormField>
            <FormField label={translate("field.prixDAchatUnitaire")} htmlFor={`${path}.purchase_unit_price`} error={rowErrors?.purchase_unit_price?.message}>
              <Input id={`${path}.purchase_unit_price`} type="number" step="0.0001" min={0} {...register(`${path}.purchase_unit_price`)} />
            </FormField>
            <FormField label={translate("field.deviseDAchat")} htmlFor={`${path}.purchase_currency_id`} error={rowErrors?.purchase_currency_id?.message}>
              <Select value={purchaseCurrencyId ? String(purchaseCurrencyId) : ""} onValueChange={(value) => selectPurchaseCurrency(value)}>
                <SelectTrigger id={`${path}.purchase_currency_id`}>
                  <SelectValue placeholder={translate("ph.selectionner")} />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.id} value={String(currency.id)}>
                      {currency.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            {sameCurrency ? null : (
              <PurchaseRateField index={index} purchaseCurrency={currencies.find((currency) => currency.id === purchaseCurrencyId)} orderCurrency={orderCurrency} clientId={clientId} />
            )}
            <FormField label={translate("field.moq")} htmlFor={`${path}.moq`} error={rowErrors?.moq?.message}>
              <Input id={`${path}.moq`} type="number" min={1} {...register(`${path}.moq`)} />
            </FormField>
            <FormField label={translate("field.delaiEnJours")} htmlFor={`${path}.lead_time_days`} error={rowErrors?.lead_time_days?.message}>
              <Input id={`${path}.lead_time_days`} type="number" min={0} {...register(`${path}.lead_time_days`)} />
            </FormField>
          </div>
          <p className="flex items-baseline justify-between gap-3 border-t border-border pt-3 text-sm" aria-live="polite">
            <span className="text-muted-foreground">{translate("t.margeAvantCommission")}</span>
            <span className={cn("font-bold tabular-nums", margin === null ? "text-text-tertiary" : margin < 0 ? "text-destructive" : "text-success")}>
              {margin === null ? "—" : formatCurrency(margin, orderCurrency?.code)}
            </span>
          </p>
        </div>
      ) : null}
    </div>
  );
}

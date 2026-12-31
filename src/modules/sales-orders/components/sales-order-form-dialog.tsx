"use client";

import { useEffect, useState } from "react";
import { Controller, FormProvider, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ComboboxOption } from "@/components/ui/combobox";
import { FormField, FormSection } from "@/components/forms/form-section";
import { HelpButton } from "@/components/forms/help-button";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { ClientPickerField } from "@/modules/clients/components/client-picker-field";
import { useCurrencies, useCurrencyCode } from "@/modules/reference-data/hooks/use-currencies";
import { useCompanySettings } from "@/modules/company/hooks/use-company";
import { salesOrderSchema, type SalesOrderSchema } from "../schemas/sales-order.schema";
import { useCreateSalesOrder } from "../hooks/use-sales-order-mutations";
import { OrderEstimateBar } from "./order-estimate-bar";
import { SalesOrderItemFields } from "./sales-order-item-fields";
import { SALES_ORDER_TYPE_LABELS, TRANSPORT_MODE_LABELS } from "../badges";
import type { SalesOrderItemType, SalesOrderType } from "../types";
import { usePermission } from "@/hooks/use-permission";
import { useAuthStore } from "@/stores/auth.store";
import { applyApiErrors } from "@/lib/http/form-errors";
import { localDate } from "@/lib/form-values";
import { amountStep } from "@/lib/money";
import { translate } from "@/i18n/translate";

const helpEntries = () => [
  {
    field: translate("field.typeDeCommande"),
    help: translate("t.piloteLaSectionLignesProduitUnique3ChoixProposeJus"),
  },
  { field: translate("field.modeDeFacturation"), help: translate("t.surchargePonctuelleDuModeParDefautDuClientPourCett") },
  { field: translate("field.validiteJours"), help: translate("t.remplaceLeDefautDuClientOu7JoursSiNonRenseignePour") },
  { field: "Commission", help: translate("t.calculeeEtFigeeAutomatiquementALaCreationSelonLeBa") },
];

function itemTypeForOrderType(type: SalesOrderType): SalesOrderItemType {
  return type === "PRESTATION_SERVICE" ? "SERVICE" : "PRODUIT";
}

function blankItem(type: SalesOrderType) {
  return {
    item_type: itemTypeForOrderType(type),
    quantity: 1,
    unit_price: 0,
  };
}

/**
 * Doc/spec_pages_commandes.md § 1 « Formulaire Nouvelle commande » — commande
 * et lignes créées en une seule fois (création imbriquée). Pas de formulaire
 * d'édition ici : après création, seuls les champs logistiques restent
 * modifiables (voir `SalesOrderEditDialog`), les lignes se gèrent depuis
 * l'onglet « Lignes » de la fiche commande.
 */
export function SalesOrderFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const currencies = useCurrencies();
  const companySettings = useCompanySettings();
  const defaultTaxRate = companySettings.data?.default_tax_rate ?? 0;
  const maxOffers = companySettings.data?.max_comparison_offers;
  const defaultCurrencyId = useAuthStore((state) => state.user?.organization?.default_currency_id) ?? undefined;
  const canSetCommission = usePermission("commission_rules.manage");
  const createMutation = useCreateSalesOrder();
  const [offerProduct, setOfferProduct] = useState<ComboboxOption | null>(null);
  const form = useForm<SalesOrderSchema>({
    resolver: zodResolver(salesOrderSchema),
    defaultValues: {
      type: "MULTI_PRODUITS",
      order_date: localDate(),
      items: [blankItem("MULTI_PRODUITS")],
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    getValues,
    setValue,
    setError,
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove, replace } = useFieldArray({ control, name: "items" });
  const orderType = watch("type");
  const isComparison = orderType === "PRODUIT_UNIQUE_MULTI_CHOIX";

  useEffect(() => {
    if (!open) return;
    setOfferProduct(null);
    reset({
      type: "MULTI_PRODUITS",
      order_date: localDate(),
      tax_rate: defaultTaxRate,
      currency_id: defaultCurrencyId,
      items: [blankItem("MULTI_PRODUITS")],
    });
  }, [open, reset, defaultTaxRate, defaultCurrencyId]);

  const currencyCode = useCurrencyCode();
  const currencyId = watch("currency_id");

  function handleTypeChange(nextType: SalesOrderType) {
    setValue("type", nextType);
    setOfferProduct(null);
    replace([blankItem(nextType)]);
  }

  // Les taux d'achat des lignes s'expriment dans la devise de la commande.
  function handleCurrencyChange(nextCurrencyId: string) {
    setValue("currency_id", nextCurrencyId, { shouldValidate: true });
    getValues("items").forEach((_, index) => setValue(`items.${index}.purchase_exchange_rate`, undefined));
  }

  function onSubmit(values: SalesOrderSchema) {
    const payload = {
      ...values,
      carrier_name: values.carrier_name || undefined,
      tracking_number: values.tracking_number || undefined,
      need: values.need || undefined,
      notes: values.notes || undefined,
      internal_notes: values.internal_notes || undefined,
      items: values.items.map((item) => ({
        ...item,
        label: item.label || undefined,
        description: item.description || undefined,
        notes: item.notes || undefined,
      })),
    };
    createMutation.mutate(payload, { onSuccess: () => onOpenChange(false), onError: (error) => applyApiErrors(error, setError) });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[860px]">
        <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader title={translate("form.head.nouvelleCommandeClient")} actions={<HelpButton entries={helpEntries()} />} pending={createMutation.isPending} />

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <FormSection title={translate("section.commande")} cols={2}>
              <FormField label={translate("ph.client")} required error={errors.client_id?.message}>
                <Controller control={control} name="client_id" render={({ field }) => <ClientPickerField value={field.value} onChange={field.onChange} />} />
              </FormField>
              <FormField label={translate("field.besoinDuClient")} htmlFor="need" error={errors.need?.message} span={2}>
                <Input id="need" {...register("need")} placeholder={translate("ph.exemple200SacsADosAvecLogo")} />
              </FormField>
              <FormField label={translate("ph.typeDeCommande")} htmlFor="type" required>
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={(value) => handleTypeChange(value as SalesOrderType)}>
                      <SelectTrigger id="type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(SALES_ORDER_TYPE_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("ph.devise")} htmlFor="currency_id" required error={errors.currency_id?.message}>
                <Controller
                  control={control}
                  name="currency_id"
                  render={({ field }) => (
                    <Select value={field.value ? String(field.value) : ""} onValueChange={handleCurrencyChange}>
                      <SelectTrigger id="currency_id">
                        <SelectValue placeholder={translate("ph.selectionner")} />
                      </SelectTrigger>
                      <SelectContent>
                        {(currencies.data ?? []).map((currency) => (
                          <SelectItem key={currency.id} value={String(currency.id)}>
                            {currency.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("field.dateDeCommande")} htmlFor="order_date" required error={errors.order_date?.message}>
                <Input id="order_date" type="date" {...register("order_date")} />
              </FormField>
              <FormField label={translate("field.remise")} htmlFor="discount_amount" error={errors.discount_amount?.message}>
                <Input id="discount_amount" type="number" step={amountStep(currencyCode(currencyId))} min={0} {...register("discount_amount")} placeholder="0" />
              </FormField>
              {canSetCommission ? (
                <FormField label={translate("field.montantDeCommission")} htmlFor="custom_commission_amount" error={errors.custom_commission_amount?.message}>
                  <Input id="custom_commission_amount" type="number" step={amountStep(currencyCode(currencyId))} min={0} {...register("custom_commission_amount")} placeholder={translate("ph.regleHabituelle")} />
                </FormField>
              ) : null}
              <FormField label={translate("field.tva")} htmlFor="tax_rate" error={errors.tax_rate?.message}>
                <Input id="tax_rate" type="number" step="0.01" min={0} max={100} {...register("tax_rate")} placeholder={translate("ph.0AucuneTva")} />
              </FormField>
              <FormField label={translate("field.validiteJours")} htmlFor="validity_days">
                <Input id="validity_days" type="number" min={1} {...register("validity_days")} placeholder={translate("ph.defautDuClientOu7")} />
              </FormField>
            </FormSection>

            <FormSection title={translate("section.logistique")} cols={2}>
              <FormField label={translate("field.modeDeTransport")} htmlFor="transport_mode">
                <Controller
                  control={control}
                  name="transport_mode"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger id="transport_mode">
                        <SelectValue placeholder={translate("ph.nonRenseigne")} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TRANSPORT_MODE_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("field.transporteur")} htmlFor="carrier_name">
                <Input id="carrier_name" {...register("carrier_name")} />
              </FormField>
              <FormField label={translate("field.nDeSuivi")} htmlFor="tracking_number">
                <Input id="tracking_number" {...register("tracking_number")} />
              </FormField>
            </FormSection>

            <FormSection title={translate(isComparison ? "section.offres" : "section.lignes")} description={isComparison && maxOffers ? translate("offers.max", { max: maxOffers }) : undefined}>
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="space-y-3 rounded-[14px] border border-border-2 bg-background/40 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{translate(isComparison ? "t.offreN" : "t.ligneN", { x: index + 1 })}</p>
                      <Button type="button" variant="ghost" size="icon" title={translate("action.delete")} onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <SalesOrderItemFields index={index} currencyId={currencyId} clientId={watch("client_id")} suggestedProduct={isComparison ? offerProduct : null} onProductChange={setOfferProduct} />
                  </div>
                ))}
                {errors.items?.message ? <p className="text-xs text-destructive">{translate(errors.items.message)}</p> : null}
                {isComparison && maxOffers && fields.length >= maxOffers ? null : (
                  <Button type="button" variant="outline" size="sm" onClick={() => append(blankItem(orderType))}>
                    <Plus className="h-4 w-4" />
                    {translate(isComparison ? "t.ajouterUneOffre" : "form.head.ajouterUneLigne")}
                  </Button>
                )}
              </div>
            </FormSection>

            <FormSection title={translate("section.notes")}>
              <FormField label={translate("field.notesVisiblesSurLeProforma")} htmlFor="notes">
                <Textarea id="notes" {...register("notes")} rows={2} />
              </FormField>
              <FormField label={translate("section.notesInternes")} htmlFor="internal_notes">
                <Textarea id="internal_notes" {...register("internal_notes")} rows={2} />
              </FormField>
            </FormSection>
          </div>

          <OrderEstimateBar />
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{translate("action.cancel")}</Button>
            <Button type="submit" loading={createMutation.isPending}>
              {translate("t.creerLaCommande")}
            </Button>
          </DialogFormFooter>
        </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

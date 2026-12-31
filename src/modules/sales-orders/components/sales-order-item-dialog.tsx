"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AttachmentDropzone } from "@/components/forms/attachment-dropzone";
import { FormSection } from "@/components/forms/form-section";
import { DialogFormFooter, DialogFormHeader } from "@/components/forms/dialog-form-chrome";
import { salesOrderItemsSchema, type SalesOrderItemSchema, type SalesOrderItemsSchema } from "../schemas/sales-order-item.schema";
import { useCreateSalesOrderItem, useUpdateSalesOrderItem } from "../hooks/use-sales-order-items";
import { ItemEstimateBar } from "./order-estimate-bar";
import { SalesOrderItemFields } from "./sales-order-item-fields";
import type { SalesOrder, SalesOrderItem } from "../types";
import { applyApiErrors } from "@/lib/http/form-errors";
import { translate } from "@/i18n/translate";

function toFormValues(item: SalesOrderItem): SalesOrderItemSchema {
  return {
    item_type: item.item_type,
    product_variant_id: item.product_variant?.id,
    label: item.label ?? "",
    description: item.description ?? "",
    quantity: item.quantity,
    unit_price: item.unit_price,
    discount_amount: item.discount_amount,
    supplier_id: item.supplier_id ?? undefined,
    purchase_unit_price: item.purchase_unit_price ?? undefined,
    purchase_currency_id: item.purchase_currency_id ?? undefined,
    purchase_exchange_rate: item.purchase_exchange_rate ?? undefined,
    moq: item.moq ?? undefined,
    lead_time_days: item.lead_time_days ?? undefined,
    notes: item.notes ?? "",
  };
}

/** Sans `item` : ajout d'une ligne (ou d'une offre, pour un comparatif). */
export function SalesOrderItemDialog({ open, onOpenChange, salesOrder, item }: { open: boolean; onOpenChange: (open: boolean) => void; salesOrder: SalesOrder; item: SalesOrderItem | null }) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const createMutation = useCreateSalesOrderItem(salesOrder.id);
  const updateMutation = useUpdateSalesOrderItem(salesOrder.id);
  const isPending = createMutation.isPending || updateMutation.isPending;
  const itemType = salesOrder.type === "PRESTATION_SERVICE" ? "SERVICE" : "PRODUIT";
  const form = useForm<SalesOrderItemsSchema>({
    resolver: zodResolver(salesOrderItemsSchema),
    defaultValues: { items: [{ item_type: itemType, quantity: 1, unit_price: 0 }] },
  });
  const { reset } = form;
  const product = salesOrder.type === "PRODUIT_UNIQUE_MULTI_CHOIX" ? salesOrder.items?.findLast((row) => row.product_variant?.product)?.product_variant?.product : null;

  useEffect(() => {
    if (open) reset({ items: [item ? toFormValues(item) : { item_type: itemType, quantity: 1, unit_price: 0 }] });
  }, [open, item, itemType, reset]);

  function onSubmit({ items: [values] }: SalesOrderItemsSchema) {
    if (!values) return;
    const options = { onSuccess: () => onOpenChange(false), onError: (error: unknown) => applyApiErrors(error, form.setError, "items.0.") };
    if (!item) {
      createMutation.mutate({ ...values, label: values.label || undefined }, options);
      return;
    }
    // Un champ vidé doit être effacé : null est envoyé, undefined serait ignoré.
    const orNull = <T,>(value: T | undefined) => (value === undefined || value === "" ? null : value);
    updateMutation.mutate(
      {
        itemId: item.id,
        payload: {
          quantity: values.quantity,
          unit_price: values.unit_price,
          label: orNull(values.label),
          description: orNull(values.description),
          discount_amount: orNull(values.discount_amount),
          supplier_id: orNull(values.supplier_id),
          purchase_unit_price: orNull(values.purchase_unit_price),
          purchase_currency_id: orNull(values.purchase_currency_id),
          purchase_exchange_rate: orNull(values.purchase_exchange_rate),
          moq: orNull(values.moq),
          lead_time_days: orNull(values.lead_time_days),
          notes: orNull(values.notes),
        },
      },
      options,
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[640px]">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
            <DialogFormHeader title={translate(item ? "form.head.modifierLaLigne" : "form.head.ajouterUneLigne")} pending={isPending} />
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <SalesOrderItemFields
                index={0}
                currencyId={salesOrder.currency.id}
                clientId={salesOrder.client.id}
                suggestedProduct={product ? { value: product.id, label: product.name, description: product.reference ?? undefined } : null}
                fixedVariantLabel={item?.product_variant ? `${item.product_variant.sku} — ${item.product_variant.name}` : undefined}
              />
              {item ? (
                <FormSection title={translate("tab.attachments")}>
                  <AttachmentDropzone attachableType="sales_order_item" attachableId={item.id} mediaTypes={["PRODUCT_IMAGE", "OTHER"]} />
                </FormSection>
              ) : null}
            </div>
            <ItemEstimateBar order={salesOrder} item={item} />
            <DialogFormFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {translate("action.cancel")}
              </Button>
              <Button type="submit" loading={isPending}>
                {translate("action.save")}
              </Button>
            </DialogFormFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

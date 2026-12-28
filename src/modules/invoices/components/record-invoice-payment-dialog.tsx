"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField, FormSection } from "@/components/forms/form-section";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { invoicePaymentSchema, type InvoicePaymentSchema } from "../schemas/invoice-payment.schema";
import { useRecordInvoicePayment } from "../hooks/use-invoice-mutations";
import { usePaymentSubmit } from "@/modules/sales-orders/hooks/use-payment-submit";
import { OverpaymentDialog } from "@/modules/sales-orders/components/overpayment-dialog";
import { PAYMENT_METHOD_LABELS } from "@/modules/sales-orders/badges";
import { proposedPayment } from "@/modules/sales-orders/utils";
import type { SalesOrder } from "@/modules/sales-orders/types";
import type { Invoice } from "../types";
import { applyApiErrors } from "@/lib/http/form-errors";
import { localDateTime } from "@/lib/form-values";
import { amountStep } from "@/lib/money";
import { translate } from "@/i18n/translate";

/**
 * Doc/spec_pages_factures.md § 1.4 — même formulaire que « Enregistrer un
 * encaissement » (spec_pages_commandes.md), `invoice_id` fixé automatiquement
 * au document depuis lequel l'action est lancée, jamais visible ici.
 */
export function RecordInvoicePaymentDialog({
  open,
  onOpenChange,
  salesOrder,
  invoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salesOrder: SalesOrder;
  invoice: Invoice | null;
}) {
  const isCancelled = salesOrder.status === "ANNULEE";
  const defaultDirection = proposedPayment(salesOrder) ?? "ENCAISSEMENT";
  const mutation = useRecordInvoicePayment(salesOrder.id);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    control,
    formState: { errors },
  } = useForm<InvoicePaymentSchema>({
    resolver: zodResolver(invoicePaymentSchema),
    defaultValues: { direction: "ENCAISSEMENT", paid_at: localDateTime() },
  });

  useEffect(() => {
    if (open && invoice) {
      reset({ direction: defaultDirection, currency_id: invoice.currency.id, paid_at: localDateTime() });
    }
  }, [open, invoice, defaultDirection, reset]);

  const direction = watch("direction");
  const payment = usePaymentSubmit({
    open,
    record: (payload) => mutation.mutateAsync({ invoiceId: invoice!.id, payload }),
    onRecorded: () => onOpenChange(false),
    onError: (error) => applyApiErrors(error, setError),
  });

  if (!invoice) return null;

  function onSubmit(values: InvoicePaymentSchema) {
    return payment.submit({ ...values, paid_at: new Date(values.paid_at).toISOString(), external_reference: values.external_reference || undefined, notes: values.notes || undefined });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <DialogContent className="max-w-[560px]">
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader title={translate("t.paiementX", { a: invoice.invoice_number })} pending={mutation.isPending} />
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {isCancelled ? <p className="text-xs text-muted-foreground">{translate("payment.cancelledOrder")}</p> : null}
            <FormSection cols={2}>
              <FormField label={translate("field.sensDuMouvement")} htmlFor="direction">
                <Controller
                  control={control}
                  name="direction"
                  render={({ field }) => (
                    <Select value={field.value ?? "ENCAISSEMENT"} onValueChange={field.onChange}>
                      <SelectTrigger id="direction">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {defaultDirection === "REMBOURSEMENT" ? null : <SelectItem value="ENCAISSEMENT">{translate("t.encaissement")}</SelectItem>}
                        <SelectItem value="REMBOURSEMENT">{translate("t.remboursement")}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={`${translate("field.montant")} (${invoice.currency.code})`} htmlFor="amount" required error={errors.amount?.message}>
                <Input id="amount" type="number" step={amountStep(invoice.currency.code)} min={amountStep(invoice.currency.code)} {...register("amount")} />
              </FormField>
              <FormField label={translate("field.methodeDePaiement")} htmlFor="payment_method" required error={errors.payment_method?.message}>
                <Controller
                  control={control}
                  name="payment_method"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger id="payment_method">
                        <SelectValue placeholder={translate("ph.selectionner")} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("field.referenceExterne")} htmlFor="external_reference">
                <Input id="external_reference" {...register("external_reference")} />
              </FormField>
              <FormField label={translate("field.dateHeure")} htmlFor="paid_at" required error={errors.paid_at?.message}>
                <Input id="paid_at" type="datetime-local" {...register("paid_at")} />
              </FormField>
            </FormSection>
            <FormField label={translate("section.notes")} htmlFor="notes">
              <Textarea id="notes" {...register("notes")} rows={2} />
            </FormField>
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => onOpenChange(false)}>{translate("action.cancel")}</Button>
            <Button type="submit" loading={mutation.isPending}>
              {translate(direction === "REMBOURSEMENT" ? "payment.recordRefund" : "payment.record")}
            </Button>
          </DialogFormFooter>
        </form>
        <OverpaymentDialog payment={payment} currency={invoice.currency.code} isPending={mutation.isPending} />
      </DialogContent>
    </Dialog>
  );
}

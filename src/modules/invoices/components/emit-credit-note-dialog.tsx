"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { FormField } from "@/components/forms/form-section";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { creditNotePayload, creditNoteSchema, remainingQuantities, type CreditNoteSchema } from "../schemas/credit-note.schema";
import { useEmitCreditNote } from "../hooks/use-invoice-mutations";
import { useInvoice } from "../hooks/use-invoice";
import { useSalesOrderInvoices } from "../hooks/use-sales-order-invoices";
import { DocumentLanguageSelect, type DocumentLanguageChoice } from "./document-language-select";
import { formatCurrency } from "@/lib/format";
import { translate } from "@/i18n/translate";

/**
 * Doc/spec_pages_factures.md § 1.3 « Émettre un avoir » — accessible depuis
 * une ligne PROFORMA/FACTURE `EMISE` uniquement (jamais sur un AVOIR ni une
 * ligne `REMPLACEE`, filtré côté appelant). Avoir total par défaut (aucun
 * `items` envoyé) ; avoir partiel = lignes cochées avec quantité éditable,
 * au plus ce qui n'a pas encore été crédité.
 */
export function EmitCreditNoteDialog({
  open,
  onOpenChange,
  salesOrderId,
  invoiceId,
  currencyCode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salesOrderId: string;
  invoiceId: string | null;
  currencyCode: string;
}) {
  const invoiceQuery = useInvoice(invoiceId ?? undefined);
  const documentsQuery = useSalesOrderInvoices(salesOrderId);
  const mutation = useEmitCreditNote(salesOrderId);
  const items = invoiceQuery.data?.items ?? [];
  const remaining = remainingQuantities(items, documentsQuery.data ?? []);
  const [language, setLanguage] = useState<DocumentLanguageChoice>("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<CreditNoteSchema>({ resolver: zodResolver(creditNoteSchema(remaining)), defaultValues: { mode: "TOTAL", quantities: {} } });

  useEffect(() => {
    if (open) reset({ mode: "TOTAL", quantities: {} });
  }, [open, reset]);

  const mode = watch("mode");
  const quantities = watch("quantities");

  function onSubmit(values: CreditNoteSchema) {
    if (!invoiceId) return;
    mutation.mutate({ invoiceId, payload: { ...creditNotePayload(values), ...(language ? { language } : {}) } }, { onSuccess: () => onOpenChange(false) });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]">
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader
            title={translate("form.head.emettreUnAvoir")}
            subtitle={translate("t.laCommissionDOrigineResteDueIntegralementUnAvoirNeLaMo")}
            pending={mutation.isPending}
          />
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div className="flex gap-2">
              <Button type="button" variant={mode === "TOTAL" ? "default" : "outline"} size="sm" onClick={() => reset({ mode: "TOTAL", quantities: {}, reason: getValues("reason") })}>
                {translate("t.avoirTotal")}
              </Button>
              <Button type="button" variant={mode === "PARTIEL" ? "default" : "outline"} size="sm" onClick={() => setValue("mode", "PARTIEL")}>
                {translate("t.avoirPartiel")}
              </Button>
            </div>

            {invoiceQuery.isLoading || documentsQuery.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <div className="space-y-2 rounded-[10px] border border-border bg-background/40 p-3">
                {items.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center gap-3 text-sm">
                      {mode === "PARTIEL" ? (
                        <Checkbox
                          aria-label={item.label}
                          disabled={remaining[item.id] === 0}
                          checked={quantities[item.id] !== undefined}
                          onCheckedChange={(value) => {
                            setValue(`quantities.${item.id}`, value ? remaining[item.id] : undefined);
                            if (isSubmitted) void trigger("quantities");
                          }}
                        />
                      ) : null}
                      <span className="flex-1">{item.label}</span>
                      <span className="text-muted-foreground">{item.quantity} × {formatCurrency(item.unit_price, currencyCode)}</span>
                      {mode === "PARTIEL" && quantities[item.id] !== undefined ? (
                        <Input
                          type="number"
                          step="0.01"
                          aria-label={`${translate("field.quantite")} — ${item.label}`}
                          className="w-24"
                          {...register(`quantities.${item.id}`)}
                        />
                      ) : null}
                    </div>
                    {remaining[item.id] < Number(item.quantity) ? <p className="text-xs text-muted-foreground">{translate("creditNote.remaining", { x: remaining[item.id] })}</p> : null}
                    {errors.quantities?.[item.id]?.message ? <p role="alert" className="text-xs text-destructive">{errors.quantities[item.id]?.message}</p> : null}
                  </div>
                ))}
                {items.length === 0 ? <p className="text-sm text-muted-foreground">{translate("misc.aucuneLigneSurCeDocument")}</p> : null}
                {typeof errors.quantities?.message === "string" ? <p role="alert" className="text-xs text-destructive">{translate(errors.quantities.message)}</p> : null}
              </div>
            )}

            <FormField label={translate("field.motif")} htmlFor="reason">
              <Textarea id="reason" {...register("reason")} rows={2} placeholder={translate("ph.exRetourMarchandiseErreurDeFacturation")} />
            </FormField>
          </div>
          <DialogFormFooter className="justify-between">
            <DocumentLanguageSelect value={language} onChange={setLanguage} disabled={mutation.isPending} />
            <div className="flex gap-2.5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{translate("action.cancel")}</Button>
              <Button type="submit" loading={mutation.isPending}>
                {translate("t.confirmerLAvoir")}
              </Button>
            </div>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

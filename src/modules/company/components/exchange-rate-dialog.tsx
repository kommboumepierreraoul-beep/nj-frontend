"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, FormSection } from "@/components/forms/form-section";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { exchangeRateSchema, type ExchangeRateSchema } from "../schemas";
import { useAddExchangeRate } from "../hooks/use-company";
import type { AdminCurrency } from "../types";
import { applyApiErrors } from "@/lib/http/form-errors";
import { localDate } from "@/lib/form-values";
import { translate } from "@/i18n/translate";

/** Ajoute un taux du marché daté, dans la devise de l'agence — l'historique est en append seul, la conversion prend toujours le taux le plus récent ≤ date pertinente. */
export function ExchangeRateDialog({
  open,
  onOpenChange,
  currency,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currency: AdminCurrency | null;
}) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const addRate = useAddExchangeRate();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ExchangeRateSchema>({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: { effective_date: localDate() },
  });

  useEffect(() => {
    if (open) reset({ effective_date: localDate() });
  }, [open, reset]);

  function onSubmit(values: ExchangeRateSchema) {
    if (!currency) return;
    addRate.mutate({ id: currency.id, payload: values }, { onSuccess: () => onOpenChange(false), onError: (error) => applyApiErrors(error, setError) });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] p-0">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
          <DialogFormHeader
            title={translate("exchange.newMarketRate", { x: currency?.code ?? "" })}
            subtitle={translate("exchange.newMarketRateHint", { x: currency?.code ?? "", base: currency?.base_currency_code ?? "" })}
            pending={addRate.isPending}
          />
          <div className="space-y-5 px-6 py-5">
            <FormSection cols={2}>
              <FormField label={translate("exchange.rateLabel", { x: currency?.code ?? "", base: currency?.base_currency_code ?? "" })} htmlFor="rate" required error={errors.rate?.message}>
                <Input id="rate" type="number" step="any" min={0} {...register("rate")} />
              </FormField>
              <FormField label={translate("field.dateDEffet")} htmlFor="rate-date" required error={errors.effective_date?.message}>
                <Input id="rate-date" type="date" {...register("effective_date")} />
              </FormField>
            </FormSection>
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{translate("action.cancel")}</Button>
            <Button type="submit" loading={addRate.isPending}>
              {translate("t.enregistrerLeTaux")}
            </Button>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

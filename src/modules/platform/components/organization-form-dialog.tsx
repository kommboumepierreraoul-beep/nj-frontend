"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField, FormSection } from "@/components/forms/form-section";
import { ImageUploadField } from "@/components/forms/image-upload-field";
import { PhoneField } from "@/components/forms/phone-field";
import { DialogFormFooter, DialogFormHeader } from "@/components/forms/dialog-form-chrome";
import { usePlatformCurrencies } from "../hooks/use-platform-currencies";
import { newOrganizationSchema, type NewOrganizationSchema } from "../schemas/organization.schema";
import { useSaveOrganization } from "../hooks/use-organizations";
import type { Organization } from "../types";
import { applyApiErrors } from "@/lib/http/form-errors";
import { translate } from "@/i18n/translate";

export function OrganizationFormDialog({ open, onOpenChange, organization }: { open: boolean; onOpenChange: (open: boolean) => void; organization: Organization | null }) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const currencies = usePlatformCurrencies();
  const mutation = useSaveOrganization();
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors },
  } = useForm<NewOrganizationSchema>({ resolver: zodResolver(newOrganizationSchema) });

  useEffect(() => {
    if (!open) return;
    // En modification, le propriétaire n'est pas affiché : valeurs neutres, jamais envoyées.
    reset(
      organization
        ? { logo: undefined, name: organization.name, document_prefix: organization.document_prefix, default_currency_id: organization.default_currency_id, whatsapp_sender_number: organization.whatsapp_sender_number ? `+${organization.whatsapp_sender_number}` : "", owner_name: "-", owner_email: "non@utilise.fr" }
        : { logo: undefined, name: "", document_prefix: "", default_currency_id: undefined, whatsapp_sender_number: "", owner_name: "", owner_email: "" },
    );
  }, [open, organization, reset]);

  function onSubmit(values: NewOrganizationSchema) {
    const { name, document_prefix, default_currency_id, owner_name, owner_email, logo } = values;
    const fields = { name, document_prefix, default_currency_id, whatsapp_sender_number: values.whatsapp_sender_number.replace("+", "") || null, logo, remove_logo: logo === null && organization?.logo_url ? true : undefined };
    mutation.mutate(organization ? { id: organization.id, values: fields } : { values: { ...fields, owner_name, owner_email } }, { onSuccess: () => onOpenChange(false), onError: (error) => applyApiErrors(error, setError) });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]">
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader title={translate(organization ? "page.organizations.edit" : "page.organizations.new")} pending={mutation.isPending} />
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <FormSection cols={2}>
              <FormField label={translate("field.nom")} htmlFor="name" required error={errors.name?.message} span={2}>
                <Input id="name" {...register("name")} />
              </FormField>
              <FormField label={translate("field.logo")} htmlFor="logo" error={errors.logo?.message} span={2}>
                <Controller
                  control={control}
                  name="logo"
                  render={({ field }) => (
                    <ImageUploadField value={field.value} onChange={field.onChange} existingUrl={field.value === null ? undefined : (organization?.logo_url ?? undefined)} helpText={translate("platform.logoHelp")} />
                  )}
                />
              </FormField>
              <FormField label={translate("field.prefixeDesDocuments")} htmlFor="document_prefix" required error={errors.document_prefix?.message}>
                <Input id="document_prefix" placeholder="NJ" {...register("document_prefix")} />
              </FormField>
              <FormField label={translate("ph.devise")} htmlFor="default_currency_id" required error={errors.default_currency_id?.message}>
                <Controller
                  control={control}
                  name="default_currency_id"
                  render={({ field }) => (
                    <Select value={field.value ? String(field.value) : ""} onValueChange={field.onChange}>
                      <SelectTrigger id="default_currency_id">
                        <SelectValue placeholder={translate("ph.selectionner")} />
                      </SelectTrigger>
                      <SelectContent>
                        {(currencies.data ?? []).filter((currency) => currency.is_active).map((currency) => (
                          <SelectItem key={currency.id} value={String(currency.id)}>
                            {currency.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField label={translate("platform.whatsappSender")} htmlFor="whatsapp_sender_number" error={errors.whatsapp_sender_number?.message} span={2}>
                <Controller
                  control={control}
                  name="whatsapp_sender_number"
                  defaultValue=""
                  render={({ field: { value, onChange, onBlur, ref } }) => (
                    <PhoneField id="whatsapp_sender_number" value={value} onChange={onChange} onBlur={onBlur} ref={ref} invalid={Boolean(errors.whatsapp_sender_number)} />
                  )}
                />
                <p className="text-xs text-muted-foreground">{translate("platform.whatsappSenderHelp")}</p>
              </FormField>
            </FormSection>
            {organization ? null : (
              <FormSection title={translate("section.proprietaire")} cols={2}>
                <FormField label={translate("field.nomComplet")} htmlFor="owner_name" required error={errors.owner_name?.message}>
                  <Input id="owner_name" {...register("owner_name")} />
                </FormField>
                <FormField label={translate("t.email")} htmlFor="owner_email" required error={errors.owner_email?.message}>
                  <Input id="owner_email" type="email" {...register("owner_email")} />
                </FormField>
              </FormSection>
            )}
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {translate("action.cancel")}
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {translate("action.save")}
            </Button>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

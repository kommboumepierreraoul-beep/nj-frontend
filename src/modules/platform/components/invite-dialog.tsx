"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, FormSection } from "@/components/forms/form-section";
import { DialogFormFooter, DialogFormHeader } from "@/components/forms/dialog-form-chrome";
import { ownerSchema, type OwnerSchema } from "../schemas/organization.schema";
import { applyApiErrors } from "@/lib/http/form-errors";
import { translate } from "@/i18n/translate";

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  hint: string;
  isPending: boolean;
  onSubmit: (values: OwnerSchema, options: { onSuccess: () => void; onError: (error: unknown) => void }) => void;
}

/** Nom et email d'une personne à inviter : propriétaire d'une organisation ou super administrateur. */
export function InviteDialog({ open, onOpenChange, title, hint, isPending, onSubmit }: InviteDialogProps) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const { register, handleSubmit, reset, setError, formState } = useForm<OwnerSchema>({ resolver: zodResolver(ownerSchema), defaultValues: { full_name: "", email: "" } });

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px]">
        <form onSubmit={handleSubmit((values) => onSubmit(values, { onSuccess: () => onOpenChange(false), onError: (error) => applyApiErrors(error, setError) }))} className="flex min-h-0 flex-col">
          <DialogFormHeader title={title} subtitle={hint} pending={isPending} />
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <FormSection>
              <FormField label={translate("field.nomComplet")} htmlFor="invite-name" required error={formState.errors.full_name?.message}>
                <Input id="invite-name" {...register("full_name")} />
              </FormField>
              <FormField label={translate("t.email")} htmlFor="invite-email" required error={formState.errors.email?.message}>
                <Input id="invite-email" type="email" {...register("email")} />
              </FormField>
            </FormSection>
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {translate("action.cancel")}
            </Button>
            <Button type="submit" loading={isPending}>
              {translate("platform.invite")}
            </Button>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

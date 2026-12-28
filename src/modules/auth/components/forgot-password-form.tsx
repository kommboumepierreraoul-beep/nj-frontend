"use client";

import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordSchema } from "../schemas/forgot-password.schema";
import { useForgotPassword } from "../hooks/use-forgot-password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { translate } from "@/i18n/translate";

export function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchema>({ resolver: zodResolver(forgotPasswordSchema) });

  if (forgotPassword.isSuccess) {
    return (
      <p className="text-sm text-muted-foreground">
        {translate("t.forgotSent")}
      </p>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit((values) => forgotPassword.mutate(values.email))} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="email">{translate("t.email")}</Label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      {forgotPassword.isError && (
        <p role="alert" className="text-sm text-destructive">
          {translate("t.forgotFailed")}
        </p>
      )}
      <Button type="submit" className="h-12 w-full" disabled={forgotPassword.isPending}>
        {forgotPassword.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {translate("t.forgotSending")}
          </>
        ) : (
          translate("t.forgotSubmit")
        )}
      </Button>
    </form>
  );
}

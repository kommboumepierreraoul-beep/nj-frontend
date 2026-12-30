"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordSchema } from "../schemas/reset-password.schema";
import { useResetPassword } from "../hooks/use-reset-password";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

/** Un lien périmé ou déjà utilisé se remplace depuis la page « mot de passe oublié ». */
function NewLink({ message }: { message: string }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}{" "}
      <Link href={routes.auth.forgotPassword} className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4">
        {translate("t.requestNewLink")}
      </Link>
    </p>
  );
}

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";
  const resetPassword = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordSchema>({ resolver: zodResolver(resetPasswordSchema) });

  if (!token || !email) {
    return <NewLink message={translate("t.lienDeReinitialisationInvalideOuIncomplet")} />;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((values) => resetPassword.mutate({ ...values, token, email }))}
      noValidate
    >
      <div className="space-y-1.5">
        <Label htmlFor="password">{translate("t.newPassword")}</Label>
        <PasswordInput id="password" autoComplete="new-password" {...register("password")} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password_confirmation">{translate("t.confirmation")}</Label>
        <PasswordInput id="password_confirmation" autoComplete="new-password" {...register("password_confirmation")} />
        {errors.password_confirmation && (
          <p className="text-sm text-destructive">{errors.password_confirmation.message}</p>
        )}
      </div>
      {resetPassword.isError ? <NewLink message={resetPassword.error.message} /> : null}
      <Button type="submit" className="h-12 w-full" loading={resetPassword.isPending}>
        {resetPassword.isPending ? translate("t.reinitialisation") : translate("t.reinitialiserLeMotDePasse")}
      </Button>
    </form>
  );
}

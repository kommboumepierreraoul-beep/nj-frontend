"use client";

import { Check, Circle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { changePasswordSchema, type ChangePasswordSchema } from "../schemas/change-password.schema";
import { authApi } from "../api/auth.api";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { useIsDemo } from "@/hooks/use-is-demo";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";
import { cn } from "@/lib/utils";

/** Doc/spec_pages_utilisateurs.md § B2 « Carte Changer mon mot de passe » — reste sur place après succès (contrairement à A5, qui redirige au tableau de bord après un changement obligatoire). */
export function AccountChangePasswordCard() {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const isDemo = useIsDemo();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid, touchedFields },
  } = useForm<ChangePasswordSchema>({ resolver: zodResolver(changePasswordSchema), mode: "onTouched" });

  const [password = "", confirmation = ""] = watch(["password", "password_confirmation"]);
  const matches = confirmation !== "" && confirmation === password;
  // Dès le premier caractère différent, sans gêner une saisie encore incomplète.
  const differs = !matches && confirmation !== "" && (touchedFields.password_confirmation || !password.startsWith(confirmation));

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordSchema) => authApi.changePassword(values),
    onSuccess: () => {
      toast.success(translate("toast.motDePasseModifieVosAutresSessionsOntEteDeconnectees"));
      reset();
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.echecModification")),
  });

  return (
    <section aria-labelledby="password-title" className="rounded-[14px] border border-border bg-surface p-5">
      <h2 id="password-title" className="text-sm font-semibold text-foreground">{translate("field.motDePasseSimple")}</h2>
      <p className="mt-1 text-xs text-muted-foreground">{translate(isDemo ? "demo.noPassword" : "security.passwordHint")}</p>
      <form className="mt-4 space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="current_password">{translate("t.currentPassword")}</Label>
          <PasswordInput id="current_password" disabled={isDemo} autoComplete="current-password" {...register("current_password")} />
          {errors.current_password && <p className="text-sm text-destructive">{errors.current_password.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{translate("t.newPassword")}</Label>
          <PasswordInput id="password" disabled={isDemo} autoComplete="new-password" aria-describedby="password_rule" {...register("password")} />
          <Rule id="password_rule" ok={password.length >= 8}>
            {translate("security.ruleLength")}
          </Rule>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password_confirmation">{translate("security.confirmPassword")}</Label>
          <PasswordInput id="password_confirmation" disabled={isDemo} autoComplete="new-password" aria-invalid={differs || undefined} aria-describedby="password_match" {...register("password_confirmation")} />
          <div id="password_match" aria-live="polite">
            {differs ? <p className="text-sm text-destructive">{translate("t.passwordMismatch")}</p> : <Rule ok={matches}>{translate("security.ruleMatch")}</Rule>}
          </div>
        </div>
        <Button type="submit" loading={mutation.isPending} className="w-full" disabled={isDemo || !isValid}>
          {mutation.isPending ? translate("t.enregistrementEnCours") : translate("t.changePassword")}
        </Button>
      </form>
    </section>
  );
}

function Rule({ id, ok, children }: { id?: string; ok: boolean; children: string }) {
  const Icon = ok ? Check : Circle;
  return (
    <p id={id} className={cn("flex items-center gap-1.5 text-xs", ok ? "text-success" : "text-muted-foreground")}>
      <Icon aria-hidden className={ok ? "h-3.5 w-3.5" : "h-3 w-3"} />
      {children}
      {ok ? <span className="sr-only">{translate("security.ruleOk")}</span> : null}
    </p>
  );
}

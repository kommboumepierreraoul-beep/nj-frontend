import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPage } from "@/modules/auth/components/auth-page";
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form";

export const metadata: Metadata = { title: "Réinitialisation du mot de passe — NJ Global Trade" };

export default function ResetPasswordPage() {
  return (
    <AuthPage eyebrow="t.authEyebrowReset" title="t.authResetTitle">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthPage>
  );
}

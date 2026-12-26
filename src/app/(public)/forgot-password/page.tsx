import type { Metadata } from "next";
import { AuthPage } from "@/modules/auth/components/auth-page";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié — NJ Global Trade" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage eyebrow="t.authEyebrowForgot" title="t.authForgotTitle" intro="t.authForgotIntro">
      <ForgotPasswordForm />
    </AuthPage>
  );
}

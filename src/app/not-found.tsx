"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { homeRoute } from "@/config/space";
import { useAuthStore } from "@/stores/auth.store";
import { useT } from "@/i18n";

export default function NotFound() {
  const t = useT();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPlatformAdmin = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <h1 className="text-2xl font-semibold text-foreground">{t("t.notFoundTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("t.notFoundText")}</p>
      <Link href={isAuthenticated ? homeRoute(isPlatformAdmin) : routes.home} className="flex min-h-11 items-center text-sm font-medium text-link underline-offset-4 hover:underline">
        {t(isAuthenticated ? "t.backToSpace" : "t.backToHome")}
      </Link>
    </main>
  );
}

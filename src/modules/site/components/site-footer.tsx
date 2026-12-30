"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CONTACT } from "@/config/demo";
import { routes } from "@/config/routes";
import { useT } from "@/i18n";

export function SiteFooter({ home = false }: { home?: boolean }) {
  const t = useT();
  return (
    <footer className="foot">
      <div className="wrap">
        <BrandLogo onDark />
        <nav aria-label={t("site.nav.footer")}>
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          <Link href={home ? routes.privacy : routes.home}>{t(home ? "site.privacy" : "site.back")}</Link>
        </nav>
        <p>© {new Date().getFullYear()} NJ Global Trade Co. Ltd</p>
      </div>
    </footer>
  );
}

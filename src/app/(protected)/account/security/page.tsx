"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { AccountChangePasswordCard } from "@/modules/auth/components/account-change-password-card";
import { SessionsCard } from "@/modules/auth/components/sessions-card";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

/** Doc/spec_pages_utilisateurs.md § B2 « Sécurité & sessions ». */
export default function AccountSecurityPage() {
  return (
    <div className="space-y-6">
      <PageHeader breadcrumbs={[{ label: translate("header.profile"), href: routes.account.profile }, { label: translate("t.securite") }]} title={translate("page.security.title")} description={translate("page.security.desc")} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
        <SessionsCard />
        <AccountChangePasswordCard />
      </div>
    </div>
  );
}

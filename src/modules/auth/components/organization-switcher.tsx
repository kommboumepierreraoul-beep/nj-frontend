"use client";

import { useAuthStore } from "@/stores/auth.store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

/** Organisation active : simple nom s'il n'y en a qu'une, sélecteur sinon. */
export function OrganizationSwitcher({ className, plainClassName }: { className?: string; plainClassName?: string }) {
  const user = useAuthStore((state) => state.user);
  const selectOrganization = useAuthStore((state) => state.selectOrganization);
  if (!user?.organization) return null;

  if (user.organizations.length === 1) {
    return <span className={cn("max-w-[220px] truncate text-[13px] font-semibold text-foreground", plainClassName ? "" : className)}>{user.organization.name}</span>;
  }

  return (
    <Select
      value={String(user.organization.id)}
      onValueChange={(value) => {
        selectOrganization(value);
        // Rechargement complet : aucune donnée de l'organisation quittée ne reste en mémoire.
        window.location.assign(routes.dashboard.home);
      }}
    >
      <SelectTrigger className={cn("w-[220px] max-w-full shrink-0 [&>span]:block [&>span]:truncate", className)} aria-label={translate("t.organisationActive")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {user.organizations.map((organization) => (
          <SelectItem key={organization.id} value={String(organization.id)}>
            {organization.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

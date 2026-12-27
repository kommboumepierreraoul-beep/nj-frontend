"use client";

import { Lock } from "lucide-react";
import { EmptyState } from "@/components/data-display/empty-state";
import { usePermission } from "@/hooks/use-permission";
import { translate } from "@/i18n/translate";

/** Écran réservé : le contenu n'est pas monté, donc aucun appel refusé ne part vers l'API. */
export function RequirePermission({ code, children }: { code: string; children: React.ReactNode }) {
  if (usePermission(code)) return children;
  return <EmptyState size="lg" icon={Lock} title={translate("access.deniedTitle")} description={translate("access.deniedText")} />;
}

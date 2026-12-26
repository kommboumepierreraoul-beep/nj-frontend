"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCircle2, Mail, Pencil, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/data-display/page-header";
import { TableSection } from "@/components/data-display/table-section";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/data-display/error-state";
import { InfoBanner } from "@/components/data-display/info-banner";
import { useAuthStore } from "@/stores/auth.store";
import { useNotificationPreferences, useUpdateNotificationPreferences } from "@/modules/notifications/hooks/use-notification-preferences";
import { CATEGORY_HELP_TEXT, CATEGORY_ICON_BOX_CLASSES, CATEGORY_ICONS, CATEGORY_PREFERENCE_LABELS } from "@/modules/notifications/badges";
import { cn } from "@/lib/utils";
import { routes } from "@/config/routes";
import type { NotificationCategory, NotificationPreference } from "@/modules/notifications/types";
import { translate } from "@/i18n/translate";

// Achats et analyse des flux sont désactivés : aucune notification n'en part.
const CATEGORY_ORDER: NotificationCategory[] = ["COMMANDE", "PAIEMENT", "RELANCE", "SECURITE"];

/**
 * Doc/spec_pages_notifications.md § 3 « Préférences de notification » —
 * ressource personnelle, une ligne par catégorie active.
 */
export default function NotificationPreferencesPage() {
  const router = useRouter();
  const email = useAuthStore((state) => state.user?.email);
  const query = useNotificationPreferences();
  const updateMutation = useUpdateNotificationPreferences();

  /**
   * Valeurs reçues de l'API, complétées à `false` pour toute catégorie
   * absente de la réponse. `overrides` ne garde que ce que l'utilisateur a
   * modifié localement depuis le chargement — fusionné par-dessus au rendu,
   * plutôt qu'une copie locale synchronisée via un effet (évite un
   * `setState` dans un effet pour une simple dérivation de données serveur).
   */
  const serverValues = useMemo(() => {
    const map: Record<NotificationCategory, boolean> = { COMMANDE: false, ACHAT: false, PAIEMENT: false, RELANCE: false, FLUX: false, SECURITE: false };
    for (const preference of query.data ?? []) {
      map[preference.category] = preference.email_enabled;
    }
    return map;
  }, [query.data]);
  const [overrides, setOverrides] = useState<Partial<Record<NotificationCategory, boolean>>>({});
  const emailEnabled = { ...serverValues, ...overrides };

  /** Catégories dont la valeur locale diffère de la dernière valeur enregistrée — pilote le badge « Modifié », le fond de ligne et l'activation des boutons Enregistrer/Annuler (NJ Global Trade Preferences Notifications.dc.html `dirtyKeys()`). */
  const dirtyCategories = CATEGORY_ORDER.filter((category) => emailEnabled[category] !== serverValues[category]);
  const isDirty = dirtyCategories.length > 0;
  const enabledCount = CATEGORY_ORDER.filter((category) => emailEnabled[category]).length;

  function handleSave() {
    const preferences: NotificationPreference[] = CATEGORY_ORDER.map((category) => ({ category, email_enabled: emailEnabled[category] }));
    updateMutation.mutate({ preferences });
  }

  function handleReset() {
    setOverrides({});
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Tableau de bord", href: routes.dashboard.home }, { label: "Mon espace" }, { label: translate("guide.p.preferencesDeNotification") }]}
        title={translate("page.notifPrefs.title")}
        badges={<Badge tone={enabledCount > 0 ? "warning" : "neutral"}>{enabledCount} / {CATEGORY_ORDER.length} par email</Badge>}
        description={translate("page.notifPrefs.desc")}
        actions={
          <>
            <Button variant="outline" onClick={() => router.push(routes.notifications.list)}>
              <Bell className="h-4 w-4" />
              Mes notifications
            </Button>
          </>
        }
      />

      <InfoBanner>
        Vous recevrez toujours ces notifications dans l&apos;application. Activez ici l&apos;envoi par email en plus.
      </InfoBanner>

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: CATEGORY_ORDER.length }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <TableSection
          title={translate("page.notifPrefs.section")}
          hint={translate("t.uneLigneParCategorieDeNotificationPersonnel")}
          action={
            email ? (
              <span className="flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-[11.5px] font-semibold text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                {email}
              </span>
            ) : undefined
          }
        >
          <div className="divide-y divide-border">
            {CATEGORY_ORDER.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const enabled = emailEnabled[category];
              const changed = enabled !== serverValues[category];
              return (
                <div key={category} className={cn("flex flex-col gap-3.5 px-[18px] py-3.5 sm:grid sm:grid-cols-[minmax(220px,1fr)_auto] sm:items-center", changed && "bg-accent-bg/40")}>
                  <div className="flex min-w-0 items-start gap-3">
                    <span className={cn("flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px]", CATEGORY_ICON_BOX_CLASSES[category])}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{CATEGORY_PREFERENCE_LABELS[category]}</span>
                        {changed ? <Badge tone="warning">{translate("t.modifie")}</Badge> : null}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{CATEGORY_HELP_TEXT[category]}</p>
                    </div>
                  </div>
                  <label className="flex w-fit cursor-pointer items-center gap-2.5">
                    <span className={cn("text-xs font-medium whitespace-nowrap sm:w-[96px] sm:text-right", enabled ? "text-foreground" : "text-text-tertiary")}>{enabled ? translate("t.emailActive") : translate("t.emailDesactive")}</span>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(value) => setOverrides((prev) => ({ ...prev, [category]: value }))}
                      aria-label={`${CATEGORY_PREFERENCE_LABELS[category]} : ${enabled ? translate("t.nePlusRecevoirCetteCategorieParEmail") : translate("t.recevoirAussiCetteCategorieParEmail")}`}
                    />
                  </label>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-background px-[18px] py-3.5">
            <div className="flex items-center gap-2">
              {isDirty ? <Pencil className="h-[15px] w-[15px] shrink-0 text-accent-hover" /> : <CheckCircle2 className="h-[15px] w-[15px] shrink-0 text-success" />}
              <p className={cn("text-xs font-medium", isDirty ? "text-accent-hover" : "text-success")}>
                {isDirty ? `${dirtyCategories.length} ligne${dirtyCategories.length > 1 ? "s" : ""} modifiée${dirtyCategories.length > 1 ? "s" : ""} et pas encore enregistrée(s).` : "Aucune modification en attente — l'état affiché est celui enregistré."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleReset} disabled={!isDirty}>
                <RotateCcw className="h-4 w-4" />
                Annuler les modifications
              </Button>
              <Button onClick={handleSave} loading={updateMutation.isPending} disabled={!isDirty}>
                <Save className="h-4 w-4" />
                Enregistrer
              </Button>
            </div>
          </div>
        </TableSection>
      )}
    </div>
  );
}

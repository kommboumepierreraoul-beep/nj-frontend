"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { InfoBanner } from "@/components/data-display/info-banner";
import { PageHeader } from "@/components/data-display/page-header";
import { PdfPreview } from "@/components/data-display/pdf-viewer";
import { FormField, FormSection } from "@/components/forms/form-section";
import { routes } from "@/config/routes";
import { endpoints } from "@/lib/http/endpoints";
import { formatCurrency, formatNumber } from "@/lib/format";
import { translate } from "@/i18n/translate";
import type { SalesOrder } from "@/modules/sales-orders/types";
import { proformaComparativeSchema, type ProformaComparativeSchema } from "../schemas/proforma-comparative.schema";
import { useEmitProforma } from "../hooks/use-invoice-mutations";
import { useProformaDefaults } from "../hooks/use-proforma-defaults";
import type { ProformaComparativeLevelDetails, ProformaComparativeProposalPayload } from "../types";
import { DocumentLanguageSelect, type DocumentLanguageChoice } from "./document-language-select";

const LEVEL_LABELS: Record<string, string> = {
  get PREMIER_CHOIX() { return translate("dashboard.variantLevel.PREMIER_CHOIX"); },
  get DEUXIEME_CHOIX() { return translate("dashboard.variantLevel.DEUXIEME_CHOIX"); },
  get TROISIEME_CHOIX() { return translate("dashboard.variantLevel.TROISIEME_CHOIX"); },
  get STANDARD() { return translate("dashboard.variantLevel.STANDARD"); },
};

const LEVELS = [
  { formKey: "premier_choix", apiKey: "PREMIER_CHOIX", get title() { return translate("t.premierChoixPremium"); } },
  { formKey: "deuxieme_choix", apiKey: "DEUXIEME_CHOIX", get title() { return translate("t.deuxiemeChoixMeilleurCompromis"); } },
  { formKey: "troisieme_choix", apiKey: "TROISIEME_CHOIX", get title() { return translate("t.troisiemeChoixVolumeNegocie"); } },
] as const;

function linesToArray(text?: string): string[] | undefined {
  const lines = (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : undefined;
}

/**
 * Valeurs par défaut renvoyées par `GET /sales-orders/{id}/proforma-defaults`
 * (arguments par variante + notes société) -> valeurs initiales du formulaire
 * (listes jointes « une par ligne »). L'émetteur part de ce pré-remplissage et
 * l'ajuste avant d'émettre.
 */
function defaultsToForm(defaults: ProformaComparativeProposalPayload): Partial<ProformaComparativeSchema> {
  const values: Record<string, string> = {};
  for (const level of LEVELS) {
    const details = defaults[level.apiKey];
    values[`${level.formKey}_points_forts`] = (details?.points_forts ?? []).join("\n");
    values[`${level.formKey}_points_attention`] = (details?.points_attention ?? []).join("\n");
    values[`${level.formKey}_recommandation`] = details?.recommandation ?? "";
  }
  values.conditions_commerciales = defaults.notes?.conditions_commerciales ?? "";
  values.delai_production = defaults.notes?.delai_production ?? "";
  values.paiement = defaults.notes?.paiement ?? "";
  values.douane_livraison = defaults.notes?.douane_livraison ?? "";
  return values as Partial<ProformaComparativeSchema>;
}

/** Une seule offre retenue : le serveur émet la proforma simple de cette offre. */
export function EmitProformaScreen({ salesOrder }: { salesOrder: SalesOrder }) {
  const comparative = salesOrder.type === "PRODUIT_UNIQUE_MULTI_CHOIX" && salesOrder.items?.filter((item) => item.is_selected).length !== 1;
  return comparative ? <ComparativeProforma salesOrder={salesOrder} /> : <SimpleProforma salesOrder={salesOrder} />;
}

/** Saisie à gauche, document exact à droite. Sur petit écran, le document suit la saisie. */
function Layout({
  salesOrder,
  title,
  details,
  disabled,
  onSubmit,
  onChange,
  children,
}: {
  salesOrder: SalesOrder;
  title: string;
  /** Arguments saisis ; absents, le serveur reprend ceux qui sont enregistrés. */
  details?: ProformaComparativeProposalPayload;
  disabled?: boolean;
  /** Arguments à émettre, ou rien si la saisie est invalide. */
  onSubmit: (emit: (details?: ProformaComparativeProposalPayload) => void) => void;
  onChange?: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const mutation = useEmitProforma(salesOrder.id);
  const [language, setLanguage] = useState<DocumentLanguageChoice>("");
  const english = (language || salesOrder.client.preferred_language) === "EN";
  const back = `${routes.salesOrders.detail(salesOrder.id)}?tab=documents`;

  const payload = (proposal_details?: ProformaComparativeProposalPayload) => ({
    ...(proposal_details ? { proposal_details } : {}),
    ...(language ? { language } : {}),
  });

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: translate("nav.salesOrders.list"), href: routes.salesOrders.list },
          { label: salesOrder.reference, href: routes.salesOrders.detail(salesOrder.id) },
          { label: title },
        ]}
        title={title}
      />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit((proposal) => mutation.mutate(payload(proposal), { onSuccess: () => router.push(back) }));
        }}
        onChange={onChange}
        aria-busy={mutation.isPending}
        className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:h-[calc(100dvh-13rem)] lg:min-h-[480px] lg:grid-cols-[minmax(340px,2fr)_minmax(0,3fr)]"
      >
        <div className="flex min-h-0 flex-col rounded-[14px] border border-border bg-surface">
          <div className="min-h-0 flex-1 space-y-5 p-5 lg:overflow-y-auto">
            <DocumentLanguageSelect value={language} onChange={setLanguage} disabled={mutation.isPending} />
            {english ? <InfoBanner>{translate("proforma.englishNotice")}</InfoBanner> : null}
            {children}
          </div>
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-border px-5 py-4">
            <Button asChild variant="outline">
              <Link href={back}>{translate("action.cancel")}</Link>
            </Button>
            <Button type="submit" loading={mutation.isPending} disabled={disabled}>
              {translate("t.confirmerLEmission")}
            </Button>
          </div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-col gap-2">
          <PdfPreview
            source={{
              title: translate("pdf.proformaPreview"),
              fileName: `${salesOrder.reference}.pdf`,
              path: endpoints.salesOrders.previewProforma(salesOrder.id),
              body: payload(details),
            }}
            className="h-[80dvh] lg:h-auto lg:min-h-0 lg:flex-1"
          />
          <p className="text-xs text-muted-foreground">{translate("pdf.exact")}</p>
        </div>
      </form>
    </div>
  );
}

function SimpleProforma({ salesOrder }: { salesOrder: SalesOrder }) {
  const lines = (salesOrder.items ?? []).filter((item) => item.is_selected);

  return (
    <Layout salesOrder={salesOrder} title={translate("t.emettreUneProforma")} disabled={lines.length === 0} onSubmit={(emit) => emit()}>
      {lines.length > 0 ? (
        <ul className="divide-y divide-border rounded-[10px] border border-border text-[13px]">
          {lines.map((item) => (
            <li key={item.id} className="px-3.5 py-2.5">
              <p className="font-semibold text-foreground">{item.product_variant?.name ?? item.label}</p>
              <p className="mt-0.5 tabular-nums text-muted-foreground">
                {formatNumber(item.quantity)} × {formatCurrency(item.unit_price, salesOrder.currency.code)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <InfoBanner>{translate("proforma.noLine")}</InfoBanner>
      )}
    </Layout>
  );
}

function ComparativeProforma({ salesOrder }: { salesOrder: SalesOrder }) {
  "use no memo"; // register() mis en cache par le compilateur React ne suit plus les champs après reset().
  const defaultsQuery = useProformaDefaults(salesOrder.id, true);
  const [draft, setDraft] = useState<ProformaComparativeProposalPayload>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const options = (salesOrder.items ?? []).filter((item) => item.is_proposed_option || item.is_selected);
  const { register, handleSubmit, reset, getValues } = useForm<ProformaComparativeSchema>({ resolver: zodResolver(proformaComparativeSchema), defaultValues: {} });

  // Une seule fois : un rechargement en arrière-plan n'écrase pas la saisie.
  const prefilled = useRef(false);
  useEffect(() => {
    if (!defaultsQuery.data || prefilled.current) return;
    prefilled.current = true;
    reset(defaultsToForm(defaultsQuery.data));
  }, [defaultsQuery.data, reset]);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Un champ vidé part vide : le serveur ne remet pas alors l'argument enregistré. */
  function toPayload(values: ProformaComparativeSchema, filled = defaultsQuery.isSuccess) {
    const proposal_details: ProformaComparativeProposalPayload = {};

    for (const level of LEVELS) {
      const details: ProformaComparativeLevelDetails = {};
      const pointsForts = linesToArray(values[`${level.formKey}_points_forts` as keyof ProformaComparativeSchema] as string | undefined);
      const pointsAttention = linesToArray(values[`${level.formKey}_points_attention` as keyof ProformaComparativeSchema] as string | undefined);
      const recommandation = (values[`${level.formKey}_recommandation` as keyof ProformaComparativeSchema] as string | undefined)?.trim();
      if (pointsForts || filled) details.points_forts = pointsForts ?? [];
      if (pointsAttention || filled) details.points_attention = pointsAttention ?? [];
      if (recommandation || filled) details.recommandation = recommandation ?? "";
      if (Object.keys(details).length > 0) proposal_details[level.apiKey] = details;
    }

    const empty = filled ? "" : undefined;
    const notes = {
      conditions_commerciales: values.conditions_commerciales?.trim() || empty,
      delai_production: values.delai_production?.trim() || empty,
      paiement: values.paiement?.trim() || empty,
      douane_livraison: values.douane_livraison?.trim() || empty,
    };
    if (filled || Object.values(notes).some(Boolean)) proposal_details.notes = notes;

    return proposal_details;
  }

  /** L'aperçu suit la saisie, une fois que l'on s'arrête d'écrire. */
  function refreshPreview() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDraft(toPayload(getValues())), 400);
  }

  return (
    <Layout
      salesOrder={salesOrder}
      title={translate("form.head.emettreUneProformaComparative")}
      details={draft}
      disabled={defaultsQuery.isLoading}
      onChange={refreshPreview}
      onSubmit={(emit) => void handleSubmit((values) => emit(toPayload(values)))()}
    >
      <p className="text-[13px] leading-[1.55] text-muted-foreground">
        {defaultsQuery.isLoading ? translate("t.chargementDesArgumentsEnregistres") : translate("t.preRempliDepuisLesFichesVariantesEtLesParametresEn")}
      </p>

        {options.length > 0 ? (
          <div className="rounded-[10px] border border-border bg-background/40 p-3">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{translate("misc.optionsProposeesAuClient")}</p>
            <div className="space-y-1.5 text-xs">
              {options.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                      {LEVEL_LABELS[item.option_level ?? item.product_variant?.level ?? ""] ?? "—"}
                    </span>
                    <span className="truncate">{item.product_variant ? `${item.product_variant.sku} — ${item.product_variant.name}` : item.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {formatNumber(item.quantity)} × {formatCurrency(item.unit_price, salesOrder.currency.code)}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-text-quaternary">
              {translate("t.renseignezCiDessousLesArgumentsParNiveauIlsApparaiss")}
            </p>
          </div>
        ) : null}

        {LEVELS.map((level) => (
          <FormSection key={level.formKey} title={level.title} cols={1}>
            <FormField label={translate("field.pointsForts")} htmlFor={`${level.formKey}_points_forts`}>
              <Textarea id={`${level.formKey}_points_forts`} {...register(`${level.formKey}_points_forts` as keyof ProformaComparativeSchema)} rows={2} placeholder={translate("ph.pointsFortsExemple")} />
            </FormField>
            <FormField label={translate("field.pointsDAttention")} htmlFor={`${level.formKey}_points_attention`}>
              <Textarea id={`${level.formKey}_points_attention`} {...register(`${level.formKey}_points_attention` as keyof ProformaComparativeSchema)} rows={2} placeholder={translate("ph.unPointParLigne")} />
            </FormField>
            <FormField label={translate("field.recommandation")} htmlFor={`${level.formKey}_recommandation`}>
              <Input id={`${level.formKey}_recommandation`} {...register(`${level.formKey}_recommandation` as keyof ProformaComparativeSchema)} placeholder={translate("ph.exRecommandePourUnPremierEssai")} />
            </FormField>
          </FormSection>
        ))}

        <FormSection title={translate("section.notesConditions")} cols={2}>
          <FormField label={translate("field.conditionsCommerciales")} htmlFor="conditions_commerciales">
            <Textarea id="conditions_commerciales" {...register("conditions_commerciales")} rows={2} />
          </FormField>
          <FormField label={translate("field.delaiDeProduction")} htmlFor="delai_production">
            <Textarea id="delai_production" {...register("delai_production")} rows={2} />
          </FormField>
          <FormField label={translate("field.paiement")} htmlFor="paiement">
            <Textarea id="paiement" {...register("paiement")} rows={2} />
          </FormField>
          <FormField label={translate("field.douaneLivraison")} htmlFor="douane_livraison">
            <Textarea id="douane_livraison" {...register("douane_livraison")} rows={2} />
          </FormField>
        </FormSection>
    </Layout>
  );
}

"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { TableSection } from "@/components/data-display/table-section";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { useCountries } from "@/modules/reference-data/hooks/use-countries";
import { formatPercent, formatRate } from "@/lib/format";
import { translate } from "@/i18n/translate";
import { appliedRates } from "../exchange";
import { useExchangeSettingMutations, useExchangeSettings } from "../hooks/use-company";
import type { AdminCurrency, ExchangeSetting } from "../types";
import { ExchangeSettingDialog } from "./exchange-setting-dialog";

/** Taux pratiqués par l'agence : un réglage par devise, avec des exceptions selon le pays du client. */
export function ExchangeSettingsSection({ currencies, baseCode, canManage }: { currencies: AdminCurrency[]; baseCode: string; canManage: boolean }) {
  const query = useExchangeSettings();
  const countries = useCountries();
  const { remove } = useExchangeSettingMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ExchangeSetting | null>(null);
  const [toDelete, setToDelete] = useState<ExchangeSetting | null>(null);

  const currencyOf = (row: ExchangeSetting) => currencies.find((currency) => currency.id === row.currency_id);
  const ratesOf = (row: ExchangeSetting) => appliedRates(currencyOf(row)?.latest_rate, row);
  const countryName = (row: ExchangeSetting) => (row.country_id ? (countries.data?.find((country) => country.id === row.country_id)?.name ?? "—") : translate("exchange.allCountries"));
  // Le réglage général d'une devise, puis ses exceptions.
  const settings = [...(query.data ?? [])].sort(
    (a, b) => (currencyOf(a)?.code ?? "").localeCompare(currencyOf(b)?.code ?? "") || Number(Boolean(a.country_id)) - Number(Boolean(b.country_id)) || countryName(a).localeCompare(countryName(b)),
  );

  const columns: DataTableColumn<ExchangeSetting>[] = [
    { key: "currency", header: translate("col.currency"), render: (row) => <span className="font-semibold text-foreground">{currencyOf(row)?.code ?? "—"}</span> },
    { key: "country", header: translate("exchange.clientCountry"), render: countryName },
    { key: "rule", header: translate("exchange.rule"), render: (row) => (row.margin_percent === null ? translate("exchange.modeRates") : translate("exchange.marginOf", { x: formatPercent(row.margin_percent, 2) })) },
    { key: "purchase", header: translate("exchange.purchaseColumn", { base: baseCode }), render: (row) => formatRate(ratesOf(row).purchase) },
    { key: "sale", header: translate("exchange.saleColumn", { base: baseCode }), render: (row) => formatRate(ratesOf(row).sale) },
    {
      key: "actions",
      header: "",
      width: "100px",
      align: "right",
      render: (row) =>
        canManage ? (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" title={translate("tooltip.edit")} onClick={() => { setEditing(row); setFormOpen(true); }}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" title={translate("tooltip.delete")} onClick={() => setToDelete(row)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <section id="taux-appliques" className="scroll-mt-24">
      <TableSection
        title={translate("exchange.section")}
        hint={translate("exchange.sectionHint")}
        action={
          canManage ? (
            <Button size="sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4" />
              {translate("exchange.new")}
            </Button>
          ) : null
        }
      >
        <DataTable
          className="rounded-t-none border-0"
          columns={columns}
          data={query.data ? settings : undefined}
          isLoading={query.isLoading}
          isError={query.isError}
          error={query.error}
          onRetry={() => query.refetch()}
          rowKey={(row) => row.id}
          emptyTitle={translate("exchange.empty")}
          emptyDescription={translate("exchange.emptyDesc")}
        />
      </TableSection>

      <ExchangeSettingDialog open={formOpen} onOpenChange={setFormOpen} setting={editing} currencies={currencies} baseCode={baseCode} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={translate("exchange.deleteTitle")}
        description={translate(toDelete?.country_id ? "exchange.deleteCountryDesc" : "exchange.deleteDesc")}
        confirmLabel={translate("action.delete")}
        isPending={remove.isPending}
        onConfirm={() => { if (toDelete) remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) }); }}
      />
    </section>
  );
}

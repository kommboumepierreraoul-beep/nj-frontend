"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/data-display/page-header";
import { ListPageActions } from "@/components/data-display/list-page-actions";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RowActionButton, RowActions } from "@/components/data-display/row-actions";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { CurrencyFormDialog } from "@/modules/platform/components/currency-form-dialog";
import { useCurrencyMutations, usePlatformCurrencies } from "@/modules/platform/hooks/use-platform-currencies";
import type { AdminCurrency } from "@/modules/company/types";
import { translate } from "@/i18n/translate";

export default function PlatformCurrenciesPage() {
  const query = usePlatformCurrencies();
  const { remove } = useCurrencyMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCurrency | null>(null);
  const [toDelete, setToDelete] = useState<AdminCurrency | null>(null);

  function openForm(currency: AdminCurrency | null) {
    setEditing(currency);
    setFormOpen(true);
  }

  const columns: DataTableColumn<AdminCurrency>[] = [
    {
      key: "code",
      header: translate("col.currency"),
      width: "minmax(240px,2fr)",
      render: (row) => (
        <span className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-semibold text-foreground">{row.code}</span>
          <span className="text-muted-foreground">{row.name}</span>
          {row.is_default ? <Badge tone="neutral">{translate("t.parDefaut")}</Badge> : null}
        </span>
      ),
    },
    { key: "symbol", header: translate("col.symbol"), render: (row) => row.symbol ?? "—" },
    { key: "state", header: translate("col.state"), render: (row) => <Badge tone={row.is_active ? "success" : "neutral"}>{translate(row.is_active ? "value.activeF" : "value.inactiveF")}</Badge> },
    {
      key: "actions",
      header: "",
      width: "90px",
      align: "right",
      render: (row) => (
        <RowActions>
          <RowActionButton icon={Pencil} title={translate("action.edit")} onClick={() => openForm(row)} />
          {row.is_default ? null : <RowActionButton icon={Trash2} title={translate("action.delete")} onClick={() => setToDelete(row)} />}
        </RowActions>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={translate("nav.currencies")} description={translate("platform.currenciesDesc")} actions={<ListPageActions newLabel={translate("platform.newCurrency")} onNew={() => openForm(null)} />} />
      <DataTable
        columns={columns}
        data={query.data}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        rowKey={(row) => row.id}
        emptyTitle={translate("page.company.currenciesEmpty")}
      />
      <CurrencyFormDialog open={formOpen} onOpenChange={setFormOpen} currency={editing} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`${translate("page.company.currencyDeleteTitle")} ${toDelete?.code ?? ""}`}
        description={translate("platform.currencyDeleteDesc")}
        confirmLabel={translate("action.delete")}
        isPending={remove.isPending}
        onConfirm={() => {
          if (toDelete) remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) });
        }}
      />
    </div>
  );
}

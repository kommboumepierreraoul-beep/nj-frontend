"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { InfoBanner } from "@/components/data-display/info-banner";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { usePermission } from "@/hooks/use-permission";
import { VARIANT_LEVEL_LABELS } from "@/modules/products/badges";
import { formatCurrency, formatNumber } from "@/lib/format";
import { SalesOrderItemDialog } from "./sales-order-item-dialog";
import { useDeleteSalesOrderItem, useUpdateSalesOrderItem } from "../hooks/use-sales-order-items";
import { areAmountsLocked, lineMargin } from "../utils";
import type { SalesOrder, SalesOrderItem } from "../types";
import { translate } from "@/i18n/translate";

const MAX_OFFERS = 3;

export function SalesOrderItemsTab({ salesOrder }: { salesOrder: SalesOrder }) {
  const deleteMutation = useDeleteSalesOrderItem(salesOrder.id);
  const updateMutation = useUpdateSalesOrderItem(salesOrder.id);
  const canManage = usePermission("sales_orders.manage");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SalesOrderItem | null>(null);
  const [toDelete, setToDelete] = useState<SalesOrderItem | null>(null);

  const items = [...(salesOrder.items ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
  const isComparison = salesOrder.type === "PRODUIT_UNIQUE_MULTI_CHOIX";
  const isLocked = areAmountsLocked(salesOrder);
  const canEdit = canManage && !isLocked && salesOrder.status !== "ANNULEE";
  const currencyCode = salesOrder.currency.code;
  const optionOf = (item: SalesOrderItem) => salesOrder.option_amounts?.find((option) => option.item_id === item.id);

  function openForm(item: SalesOrderItem | null) {
    setEditing(item);
    setFormOpen(true);
  }

  const columns: DataTableColumn<SalesOrderItem>[] = [
    {
      key: "designation",
      header: translate(isComparison ? "col.offre" : "field.designation"),
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          {row.option_level ? <span className="text-[11px] font-semibold text-link">{VARIANT_LEVEL_LABELS[row.option_level]}</span> : null}
          <span className="font-medium text-foreground">{row.label || (row.product_variant ? `${row.product_variant.sku} — ${row.product_variant.name}` : "—")}</span>
          {row.supplier ? <span className="text-xs text-muted-foreground">{row.supplier.company_name}</span> : null}
        </div>
      ),
    },
    { key: "quantity", header: translate("field.quantite"), render: (row) => formatNumber(row.quantity, 2) },
    { key: "unit_price", header: translate("field.prixDeVenteUnitaire"), render: (row) => formatCurrency(row.unit_price, currencyCode) },
    {
      key: "purchase",
      header: translate("field.prixDAchatUnitaire"),
      render: (row) => (row.purchase_unit_price === null ? "—" : formatCurrency(row.purchase_unit_price, row.purchase_currency?.code ?? currencyCode)),
    },
    {
      key: "total",
      header: translate(isComparison ? "col.totalClient" : "t.sousTotalLabel"),
      render: (row) => formatCurrency(isComparison ? optionOf(row)?.total_amount : row.quantity * row.unit_price - row.discount_amount, currencyCode),
    },
    {
      key: "margin",
      header: translate("dashboard.margin"),
      render: (row) => {
        const margin = isComparison ? (optionOf(row)?.gross_margin ?? null) : lineMargin(row, row.purchase_currency_id === salesOrder.currency.id);
        if (margin === null) return "—";
        return <span className={margin < 0 ? "font-semibold text-destructive" : "font-semibold text-success"}>{formatCurrency(margin, currencyCode)}</span>;
      },
    },
    ...(isComparison
      ? [
          {
            key: "choice",
            header: translate("col.choixDuClient"),
            render: (row: SalesOrderItem) =>
              row.is_selected ? (
                <Badge tone="success">{translate("t.retenue")}</Badge>
              ) : canEdit ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={updateMutation.isPending}
                  onClick={() => updateMutation.mutate({ itemId: row.id, payload: { is_selected: true } })}
                >
                  <Check className="h-4 w-4" />
                  {translate("t.choisirCetteOffre")}
                </Button>
              ) : (
                "—"
              ),
          },
        ]
      : []),
    {
      key: "actions",
      header: "",
      align: "right",
      render: (row) =>
        canEdit ? (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" title={translate("action.edit")} onClick={() => openForm(row)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" title={translate("action.delete")} onClick={() => setToDelete(row)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : null,
    },
  ];

  const hint = isLocked ? "t.montantsFigesUnPaiementEstEnregistre" : isComparison ? "t.troisOffresMaximumLeClientEnChoisitUne" : "t.touteModificationRecalculeLesTotaux";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-muted-foreground">{translate(hint)}</p>
        {canEdit && !(isComparison && items.length >= MAX_OFFERS) ? (
          <Button size="sm" onClick={() => openForm(null)}>
            <Plus className="h-4 w-4" />
            {translate(isComparison ? "t.ajouterUneOffre" : "form.head.ajouterUneLigne")}
          </Button>
        ) : null}
      </div>
      {salesOrder.option_amounts?.some((option) => option.total_amount === null) ? <InfoBanner>{translate("t.offerAmountsUnknown")}</InfoBanner> : null}
      <DataTable columns={columns} data={items} rowKey={(row) => row.id} emptyTitle={translate("t.aucuneLigne")} />
      <SalesOrderItemDialog open={formOpen} onOpenChange={setFormOpen} salesOrder={salesOrder} item={editing} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={translate("t.supprimerCetteLigne")}
        description={translate("t.leSousTotalEtLeTotalDeLaCommandeSerontRecalcules")}
        confirmLabel={translate("action.delete")}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (toDelete) deleteMutation.mutate(toDelete.id, { onSuccess: () => setToDelete(null) });
        }}
      />
    </div>
  );
}

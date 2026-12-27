"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RecordPriceDialog } from "./record-price-dialog";
import { useVariantPriceHistory } from "../hooks/use-variant-price-history";
import { PRICE_SOURCE_LABELS } from "../badges";
import { formatCurrency, formatDate } from "@/lib/format";
import type { VariantPriceHistoryEntry } from "../types";
import { usePermission } from "@/hooks/use-permission";
import { translate } from "@/i18n/translate";

/** Liste chronologique en lecture seule (Doc/spec_pages_produits.md § 4, onglet « Historique des prix »). */
export function VariantPriceHistoryTab({ productId, variantId }: { productId: string; variantId: string }) {
  const canManage = usePermission("products.manage");
  const query = useVariantPriceHistory(productId, variantId);
  const [formOpen, setFormOpen] = useState(false);

  const columns: DataTableColumn<VariantPriceHistoryEntry>[] = [
    { key: "date", header: translate("field.dateDEffet"), render: (row) => formatDate(row.effective_date) },
    { key: "price", header: translate("field.prix"), render: (row) => formatCurrency(row.price, row.currency.code) },
    { key: "source", header: translate("field.source"), render: (row) => <Badge tone="neutral">{PRICE_SOURCE_LABELS[row.source]}</Badge> },
    { key: "supplier", header: translate("col.supplier"), render: (row) => row.supplier?.company_name ?? "—" },
    { key: "created_at", header: translate("t.enregistreLe"), render: (row) => formatDate(row.created_at) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{translate("t.historiqueDesPrix")}</p>
          <p className="text-xs text-text-tertiary">{translate("t.lectureSeuleLesRelevesNeSontNiModifiablesNiSupprimable")}</p>
        </div>
        {canManage ? (
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            {translate("t.enregistrerUnNouveauPrix")}
          </Button>
        ) : null}
      </div>
      <DataTable
        columns={columns}
        data={query.data}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        rowKey={(row) => row.id}
        emptyTitle={translate("t.aucunReleveDePrix")}
      />
      <RecordPriceDialog open={formOpen} onOpenChange={setFormOpen} productId={productId} variantId={variantId} />
    </div>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { useSalesOrderStatusHistory } from "../hooks/use-sales-order-status-history";
import { SALES_ORDER_STATUS_LABELS, SALES_ORDER_STATUS_TONES } from "../badges";
import { formatDateTime } from "@/lib/format";
import type { SalesOrderStatusHistoryEntry } from "../types";
import { translate } from "@/i18n/translate";

/** Doc/spec_pages_commandes.md § « Onglet Historique de statut » — lecture seule, aucune action possible, tri du plus récent au plus ancien. */
export function SalesOrderStatusHistoryTab({ salesOrderId }: { salesOrderId: string }) {
  const query = useSalesOrderStatusHistory(salesOrderId);
  const sorted = [...(query.data ?? [])].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const columns: DataTableColumn<SalesOrderStatusHistoryEntry>[] = [
    {
      key: "transition",
      header: translate("t.changement"),
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.from_status ? <Badge tone={SALES_ORDER_STATUS_TONES[row.from_status]}>{SALES_ORDER_STATUS_LABELS[row.from_status]}</Badge> : <span className="text-muted-foreground">—</span>}
          <span className="text-muted-foreground">→</span>
          <Badge tone={SALES_ORDER_STATUS_TONES[row.to_status]}>{SALES_ORDER_STATUS_LABELS[row.to_status]}</Badge>
        </div>
      ),
    },
    { key: "author", header: translate("t.auteur"), render: (row) => row.changed_by?.full_name ?? "—" },
    { key: "reason", header: translate("field.motif"), render: (row) => row.reason ?? "—" },
    { key: "date", header: translate("field.dateHeure"), render: (row) => formatDateTime(row.created_at) },
  ];

  return (
    <div className="space-y-4">
      <p className="text-[12.5px] text-muted-foreground">{translate("t.lectureSeuleAlimenteAutomatiquementAChaqueChangementDe")}</p>
      <DataTable
        columns={columns}
        data={sorted}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        rowKey={(row) => row.id}
        emptyTitle={translate("t.aucunChangementDeStatut")}
      />
    </div>
  );
}

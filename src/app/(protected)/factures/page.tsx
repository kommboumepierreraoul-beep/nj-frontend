"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/data-display/page-header";
import { ListPageActions } from "@/components/data-display/list-page-actions";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { PdfActions } from "@/components/data-display/pdf-viewer";
import { endpoints } from "@/lib/http/endpoints";
import { PageSuspense } from "@/components/layout/page-suspense";
import { ExportDialog } from "@/components/forms/export-dialog";
import { useQueryParams } from "@/hooks/use-query-params";
import { useListExport } from "@/hooks/use-list-export";
import { useInvoicesRegistry } from "@/modules/invoices/hooks/use-invoices-registry";
import { invoicesApi } from "@/modules/invoices/api/invoices.api";
import { InvoiceRegistryFilters } from "@/modules/invoices/components/invoice-registry-filters";
import { buildInvoicesListRows } from "@/modules/invoices/export";
import {
  INVOICE_DOCUMENT_TYPE_LABELS,
  INVOICE_DOCUMENT_TYPE_TONES,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_TONES,
} from "@/modules/invoices/badges";
import type { Invoice, InvoiceListFilters } from "@/modules/invoices/types";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { routes } from "@/config/routes";
import { fetchAllPages } from "@/lib/fetch-all-pages";
import { translate } from "@/i18n/translate";

/**
 * Doc/design_system_maquette_complete.md § 3 — page « Factures » autonome :
 * registre transverse de tous les documents (PROFORMA / FACTURE / AVOIR),
 * toutes commandes confondues. Lecture seule — l'émission, la relance et les
 * paiements restent sur l'onglet « Documents » de la fiche commande.
 */
export default function InvoicesRegistryPage() {
  return (
    <PageSuspense>
      <InvoicesRegistryPageContent />
    </PageSuspense>
  );
}

function InvoicesRegistryPageContent() {
  const [filters, setFilters] = useQueryParams<Required<Pick<InvoiceListFilters, "page">> & InvoiceListFilters>({
    page: 1,
    document_type: undefined,
    status: undefined,
    search: undefined,
    from: undefined,
    to: undefined,
  });

  const query = useInvoicesRegistry(filters);
  const exportState = useListExport({
    fetchAll: async () => (await fetchAllPages((page) => invoicesApi.registry({ ...filters, ...page }))).data,
    buildRows: buildInvoicesListRows,
    fileBase: "factures",
    title: translate("t.registreDesDocuments"),
    entityLabel: translate("t.documentS"),
  });

  const columns: DataTableColumn<Invoice>[] = [
    {
      key: "number",
      header: translate("col.number"),
      render: (row) => (
        <div className="flex flex-col gap-1">
          <span className="font-medium text-foreground">{row.invoice_number}</span>
          {row.document_type === "PROFORMA" && row.version ? <span className="text-[11px] text-muted-foreground">v{row.version}</span> : null}
        </div>
      ),
    },
    {
      key: "type",
      header: translate("col.type"),
      render: (row) => (
        <div className="flex flex-col gap-1">
          <Badge tone={INVOICE_DOCUMENT_TYPE_TONES[row.document_type]}>{INVOICE_DOCUMENT_TYPE_LABELS[row.document_type]}</Badge>
          {row.document_type === "FACTURE" ? <Badge tone="success">{translate("t.payeIntegralement")}</Badge> : null}
          {row.credits ? <Badge tone="neutral">{translate("t.credite")} {row.credits.invoice_number}</Badge> : null}
        </div>
      ),
    },
    {
      key: "status",
      header: translate("col.status"),
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <Badge tone={INVOICE_STATUS_TONES[row.status]}>{INVOICE_STATUS_LABELS[row.status]}</Badge>
          {row.sent_at ? <span className="text-[10px] text-muted-foreground">{translate("t.envoyeLe")} {formatDateTime(row.sent_at)}</span> : null}
        </div>
      ),
    },
    { key: "client", header: translate("col.client"), render: (row) => row.client?.full_name ?? row.client_name ?? "—" },
    {
      key: "order",
      header: translate("col.order"),
      render: (row) => (
        <Link href={routes.salesOrders.detail(row.sales_order_id)} className="inline-flex items-center gap-1 text-link hover:underline">
          {translate("t.voirLaCommande")}
          <ExternalLink className="h-3 w-3" />
        </Link>
      ),
    },
    {
      key: "amount",
      header: translate("col.amount"),
      render: (row) => (row.document_type === "PROFORMA" && Number(row.total_amount) === 0 ? translate("t.choixEnAttente") : `${row.document_type === "AVOIR" ? "− " : ""}${formatCurrency(row.total_amount, row.currency.code)}`),
    },
    { key: "issued_at", header: translate("col.issuedAt"), render: (row) => formatDateTime(row.issued_at) },
    { key: "issued_by", header: translate("col.issuedBy"), render: (row) => row.issued_by?.name ?? "—" },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) =>
        row.pdf_url ? (
          <div className="flex justify-end gap-1">
            <PdfActions source={{ title: row.invoice_number, fileName: `${row.invoice_number}.pdf`, path: endpoints.invoices.pdf(row.id) }} />
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: translate("t.tableauDeBord"), href: routes.dashboard.home }, { label: translate("nav.invoices") }]}
        title={translate("page.invoices.title")}
        badges={typeof query.data?.meta?.total === "number" ? <Badge tone="neutral">{query.data.meta.total} {translate("t.documentS")}</Badge> : undefined}
        description={translate("page.invoices.desc")}
        actions={<ListPageActions onExport={() => exportState.setOpen(true)} busy={exportState.isExporting} />}
      />

      <InvoiceRegistryFilters filters={filters} onChange={(patch) => setFilters({ ...patch, page: 1 })} />

      <DataTable
        columns={columns}
        data={query.data?.data}
        meta={query.data?.meta}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        onPageChange={(page) => setFilters({ page })}
        rowKey={(row) => row.id}
        emptyTitle={translate("page.invoices.empty")}
        emptyDescription={translate("page.invoices.emptyDesc")}
      />

      <ExportDialog
        open={exportState.open}
        onOpenChange={exportState.setOpen}
        title={translate("page.invoices.exportTitle")}
        subtitle={translate("export.subtitle")}
        note={typeof query.data?.meta?.total === "number" ? translate("t.xDocumentSSerontExportes", { a: query.data.meta.total }) : undefined}
        defaultFormat="XLSX"
        isPending={exportState.isExporting}
        onSubmit={(format) => exportState.run(format)}
      />
    </div>
  );
}

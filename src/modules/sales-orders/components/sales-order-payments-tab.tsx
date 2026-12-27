"use client";

import { useState } from "react";
import { Ban, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { PdfActions } from "@/components/data-display/pdf-viewer";
import { endpoints } from "@/lib/http/endpoints";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { RecordPaymentDialog } from "./record-payment-dialog";
import { useSalesOrderPayments, useVoidSalesOrderPayment } from "../hooks/use-sales-order-payments";
import { PAYMENT_DIRECTION_LABELS, PAYMENT_DIRECTION_TONES, PAYMENT_METHOD_LABELS } from "../badges";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { isChoicePending, proposedPayment } from "../utils";
import type { SalesOrder, SalesOrderPayment } from "../types";
import { usePermission } from "@/hooks/use-permission";
import { remainingDue } from "@/lib/money";
import { translate } from "@/i18n/translate";

/**
 * Doc/spec_pages_commandes.md § « Onglet Paiements » — total « Net encaissé »
 * distinct du total « Encaissé brut » dès qu'une ligne REMBOURSEMENT existe,
 * pour éviter toute confusion avec le montant réellement acquis. Un paiement
 * déjà annulé ne peut pas être annulé une seconde fois (rejeté en 422).
 */
export function SalesOrderPaymentsTab({ salesOrder }: { salesOrder: SalesOrder }) {
  const canManage = usePermission("sales_orders.manage_payments");
  const query = useSalesOrderPayments(salesOrder.id);
  const voidMutation = useVoidSalesOrderPayment(salesOrder.id);
  const [formOpen, setFormOpen] = useState(false);
  const [toVoid, setToVoid] = useState<SalesOrderPayment | null>(null);

  const payments = query.data ?? [];
  const active = payments.filter((payment) => !payment.is_voided);
  const grossCollected = active.filter((payment) => payment.direction === "ENCAISSEMENT").reduce((sum, payment) => sum + Number(payment.amount), 0);
  const refunded = active.filter((payment) => payment.direction === "REMBOURSEMENT").reduce((sum, payment) => sum + Number(payment.amount), 0);
  const hasRefunds = refunded > 0;

  const columns: DataTableColumn<SalesOrderPayment>[] = [
    { key: "direction", header: translate("col.direction"), render: (row) => <Badge tone={PAYMENT_DIRECTION_TONES[row.direction]}>{PAYMENT_DIRECTION_LABELS[row.direction]}</Badge> },
    { key: "amount", header: translate("t.montant"), render: (row) => formatCurrency(row.amount, row.currency.code) },
    { key: "method", header: translate("col.method"), render: (row) => PAYMENT_METHOD_LABELS[row.payment_method] },
    { key: "reference", header: translate("col.externalRef"), render: (row) => row.external_reference ?? "—" },
    { key: "receipt", header: translate("col.receiptNumber"), render: (row) => row.receipt_number },
    { key: "paid_at", header: translate("col.date"), render: (row) => formatDateTime(row.paid_at) },
    {
      key: "status",
      header: translate("col.status"),
      render: (row) => (row.is_voided ? <Badge tone="destructive">{translate("t.annule")}{row.voided_reason ? ` — ${row.voided_reason}` : ""}</Badge> : <Badge tone="success">{translate("t.actif")}</Badge>),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          {row.receipt_id ? <PdfActions source={{ title: row.receipt_number, fileName: `${row.receipt_number}.pdf`, path: endpoints.invoices.pdf(row.receipt_id) }} /> : null}
          {row.is_voided || !canManage ? null : (
            <Button variant="ghost" size="icon" title={translate("tooltip.voidMovement")} onClick={() => setToVoid(row)}>
              <Ban className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const net = grossCollected - refunded;
  const paymentDirection = proposedPayment(salesOrder);
  const remaining = remainingDue(Number(salesOrder.total_amount), net, Number(salesOrder.credited_amount), salesOrder.currency.code);
  /** Doc/spec_pages_commandes.md § « Onglet Paiements » — même formule de rappel que la maquette (NJ Global Trade Commandes.dc.html lignes 1871-1876). */
  const money = (value: number) => formatCurrency(value, salesOrder.currency.code);
  const choicePending = isChoicePending(salesOrder);
  const total = choicePending ? translate("t.choixEnAttente") : money(salesOrder.total_amount);
  const collected = hasRefunds
    ? translate("payment.netCollected", { gross: money(grossCollected), refunded: money(refunded), net: money(net), total })
    : translate("payment.collected", { x: money(net), total });
  const hint = choicePending
    ? collected
    : `${collected} — ${translate("payment.remaining", { x: money(remaining) })}${Number(salesOrder.credited_amount) > 0 ? ` ${translate("payment.afterCredits", { x: money(salesOrder.credited_amount) })}` : ""}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-muted-foreground">{hint}</p>
        {canManage && paymentDirection ? (
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            {translate(paymentDirection === "REMBOURSEMENT" ? "payment.recordRefund" : "payment.record")}
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={payments}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        rowKey={(row) => row.id}
        emptyTitle={translate("t.aucunMouvement")}
      />

      <RecordPaymentDialog open={formOpen} onOpenChange={setFormOpen} salesOrder={salesOrder} />
      <ConfirmDialog
        open={Boolean(toVoid)}
        onOpenChange={(open) => !open && setToVoid(null)}
        title={translate("t.annulerCeMouvement")}
        description={translate("t.leStatutDePaiementSeraRecalculeIrreversible")}
        confirmLabel={translate("t.annulerLeMouvement")}
        requireReason
        isPending={voidMutation.isPending}
        onConfirm={(reason) => {
          if (toVoid && reason) voidMutation.mutate({ paymentId: toVoid.id, payload: { voided_reason: reason } }, { onSuccess: () => setToVoid(null) });
        }}
      />
    </div>
  );
}

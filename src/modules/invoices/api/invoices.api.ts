import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection } from "@/types/api";
import type { PaymentSafety, RecordedPayment, SalesOrderPayment } from "@/modules/sales-orders/types";
import type { CreditNotePayload, Invoice, InvoiceListFilters, InvoicePaymentPayload, ProformaComparativeProposalPayload } from "../types";

export const invoicesApi = {
  listForSalesOrder: (salesOrderId: string) => apiClient.get<{ data: Invoice[] }>(endpoints.salesOrders.invoices(salesOrderId)),
  /** Registre transverse — tous les documents, toutes commandes confondues. */
  registry: (filters: InvoiceListFilters) => apiClient.get<ApiCollection<Invoice>>(`${endpoints.invoices.registry}${toQueryString(filters)}`),
  get: (invoiceId: string) => apiClient.get<{ data: Invoice }>(endpoints.invoices.detail(invoiceId)),
  /** Gabarit plat (MULTI_PRODUITS/PRESTATION_SERVICE) : aucun corps de requête. Gabarit comparatif (PRODUIT_UNIQUE_MULTI_CHOIX) : `proposal_details`. */
  emitProforma: (salesOrderId: string, payload?: { proposal_details?: ProformaComparativeProposalPayload; language?: "FR" | "EN" }) =>
    apiClient.post<{ data: Invoice }>(endpoints.salesOrders.emitProforma(salesOrderId), payload),
  /**
   * Valeurs par défaut de la proforma comparative, résolues côté serveur depuis les
   * fiches variantes (points forts / attention / recommandation par niveau) et les
   * Paramètres → Entreprise (bloc « Notes / conditions »). Sert à pré-remplir le
   * dialogue d'émission — l'émetteur ajuste puis émet.
   */
  proformaDefaults: (salesOrderId: string) =>
    apiClient.get<{ data: ProformaComparativeProposalPayload }>(endpoints.salesOrders.proformaDefaults(salesOrderId)),
  emitCreditNote: (invoiceId: string, payload: CreditNotePayload) => apiClient.post<{ data: Invoice }>(endpoints.invoices.creditNotes(invoiceId), payload),
  recordPayment: (invoiceId: string, payload: InvoicePaymentPayload & PaymentSafety) => apiClient.post<RecordedPayment>(endpoints.invoices.payments(invoiceId), payload),
  payments: (invoiceId: string) => apiClient.get<{ data: SalesOrderPayment[] }>(endpoints.invoices.payments(invoiceId)),
  /**
   * Doc/communication_whatsapp_manuelle.md § 6 — envoi manuel, jamais planifié
   * (§0.1 du même document réaffirme le cahier des charges § 2.4 : aucune
   * relance automatique). Refusé en 422 (AVOIR, document ANNULEE/REMPLACEE,
   * template Meta non configuré, contact WhatsApp manquant) ou 502 (échec
   * Brevo) — messages remontés tels quels par `ApiError`.
   */
  sendWhatsapp: (invoiceId: string) => apiClient.post<{ data: Invoice }>(endpoints.invoices.sendWhatsapp(invoiceId)),
  relanceWhatsapp: (invoiceId: string) => apiClient.post<{ message: string }>(endpoints.invoices.relanceWhatsapp(invoiceId)),
};

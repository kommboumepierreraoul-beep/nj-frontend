"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { salesOrdersApi } from "../api/sales-orders.api";
import { ApiError } from "@/lib/http/api-error";
import type { PaymentSafety, RecordPaymentPayload, SalesOrderPaymentListFilters, VoidPaymentPayload } from "../types";
import { notifyPaymentFailed, notifyPaymentRecorded } from "../payment-toast";
import { translate } from "@/i18n/translate";

function paymentsKey(id: string) {
  return ["sales-orders", "payments", id] as const;
}

/** `payment_status` est recalculé côté serveur à chaque mouvement — la fiche commande est donc toujours invalidée en même temps que la liste des paiements. */
export function useSalesOrderPayments(id: string) {
  return useQuery({
    queryKey: paymentsKey(id),
    queryFn: () => salesOrdersApi.payments(id),
    select: (data) => data.data,
    enabled: Boolean(id),
  });
}

export function useRecordSalesOrderPayment(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordPaymentPayload & PaymentSafety) => salesOrdersApi.recordPayment(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: paymentsKey(id) });
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", id] });
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "invoices", id] });
      notifyPaymentRecorded(data, "t.encaissementEnregistre");
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: paymentsKey(id) });
      notifyPaymentFailed(error);
    },
  });
}

export function useVoidSalesOrderPayment(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, payload }: { paymentId: string; payload: VoidPaymentPayload }) => salesOrdersApi.voidPayment(id, paymentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKey(id) });
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", id] });
      toast.success(translate("toast.mouvementAnnule"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.annulationImpossible")),
  });
}

/** Doc/design_system_maquette_complete.md § 6.2 — registre transverse, toutes commandes confondues. */
export function useSalesOrderPaymentsRegistry(filters: SalesOrderPaymentListFilters) {
  return useQuery({
    queryKey: ["sales-order-payments", "list", filters] as const,
    queryFn: () => salesOrdersApi.listAllPayments(filters),
    placeholderData: keepPreviousData,
  });
}

/**
 * Même endpoint d'annulation que useVoidSalesOrderPayment ci-dessus, mais appelable
 * depuis le registre transverse où l'identifiant de la commande varie ligne par ligne
 * (passé explicitement à chaque appel plutôt que figé à l'initialisation du hook).
 * Invalide le registre, la liste de paiements et la fiche de la commande concernée.
 */
export function useVoidSalesOrderPaymentGlobal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ salesOrderId, paymentId, payload }: { salesOrderId: string; paymentId: string; payload: VoidPaymentPayload }) =>
      salesOrdersApi.voidPayment(salesOrderId, paymentId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sales-order-payments"] });
      queryClient.invalidateQueries({ queryKey: paymentsKey(variables.salesOrderId) });
      queryClient.invalidateQueries({ queryKey: ["sales-orders", "detail", variables.salesOrderId] });
      toast.success(translate("toast.mouvementAnnule"));
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.annulationImpossible")),
  });
}

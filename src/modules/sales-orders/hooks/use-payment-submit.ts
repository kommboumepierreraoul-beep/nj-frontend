"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/http/api-error";
import { nextAttempt, type PaymentAttempt } from "../payment-attempt";
import type { PaymentSafety, RecordPaymentPayload } from "../types";

/** Envoi d'un encaissement ou d'un remboursement : jamais deux fois le même, et un trop-perçu seulement après confirmation. */
export function usePaymentSubmit({
  open,
  record,
  onRecorded,
  onError,
}: {
  open: boolean;
  record: (payload: RecordPaymentPayload & PaymentSafety) => Promise<unknown>;
  onRecorded: () => void;
  onError: (error: unknown) => void;
}) {
  const attempt = useRef<PaymentAttempt | null>(null);
  // Un double clic arrive avant que le bouton soit désactivé.
  const sending = useRef(false);
  const [overpayment, setOverpayment] = useState<{ payload: RecordPaymentPayload; balance: number } | null>(null);

  useEffect(() => {
    if (open) attempt.current = null;
  }, [open]);

  async function submit(payload: RecordPaymentPayload, confirmed?: true) {
    if (sending.current) return;
    sending.current = true;
    attempt.current = nextAttempt(attempt.current, payload);
    try {
      await record({ ...payload, idempotency_key: attempt.current.key, confirm_overpayment: confirmed });
      attempt.current = null;
      setOverpayment(null);
      onRecorded();
    } catch (error) {
      if (error instanceof ApiError && error.code === "payment_exceeds_balance") {
        setOverpayment({ payload, balance: error.balanceDue ?? 0 });
        return;
      }
      setOverpayment(null);
      onError(error);
    } finally {
      sending.current = false;
    }
  }

  return { submit, overpayment, cancelOverpayment: () => setOverpayment(null) };
}

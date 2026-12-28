import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { formatCurrency } from "@/lib/format";
import { translate } from "@/i18n/translate";
import type { usePaymentSubmit } from "../hooks/use-payment-submit";

/** Le montant saisi dépasse le solde : la même saisie est renvoyée, confirmée, ou corrigée. */
export function OverpaymentDialog({ payment, currency, isPending }: { payment: ReturnType<typeof usePaymentSubmit>; currency: string; isPending: boolean }) {
  const { overpayment, submit, cancelOverpayment } = payment;
  return (
    <ConfirmDialog
      open={Boolean(overpayment)}
      onOpenChange={(open) => !open && cancelOverpayment()}
      title={translate("payment.overpaidTitle")}
      description={
        overpayment
          ? translate("payment.overpaidText", {
              balance: formatCurrency(overpayment.balance, currency),
              amount: formatCurrency(overpayment.payload.amount, currency),
              excess: formatCurrency(overpayment.payload.amount - overpayment.balance, currency),
            })
          : undefined
      }
      confirmLabel={translate("payment.overpaidConfirm")}
      destructive={false}
      isPending={isPending}
      onConfirm={() => overpayment && submit(overpayment.payload, true)}
    />
  );
}

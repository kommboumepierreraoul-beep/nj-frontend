import { toast } from "sonner";
import { translate } from "@/i18n/translate";
import type { RecordedPayment } from "./types";

/** Le paiement compte même si un document n'a pas pu être produit : l'avertissement reste affiché pour éviter une seconde saisie. */
export function notifyPaymentRecorded({ data, missing_documents: missing = [] }: RecordedPayment, collectedKey: string) {
  const recorded = translate(data.direction === "REMBOURSEMENT" ? "t.remboursementEnregistre" : collectedKey);
  if (missing.length === 0) {
    toast.success(recorded);
    return;
  }
  const documents = missing.map((document) => translate(document === "FACTURE" ? "payment.theInvoice" : "payment.theReceipt")).join(", ");
  toast.warning(translate("payment.doNotReenter"), { description: translate("payment.missingDocuments", { documents }), duration: Infinity });
}

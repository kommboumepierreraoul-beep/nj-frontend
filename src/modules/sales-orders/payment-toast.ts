import { toast } from "sonner";
import { translate } from "@/i18n/translate";
import { ApiError } from "@/lib/http/api-error";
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

/** Sans réponse du serveur, le paiement a pu être enregistré : le même formulaire peut être renvoyé sans risque. */
export function notifyPaymentFailed(error: unknown) {
  // Le dépassement du solde est demandé dans une fenêtre, pas annoncé comme une erreur.
  if (error instanceof ApiError && error.code === "payment_exceeds_balance") return;
  const unknownResult = error instanceof ApiError && (error.kind === "network" || error.kind === "server");
  toast.error(error instanceof ApiError ? error.message : translate("toast.enregistrementImpossible"), unknownResult ? { description: translate("payment.retrySafe") } : undefined);
}

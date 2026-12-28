import { newUuid } from "@/lib/uuid";
import type { RecordPaymentPayload } from "./types";

export interface PaymentAttempt {
  key: string;
  movement: string;
}

/**
 * Clé d'idempotence du prochain envoi : la même tant que le mouvement est celui du dernier essai, une
 * nouvelle sinon. L'API compare les mêmes champs : corriger une note après une coupure ne crée pas de doublon.
 */
export function nextAttempt(previous: PaymentAttempt | null, { direction, amount, payment_method }: Pick<RecordPaymentPayload, "direction" | "amount" | "payment_method">): PaymentAttempt {
  const movement = JSON.stringify([direction, amount, payment_method]);
  return previous?.movement === movement ? previous : { key: newUuid(), movement };
}

import { z } from "zod";
import { optionalId } from "@/lib/zod";

/**
 * Doc/spec_pages_commandes.md § « Onglet Paiements — Enregistrer un
 * encaissement » — sert aussi à saisir un remboursement (maj 2026-08-18).
 * Le plafond du remboursement au net déjà encaissé n'est pas recalculé côté
 * client (dépend de l'historique complet des mouvements) : le message 422
 * renvoyé par l'API est affiché tel quel.
 */
export const recordPaymentSchema = z.object({
  direction: z.enum(["ENCAISSEMENT", "REMBOURSEMENT"]).optional(),
  amount: z.coerce.number().min(0.01, "t.doitEtreSuperieurA0"),
  currency_id: z.string({ message: "t.laDeviseEstRequise" }).uuid({ message: "t.laDeviseEstRequise" }),
  payment_method: z.enum(["ORANGE_MONEY", "VIREMENT_UBA", "WAVE", "MTN_MOMO", "ESPECES", "AUTRE"]),
  invoice_id: optionalId(),
  external_reference: z.string().max(255).optional().or(z.literal("")),
  paid_at: z.string().min(1, "t.laDateDePaiementEstRequise"),
  notes: z.string().optional().or(z.literal("")),
});

export type RecordPaymentSchema = z.infer<typeof recordPaymentSchema>;

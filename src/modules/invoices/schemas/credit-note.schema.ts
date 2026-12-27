import { z } from "zod";
import type { CreditNotePayload, Invoice, InvoiceItem } from "../types";

/**
 * Doc/spec_pages_factures.md § 1.3 « Émettre un avoir ». Avoir total (par
 * défaut) : `items` non envoyé, l'API crédite tout ce qui reste. Avoir
 * partiel : `quantities` porte les lignes cochées, par identifiant de ligne ;
 * `remaining` est le maximum de chacune.
 */
export const creditNoteSchema = (remaining: Record<string, number>) =>
  z
    .object({
      mode: z.enum(["TOTAL", "PARTIEL"]),
      quantities: z.record(z.coerce.number().min(0.01).optional()),
      reason: z.string().optional().or(z.literal("")),
    })
    .superRefine(({ mode, quantities }, ctx) => {
      if (mode === "TOTAL") return;
      const lines = Object.entries(quantities).filter(([, quantity]) => quantity !== undefined);
      if (lines.length === 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["quantities"], message: "creditNote.selectLine" });
      for (const [id, quantity] of lines) {
        const maximum = remaining[id] ?? 0;
        if (Number(quantity) > maximum) ctx.addIssue({ code: z.ZodIssueCode.too_big, type: "number", inclusive: true, maximum, path: ["quantities", id] });
      }
    });

export type CreditNoteSchema = z.infer<ReturnType<typeof creditNoteSchema>>;

/** Quantité encore créditable par ligne : l'API compte ce qui est déjà crédité par ligne de commande, tous avoirs confondus. */
export function remainingQuantities(items: InvoiceItem[], documents: Pick<Invoice, "document_type" | "items">[]): Record<string, number> {
  const lineKey = (item: InvoiceItem) => item.sales_order_item_id ?? item.label;
  const credited = documents.filter((document) => document.document_type === "AVOIR").flatMap((document) => document.items ?? []);
  return Object.fromEntries(
    items.map((item) => {
      const done = credited.filter((line) => lineKey(line) === lineKey(item)).reduce((sum, line) => sum + Number(line.quantity), 0);
      return [item.id, Math.max(0, Math.round((Number(item.quantity) - done) * 100) / 100)];
    }),
  );
}

export function creditNotePayload({ mode, quantities, reason }: CreditNoteSchema): CreditNotePayload {
  return {
    ...(mode === "PARTIEL"
      ? { items: Object.entries(quantities).flatMap(([invoice_item_id, quantity]) => (quantity === undefined ? [] : [{ invoice_item_id, quantity }])) }
      : {}),
    reason: reason || undefined,
  };
}

// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { creditNotePayload, creditNoteSchema, remainingQuantities } from "./credit-note.schema.ts";

const chair = { id: "a", sales_order_item_id: "l1", label: "Chaise", quantity: 3, unit_price: 1000 };
const table = { id: "b", sales_order_item_id: "l2", label: "Table", quantity: 1, unit_price: 5000 };

test("avoir partiel : la quantité saisie est envoyée, pour les seules lignes cochées", () => {
  const values = creditNoteSchema({ a: 3, b: 1 }).parse({ mode: "PARTIEL", quantities: { a: "1", b: undefined }, reason: "" });
  assert.deepEqual(creditNotePayload(values), { items: [{ invoice_item_id: "a", quantity: 1 }], reason: undefined });
});

test("avoir total : aucune ligne envoyée", () => {
  const values = creditNoteSchema({ a: 3 }).parse({ mode: "TOTAL", quantities: {}, reason: "Retour" });
  assert.deepEqual(creditNotePayload(values), { reason: "Retour" });
});

test("quantité refusée si vide, nulle ou au-delà du restant ; au moins une ligne", () => {
  const errorPath = (quantities: Record<string, unknown>) => creditNoteSchema({ a: 2 }).safeParse({ mode: "PARTIEL", quantities }).error?.issues[0]?.path;
  assert.deepEqual(errorPath({ a: "" }), ["quantities", "a"]);
  assert.deepEqual(errorPath({ a: "0" }), ["quantities", "a"]);
  assert.deepEqual(errorPath({ a: "2.01" }), ["quantities", "a"]);
  assert.deepEqual(errorPath({}), ["quantities"]);
  assert.equal(errorPath({ a: "2" }), undefined);
});

test("quantité restante : avoirs déjà émis déduits, sur la même ligne de commande", () => {
  const credit = { document_type: "AVOIR" as const, items: [{ ...chair, id: "z", quantity: 1 }] };
  const proforma = { document_type: "PROFORMA" as const, items: [chair, table] };
  assert.deepEqual(remainingQuantities([chair, table], [proforma, credit]), { a: 2, b: 1 });
  assert.deepEqual(remainingQuantities([chair], [credit, credit, credit]), { a: 0 });
});

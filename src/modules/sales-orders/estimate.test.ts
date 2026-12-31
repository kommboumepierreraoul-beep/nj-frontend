// Lancer : npm test
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import type { CommissionRule } from "../commission-rules/types";
import type { EstimateContext } from "./estimate";

// Node ne connaît pas l'alias « @/ » du projet.
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context) });

const XAF = { id: "xaf", code: "XAF" };
const USD = { id: "usd", code: "USD" };
const XOF = { id: "xof", code: "XOF" };
const rule = { currency_id: "xaf", is_active: true } as CommissionRule;
const rules: CommissionRule[] = [
  { ...rule, id: "b", min_amount: 100000, max_amount: null, commission_type: "POURCENTAGE", rate_or_amount: 10, sort_order: 1 },
  { ...rule, id: "a", min_amount: 0, max_amount: 100000, commission_type: "FORFAIT", rate_or_amount: 10000, sort_order: 0 },
];
const context: EstimateContext = { currency: XAF, base: XAF, client: { has_custom_commission: false, custom_commission_rate: null }, rules, discount: undefined, taxRate: 0 };
const figures = ({ subtotal, commission, total, margin }: { subtotal: number; commission: number | null; total: number | null; margin: number | null }) => [subtotal, commission, total, margin];

test("estimation : montants relevés dans les réponses de l'API", async () => {
  const { estimateOrder } = await import("./estimate.ts");

  // USD, forfait converti au taux du marché, remise, achats en CNY.
  const cny = { item_type: "PRODUIT", quantity: 1, purchase_currency_id: "cny" };
  const lines = [
    { ...cny, unit_price: "31.88", purchase_unit_price: "8.0053", purchase_exchange_rate: "0.6399194042" },
    { ...cny, unit_price: "75.22", purchase_unit_price: "1.7773", purchase_exchange_rate: "0.7681512599" },
  ];
  assert.deepEqual(figures(estimateOrder(lines, { ...context, currency: USD, rateToBase: 605, discount: "12.07" })), [107.1, 16.53, 111.56, 105.07]);

  // USD, palier en pourcentage, TVA, achats dans la devise de la commande.
  const own = { item_type: "PRODUIT", quantity: 12.5, purchase_currency_id: "usd" };
  const priced = [{ ...own, unit_price: 29.93, purchase_unit_price: 24.5617 }, { ...own, unit_price: 77.67, purchase_unit_price: 25.374 }];
  assert.deepEqual(figures(estimateOrder(priced, { ...context, currency: USD, rateToBase: 605, taxRate: 20 })), [1345.01, 134.5, 1775.41, 855.31]);

  // XOF, sans centimes : service, remises de ligne et de commande.
  const service = { item_type: "SERVICE", quantity: 120, unit_price: 1540.64, discount_amount: 36.33 };
  assert.deepEqual(figures(estimateOrder([service], { ...context, currency: XOF, rateToBase: 1, taxRate: 20 })), [184841, 18484, 243990, 203325]);
  assert.deepEqual(figures(estimateOrder([{ item_type: "SERVICE", quantity: 3, unit_price: 5281.74 }], { ...context, currency: XOF, rateToBase: 1, discount: 1174.3, taxRate: 5.5 })), [15845, 10000, 26028, 24671]);
});

test("estimation : commission propre du client, et rien d'affiché quand une donnée manque", async () => {
  const { estimateOrder } = await import("./estimate.ts");
  const line = { item_type: "PRODUIT", quantity: 100, unit_price: 5000, purchase_unit_price: 3000, purchase_currency_id: "xaf" };
  const own = { ...context, client: { has_custom_commission: true, custom_commission_rate: "6.50" } };
  assert.deepEqual(figures(estimateOrder([line], { ...own, rules: undefined })), [500000, 32500, 532500, 232500]);

  assert.deepEqual(figures(estimateOrder([line], { ...context, rules: undefined })), [500000, null, null, null]);
  assert.deepEqual(figures(estimateOrder([line], { ...context, client: undefined })), [500000, null, null, null]);
  assert.deepEqual(figures(estimateOrder([line], { ...context, currency: USD })), [500000, null, null, null]);
  assert.deepEqual(figures(estimateOrder([{ ...line, purchase_unit_price: "" }], context)), [500000, 50000, 550000, null]);
  assert.deepEqual(figures(estimateOrder([{ ...line, purchase_currency_id: "cny" }], context)), [500000, 50000, 550000, null]);
  assert.deepEqual(figures(estimateOrder([line], { ...context, discount: 500001 })), [500000, 50000, null, null]);

  // Montant saisi pour la commande : il remplace la règle, zéro compris ; un champ vide la garde.
  assert.deepEqual(figures(estimateOrder([line], { ...own, customCommission: "5000" })), [500000, 5000, 505000, 205000]);
  assert.deepEqual(figures(estimateOrder([line], { ...own, customCommission: 0 })), [500000, 0, 500000, 200000]);
  assert.deepEqual(figures(estimateOrder([line], { ...own, customCommission: "" })), [500000, 32500, 532500, 232500]);

  // Commande existante : la commission figée ne dépend plus des règles.
  assert.deepEqual(figures(estimateOrder([line], { ...context, rules: undefined, commission: "10000.00", taxRate: 20 })), [500000, 10000, 612000, 210000]);
});

// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { applied, choose, create, credit, creditable, dash, emit, pay, seed, setStatus, sums } from "./model.ts";

const AT = "2027-01-28 10:00";
const open = () => {
  const agency = seed();
  return { agency, order: (ref: string) => agency.orders.find((order: { ref: string }) => order.ref === ref)! };
};

test("les montants de l'agence fictive suivent les règles de l'application", () => {
  const { agency, order } = open();
  const lamps = sums(agency, order("SIM-2027-0105-002"));
  assert.deepEqual([lamps.total, lamps.due, lamps.cost, lamps.margin], [220000, 120000, 105840, 114160]);
  const paid = sums(agency, order("SIM-2027-0108-001"));
  assert.deepEqual([paid.total, paid.pay], [1011150, "Payée"]);
  assert.ok(order("SIM-2027-0108-001").docs.some((document: { t: string }) => document.t === "FACTURE"));
  assert.deepEqual([applied(agency, "CNY", "Gabon").buy, applied(agency, "CNY", "Cameroun").buy], [90, 88.2]);
  assert.equal(dash(agency, "month").got, 1461150);
});

test("proforma, choix, paiement et avoir : les refus et les effets", () => {
  const { agency, order } = open();
  const bags = order("SIM-2027-0118-001");
  assert.ok(setStatus(agency, bags, "CONFIRMEE", "", AT), "pas de confirmation sans offre retenue");
  assert.ok(pay(agency, bags, { amt: 5, date: AT }), "pas de paiement sans offre retenue");
  choose(agency, bags, 1);
  assert.equal(setStatus(agency, bags, "CONFIRMEE", "", AT), undefined);

  const kettles = order("SIM-2027-0127-001");
  emit(agency, kettles, AT);
  emit(agency, kettles, AT);
  assert.deepEqual([kettles.docs[0].status, kettles.docs[1].n, kettles.status], ["Remplacée", `${kettles.ref}-V2`, "BROUILLON"]);
  assert.equal(pay(agency, kettles, { amt: 9e6, date: AT }), "over");

  const school = order("SIM-2027-0121-001");
  assert.equal(credit(agency, school, school.docs[0], { 0: 10 }, "", AT), undefined);
  assert.deepEqual([sums(agency, school).credit, creditable(school, school.docs[0], 0)], [85000, 70]);
  assert.ok(create(agency, { client: "", type: "C", lines: [{ name: "", q: 0, sell: 0 }] }, "").E?.lines);
});

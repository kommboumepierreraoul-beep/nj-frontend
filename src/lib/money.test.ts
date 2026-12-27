// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { amountStep, formatExchangeRate, formatMoney, remainingDue } from "./money.ts";

const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

test("décimales d'un montant selon la devise", () => {
  assert.equal(plain(formatMoney(88200.4, "XAF", "fr-FR")), "88 200 FCFA");
  assert.equal(plain(formatMoney(1500, "XOF", "fr-FR")), "1 500 F CFA");
  assert.equal(plain(formatMoney(1500, "JPY", "en-US")), "¥1,500");
  assert.equal(plain(formatMoney(173.99, "USD", "fr-FR")), "173,99 $US");
  assert.equal(plain(formatMoney(173.9, "USD", "en-US")), "$173.90");
  assert.equal(plain(formatMoney(0.5, "CNY", "fr-FR")), "0,50 CNY");
});

test("devise absente ou inconnue : aucune devise supposée", () => {
  assert.equal(plain(formatMoney(1500.5, null, "fr-FR")), "1 500,5");
  assert.equal(plain(formatMoney(1500.5, "FCFA", "fr-FR")), "1 500,5 FCFA");
});

test("taux de change", () => {
  assert.equal(formatExchangeRate(88.2, "fr-FR"), "88,20");
  assert.equal(formatExchangeRate(655.957, "fr-FR"), "655,957");
  assert.equal(formatExchangeRate(0.00173988, "fr-FR"), "0,0017399");
});

test("reste à payer aux décimales de la devise", () => {
  assert.equal(remainingDue(1000.31, 1000, 0, "XAF"), 0);
  assert.equal(remainingDue(1000.31, 1000, 0, "USD"), 0.31);
  assert.equal(remainingDue(5000, 1000, 1500, "XOF"), 2500);
  assert.equal(remainingDue(1000, 1200, 0, "XAF"), 0);
});

test("saisie : pas de centimes en XAF, sauf montant déjà enregistré avec centimes", () => {
  assert.equal(amountStep("XAF"), 1);
  assert.equal(amountStep("XOF", "1500.00"), 1);
  assert.equal(amountStep("XAF", "100.50"), 0.01);
  assert.equal(amountStep("CNY"), 0.01);
  assert.equal(amountStep(undefined), 0.01);
});

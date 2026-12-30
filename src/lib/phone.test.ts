// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { changeCountry, editPhone, formatInternational, formatNational, isPhone, nationalExample, phoneCountries, readPhone, splitPhone, writePhone } from "./phone.ts";

test("numéro enregistré : découpé en pays et numéro, indicatifs partagés compris", () => {
  assert.deepEqual(readPhone("237698555374"), { country: "CM", national: "6 98 55 53 74" });
  assert.deepEqual(readPhone("33612345678"), { country: "FR", national: "06 12 34 56 78" });
  assert.equal(readPhone("14165550123").country, "CA");
  assert.equal(readPhone("12133734253").country, "US");
  assert.equal(readPhone("77012345678").country, "KZ");
  assert.equal(readPhone("79123456789").country, "RU");
  assert.deepEqual(readPhone(""), { country: "CM", national: "" });
  // Ancien numéro incorrect : rien n'est perdu.
  assert.equal(writePhone(readPhone("23712345")), "+23712345");
  for (const stored of ["237698555374", "33612345678", "14165550123", "77012345678", "79123456789", "8613812345678", "2250707123456"]) assert.equal(writePhone(readPhone(stored)), `+${stored}`);
});

test("collage d'un numéro complet", () => {
  const cameroon = { country: "CM", national: "6 98 55 53 74" };
  for (const pasted of ["+237 698 55 53 74", "00237698555374", " +237-698-555-374 ", "698555374"]) assert.deepEqual(splitPhone(pasted, "CM"), cameroon);
  assert.deepEqual(splitPhone("00237698555374", "FR"), cameroon);
  assert.equal(splitPhone("+237 12", "CM"), null);
});

test("mise en forme, vérification et numéro vide", () => {
  assert.equal(formatNational("698555374", "CM"), "6 98 55 53 74");
  // Changer de pays garde les chiffres.
  assert.deepEqual(changeCountry("6 98 55 53 74", "FR"), { country: "FR", national: "06 98 55 53 74" });
  // Aller et retour entre pays : même numéro, ni doublé ni précédé d'un 0 de trop.
  assert.equal((["FR", "CI", "CM", "CM"] as const).reduce((national, country) => changeCountry(national, country).national, "6 98 55 53 74"), "6 98 55 53 74");
  assert.equal(changeCountry("6 98 55", "FR").national.replace(/\D/g, ""), "69855");
  assert.equal(isPhone(writePhone({ country: "CM", national: "6 98 55 53 74" })), true);
  assert.equal(isPhone(writePhone({ country: "CM", national: "6 98 55 53" })), false);
  assert.equal(isPhone(writePhone({ country: "FR", national: "6 98 55 53 74 1" })), false);
  assert.equal(writePhone({ country: "FR", national: " " }), "");
  assert.equal(formatInternational("237698555374"), "+237 6 98 55 53 74");
  for (const { code } of phoneCountries("fr")) if (nationalExample(code)) assert.equal(isPhone(writePhone({ country: code, national: nationalExample(code) })), true, code);
});

test("curseur : reste après le même chiffre, et un espace effacé emporte un chiffre", () => {
  // « 6 98 |55 53 74 » : un 1 ajouté au milieu.
  assert.deepEqual(editPhone("6 98 55 53 7", "6 98 155 53 7", 6, "CM"), { national: "6 98 15 55 37", caret: 6 });
  // Retour arrière sur l'espace après 98.
  assert.deepEqual(editPhone("6 98 55 53 74", "6 9855 53 74", 4, "CM"), { national: "6 95 55 37 4", caret: 3 });
  // Suppr sur le même espace.
  assert.deepEqual(editPhone("6 98 55 53 74", "6 9855 53 74", 4, "CM", true), { national: "6 98 55 37 4", caret: 4 });
  assert.equal(editPhone("6 98", "", 0, "CM").national, "");
});

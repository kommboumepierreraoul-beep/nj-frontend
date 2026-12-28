// Lancer : npm test
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { parseCsv, toRecords } from "./csv.ts";

// Node ne connaît ni l'alias « @/ » du projet, ni les imports sans extension.
registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : /^\.\.?\/(.*\/)?[^./]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});

// Mémoire du navigateur, lue par la session.
Object.defineProperty(globalThis, "localStorage", { value: { getItem: () => null, setItem() {} } });

const DANGEROUS = ["=1+1", "+cmd|' /C calc'!A0", "-2+3+cmd|'x'!A0", "@SUM(A1)", "\tx", "\r=1+1", " =1+1", '=HYPERLINK("http://evil.test";"ok")'];
const HARMLESS = ["+237 699 00 11 22", "+237699001122", "-12.5", "-1 500,00", "Boutique d'Élégance", "'Chez Paul'", "—"];

async function exported(format: "CSV" | "XLSX", rows: (string | number)[][]): Promise<string> {
  const { exportRows } = await import("./export.ts");
  let blob = new Blob();
  Object.assign(globalThis, { document: { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } } });
  URL.createObjectURL = (value) => ((blob = value as Blob), "blob:test");
  exportRows(format, "test", "Test", rows);
  return blob.text();
}

test("export CSV : aucun texte ne devient une formule, et l'import retrouve l'original", async () => {
  const csv = await exported("CSV", [["Nom", "Montant"], ...[...DANGEROUS, ...HARMLESS].map((name) => [name, -5])]);
  const parsed = parseCsv(csv);
  assert.deepEqual(parsed.rows.map((row) => row[1]), [...DANGEROUS, ...HARMLESS].map(() => "-5"));
  assert.ok(parsed.rows.slice(0, DANGEROUS.length).every(([name]) => name.startsWith("'")));
  assert.deepEqual(parsed.rows.slice(DANGEROUS.length).map(([name]) => name), HARMLESS);
  const { records } = toRecords(parsed, [{ field: "name", label: "Nom" }]);
  assert.deepEqual(records.map((record) => record.values.name), [...DANGEROUS, ...HARMLESS].map((name) => name.trim()));
});

test("export Excel : mêmes protections, nombres négatifs intacts", async () => {
  const html = await exported("XLSX", [["=1+1", -5, "+237 699 00 11 22"]]);
  assert.match(html, /<td>'=1\+1<\/td>/);
  assert.match(html, />-5<\/td><td>\+237 699 00 11 22<\/td>/);
});

test("export PDF : nom de l'organisation courante, et script d'impression bien fermé", async () => {
  const [{ exportRows }, { useAuthStore }] = await Promise.all([import("./export.ts"), import("../stores/auth.store.ts")]);
  useAuthStore.setState({ user: { organization: { name: "Awa & <b>Fils</b>" } } as never });
  let html = "";
  Object.assign(globalThis, { window: { open: () => ({ document: { open() {}, write: (text: string) => (html += text), close() {} } }) } });
  exportRows("PDF", "test", "Test", [["Nom"], ["Awa"]]);
  assert.match(html, /<script>[^<]*<\/script>/);
  assert.match(html, /Awa &amp; &lt;b&gt;Fils/);
  assert.doesNotMatch(html, /NJ GLOBAL TRADE|<b>/i);
});

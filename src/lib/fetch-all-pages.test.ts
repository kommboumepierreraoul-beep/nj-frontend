// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchAllPages } from "./fetch-all-pages.ts";

test("export : toutes les pages, 200 lignes au plus par appel", async () => {
  const rows = Array.from({ length: 450 }, (_, index) => index);
  const calls: number[] = [];
  const all = await fetchAllPages(async ({ page, per_page }) => {
    calls.push(per_page);
    return { data: rows.slice((page - 1) * per_page, page * per_page), meta: { current_page: page, last_page: Math.ceil(rows.length / per_page), per_page, total: rows.length } };
  });
  assert.deepEqual(all.data, rows);
  assert.deepEqual(calls, [200, 200, 200]);
});

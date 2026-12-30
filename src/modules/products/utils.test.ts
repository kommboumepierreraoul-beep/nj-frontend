import assert from "node:assert/strict";
import { test } from "node:test";
import { rootCategory, suggestCategoryCode } from "./utils.ts";
import type { ProductCategory } from "./types.ts";

test("propose un code court et libre", () => {
  assert.equal(suggestCategoryCode("Électronique", []), "ELEC");
  assert.equal(suggestCategoryCode("Électroménager", ["ELEC"]), "ELECT");
  assert.equal(suggestCategoryCode("Électro", ["ELEC", "ELECT", "ELECTR"]), "ELECT2");
  assert.equal(suggestCategoryCode("Auto et moto", [null]), "AUTO");
  assert.equal(suggestCategoryCode("", []), "");
});

test("remonte à la catégorie principale", () => {
  const categories = [{ id: "a", parent_id: null }, { id: "b", parent_id: "a" }, { id: "c", parent_id: "b" }] as ProductCategory[];
  assert.equal(rootCategory(categories, "c")?.id, "a");
  assert.equal(rootCategory(categories, undefined), undefined);
});

// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { isAcceptedAttachment } from "./attachment-formats.ts";

test("pièces jointes : formats de l'API acceptés, le reste refusé avant l'envoi", () => {
  for (const name of ["photo.JPG", "IMG_1.heic", "devis.v2.pdf", "liste.xlsx", "notes.txt"]) assert.ok(isAcceptedAttachment(name), name);
  for (const name of ["logo.svg", "page.html", "archive.zip", "facture.pdf.exe", "pdf", "fichier."]) assert.ok(!isAcceptedAttachment(name), name);
});

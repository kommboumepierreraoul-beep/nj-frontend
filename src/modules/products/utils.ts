import type { Attachment } from "@/modules/attachments/types";
import type { Product, ProductCategory } from "./types";

/**
 * Sélectionne le visuel à utiliser comme vignette produit (liste Produits,
 * grille Catalogue) : la pièce jointe `PRODUCT_IMAGE` marquée `is_primary`,
 * sinon la première par `sort_order`. Remplace l'ancien champ
 * `product.primary_image_url`, qui n'a jamais existé côté API
 * (`ProductResource` ne renvoie que `attachments`, jamais d'URL précalculée).
 */
export function getPrimaryImage(product: Pick<Product, "attachments">): Attachment | undefined {
  const images = (product.attachments ?? []).filter((a) => a.media_types.includes("PRODUCT_IMAGE"));
  if (images.length === 0) return undefined;
  return images.slice().sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || a.sort_order - b.sort_order)[0];
}

/** Raccourci : URL publique du visuel principal d'un produit, ou `undefined` s'il n'y en a pas. */
export function getPrimaryImageUrl(product: Pick<Product, "attachments">): string | undefined {
  return getPrimaryImage(product)?.url ?? undefined;
}

/** Catégorie principale d'une catégorie : c'est elle qui porte le code des références. */
export function rootCategory(categories: ProductCategory[], id?: string | null): ProductCategory | undefined {
  let category = categories.find((item) => item.id === id);
  for (let depth = 0; category?.parent_id && depth < 20; depth += 1) {
    const parentId = category.parent_id;
    category = categories.find((item) => item.id === parentId);
  }
  return category;
}

/** Code proposé pour une catégorie principale ; même règle que `ProductReferences::suggestCode` côté serveur. */
export function suggestCategoryCode(name: string, taken: (string | null)[]): string {
  const words = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  const letters = (words[0] ?? "").length >= 3 ? words[0] : words.join("");
  if (letters.length < 2) return "";
  for (const length of [4, 5, 6]) {
    if (!taken.includes(letters.slice(0, length))) return letters.slice(0, length);
  }
  let index = 2;
  while (taken.includes(letters.slice(0, 6 - String(index).length) + index)) index += 1;
  return letters.slice(0, 6 - String(index).length) + index;
}

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ClientCategory } from "../types";
import { translate } from "@/i18n/translate";

/**
 * Badge de catégorie/provenance (Doc/spec_pages_clients.md § 11 et § Badges) :
 * couleur ou logo définis par l'utilisateur, jamais un mapping codé en dur —
 * `badge_image_url` prime sur `badge_color` si les deux sont renseignés.
 *
 * ⚠️ `badge_image_url` est un chemin relatif au disque `public` du backend
 * (`ClientCategoryResource`), jamais une URL absolue — toujours le résoudre
 * avec ` ?? undefined` avant de le passer en `src`, sous peine de logo qui ne
 * s'affiche jamais (même bug que sur les visuels produit, déjà corrigé).
 */
export function CategoryBadge({ category, className }: { category: ClientCategory | null; className?: string }) {
  if (!category) {
    return <span className={cn("text-xs text-muted-foreground", className)}>{translate("t.sansCategorie")}</span>;
  }

  const logoUrl = category.badge_image_url ?? undefined;
  if (logoUrl) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-foreground", className)}>
        <Image src={logoUrl} alt="" width={14} height={14} className="h-3.5 w-3.5 rounded-full object-cover" unoptimized />
        {category.label}
      </span>
    );
  }

  // Couleur libre : elle teinte le fond et la pastille, pas le texte, pour rester lisible en clair comme en sombre.
  const color = category.badge_color ?? "#666666";
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-foreground", className)}
      style={{ backgroundColor: `${color}1a` }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {category.label}
    </span>
  );
}

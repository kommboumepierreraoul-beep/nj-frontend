import { Globe } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** Emplacement du logo de l'agence dans les exemples. La taille du texte règle l'ensemble. */
export function SampleLogo({ className }: { className?: string }) {
  const t = useT();
  return (
    <span className={cn("inline-flex items-center gap-[0.45em] font-bold tracking-tight", className)}>
      <span className="flex h-[1.7em] w-[1.7em] items-center justify-center rounded-[0.45em] bg-[var(--y)] text-[#000]">
        <Globe aria-hidden className="h-[1.1em] w-[1.1em]" />
      </span>
      {t("site.sheet.logo")}
    </span>
  );
}

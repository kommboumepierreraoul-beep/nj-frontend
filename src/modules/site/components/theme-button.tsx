"use client";

import { Moon, Sun } from "lucide-react";
import { useUiStore } from "@/stores/ui.store";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** Mode clair ou noir, partagé avec l'application. */
export function ThemeButton({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const t = useT();
  const dark = useUiStore((state) => state.theme === "dark");
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const label = t(dark ? "site.lightMode" : "site.darkMode");
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} className={cn("inline-flex cursor-pointer items-center gap-3 rounded-full transition-colors duration-300 hover:bg-[var(--pale)]", className)}>
      <Moon aria-hidden className="h-5 w-5 dark:hidden" />
      <Sun aria-hidden className="hidden h-5 w-5 dark:block" />
      {withLabel ? label : null}
    </button>
  );
}

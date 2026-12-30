"use client";

import { Moon, Sun } from "lucide-react";
import { useUiStore } from "@/stores/ui.store";
import { useT } from "@/i18n";

/** Mode clair ou noir, partagé avec l'application. */
export function ThemeButton({ className, withLabel = false }: { className: string; withLabel?: boolean }) {
  const t = useT();
  const dark = useUiStore((state) => state.theme === "dark");
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const label = t(dark ? "site.lightMode" : "site.darkMode");
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} className={className}>
      <Moon aria-hidden size={20} className="dark:hidden" />
      <Sun aria-hidden size={20} className="hidden dark:block" />
      {withLabel ? label : null}
    </button>
  );
}

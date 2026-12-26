"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getVisibleChildren, navLabel, type NavItem } from "@/config/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

/** Onglets communs aux pages d'une même rubrique ; absents des autres pages. */
export function SettingsTabs({ item, children }: { item: NavItem; children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const tabs = getVisibleChildren(item, user);
  if (!tabs.some((tab) => tab.href === pathname)) return children;

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-6">
      <nav aria-label={translate("nav.settings")} className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]">
        {tabs.map((tab) => {
          const active = tab.href === pathname;
          return (
            <Link
              key={tab.label}
              href={tab.href ?? "#"}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap border-b-2 pb-3 text-[13.5px] transition-colors",
                active ? "border-accent font-semibold text-foreground" : "border-transparent font-medium text-muted-foreground hover:text-foreground",
              )}
            >
              {navLabel(tab)}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}

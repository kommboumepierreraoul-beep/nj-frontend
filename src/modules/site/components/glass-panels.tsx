"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { FileText, Package, ShieldCheck, ShoppingCart, Users, Wallet, type LucideIcon } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

const PANELS: { key: string; icon: LucideIcon }[] = [
  { key: "documents", icon: FileText },
  { key: "clients", icon: Users },
  { key: "suppliers", icon: Package },
  { key: "orders", icon: ShoppingCart },
  { key: "payments", icon: Wallet },
  { key: "team", icon: ShieldCheck },
];
const OFFERS = [
  { name: "A", total: 330000 },
  { name: "B", total: 220000 },
  { name: "C", total: null },
];

/** Les modules du système en panneaux de verre qui se déploient ; celui de devant porte une proforma fictive. */
export function GlassPanels({ className }: { className?: string }) {
  const t = useT();
  const stage = useRef<HTMLDivElement>(null);

  // Les panneaux suivent légèrement la souris.
  useEffect(() => {
    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      stage.current?.style.setProperty("--px", String(event.clientX / window.innerWidth - 0.5));
      stage.current?.style.setProperty("--py", String(event.clientY / window.innerHeight - 0.5));
    }
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  return (
    <div ref={stage} aria-hidden className={cn("site-stage", className)}>
      {PANELS.map(({ key, icon: Icon }, index) => (
        <div key={key} className={`site-pane site-pane-${key}`} style={{ "--i": index } as CSSProperties}>
          {index === 0 ? (
            <div className="flex h-full flex-col p-[1.5em]">
              <Icon className="h-[2.4em] w-[2.4em]" strokeWidth={1.5} />
              <p className="mt-[1.1em] text-[1.35em] font-semibold leading-tight tracking-tight">{t("site.sheet.title")}</p>
              <p className="mt-[0.3em] text-[0.85em] opacity-70 max-sm:text-[1em]">{t("site.sheet.referenceValue")}</p>
              <dl className="mt-auto text-[0.9em] tabular-nums max-sm:text-[1em]">
                {OFFERS.map(({ name, total }) => (
                  <div key={name} className={cn("flex justify-between rounded-[0.6em] px-[0.7em] py-[0.65em]", total === 220000 && "bg-[var(--y)] font-semibold text-[#000]")}>
                    <dt>{t(`site.sheet.short${name}`)}</dt>
                    <dd>{total ? formatNumber(total) : "—"}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div className="flex h-full flex-col items-end justify-between p-[1.3em]">
              <Icon className="h-[2em] w-[2em]" strokeWidth={1.5} />
              <span className="text-[1.15em] font-medium [writing-mode:vertical-rl]">{t(`site.system.${key}`)}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

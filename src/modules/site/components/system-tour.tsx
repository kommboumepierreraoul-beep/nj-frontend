"use client";

import { useState } from "react";
import { FileText, Package, ShieldCheck, ShoppingCart, Users, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

const MODULES: { key: string; icon: LucideIcon }[] = [
  { key: "clients", icon: Users },
  { key: "suppliers", icon: Package },
  { key: "orders", icon: ShoppingCart },
  { key: "payments", icon: Wallet },
  { key: "documents", icon: FileText },
  { key: "team", icon: ShieldCheck },
];

/** Les modules du système : un choix à gauche, son aperçu (données fictives) à droite. */
export function SystemTour() {
  const t = useT();
  const [active, setActive] = useState(0);
  const current = `site.system.${MODULES[active].key}`;

  return (
    <section id="systeme" className="site-section px-5 pb-14 pt-24 sm:px-10 lg:px-16 lg:pb-20">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="site-wide max-w-[19ch] text-[clamp(1.9rem,4.6vw,3.6rem)]">{t("site.system.title")}</h2>
        <p className="mt-6 max-w-[58ch] text-[17px] leading-relaxed text-[var(--soft)]">{t("site.system.lead")}</p>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 sm:mt-12 sm:gap-6 lg:mt-16 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
          <div role="group" aria-label={t("site.system.modules")} className="site-chips relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:p-0 lg:auto-rows-fr lg:grid-cols-1 lg:gap-0">
            {/* Le fond jaune glisse d'un module à l'autre. */}
            <span aria-hidden className="absolute inset-x-0 top-0 hidden h-1/6 rounded-xl bg-[var(--y)] transition-transform duration-700 ease-[var(--ease)] lg:block" style={{ transform: `translateY(${active * 100}%)` }} />
            {MODULES.map(({ key, icon: Icon }, index) => (
              <button
                key={key}
                type="button"
                aria-pressed={active === index}
                onClick={(event) => {
                  setActive(index);
                  // Sur mobile, la rangée glisse pour montrer le module choisi et ses voisins.
                  event.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
                }}
                className={cn(
                  "relative flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-left sm:min-h-14 sm:gap-3 text-[15px] font-semibold transition-colors duration-500 sm:px-5 sm:text-[17px] lg:min-h-[68px] lg:bg-transparent lg:px-6 lg:text-[18px]",
                  active === index ? "bg-[var(--y)] text-[#000]" : "hover:bg-[var(--pale)] max-lg:bg-[var(--card)] max-lg:ring-1 max-lg:ring-inset max-lg:ring-[var(--line)]",
                )}
              >
                <Icon aria-hidden className="h-5 w-5 shrink-0" />
                {t(`site.system.${key}`)}
              </button>
            ))}
          </div>

          <div aria-live="polite" className="flex min-h-[380px] flex-col site-card p-5 sm:min-h-[400px] sm:p-10">
            <div key={current} className="site-swap flex flex-1 flex-col">
              <h3 className="site-wide text-[clamp(1.35rem,2.8vw,2.1rem)]">{t(`${current}.title`)}</h3>
              <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed sm:mt-4 sm:text-[17px]">{t(`${current}.text`)}</p>
              <ul className="mt-auto pt-5 sm:pt-8">
                {[1, 2, 3].map((row) => {
                  const [name, detail, state] = t(`${current}.row${row}`).split(" | ");
                  return (
                    <li key={row} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-[var(--line)] py-2.5 sm:flex sm:py-3.5 text-[15px] sm:text-[17px]">
                      <span className="font-bold">{name}</span>
                      <span className="row-start-2 text-[14px] sm:ml-auto sm:text-[17px]">{detail}</span>
                      <span className="row-span-2 whitespace-nowrap rounded-lg bg-[var(--pale)] px-3 py-1 text-[14px] font-semibold sm:min-w-[120px] sm:text-center">{state}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="text-[14px] text-[var(--soft)]">{t("site.system.fictional")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

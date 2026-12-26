"use client";

import { BellRing, FileText, ShoppingCart, Users, Wallet, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { formatNumber } from "@/lib/format";
import { useT } from "@/i18n";

const TABS: { key: string; icon: LucideIcon }[] = [
  { key: "orders", icon: ShoppingCart },
  { key: "clients", icon: Users },
  { key: "documents", icon: FileText },
  { key: "payments", icon: Wallet },
];

/** Le système sur téléphone : aperçu dessiné, données fictives. */
export function PocketSection() {
  const t = useT();
  return (
    <section id="mobile" className="site-section overflow-hidden px-5 sm:px-10 lg:px-16">
      <div className="mx-auto grid max-w-[1240px] items-center gap-x-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="pb-4 pt-20 lg:py-28">
          <h2 className="site-wide text-[clamp(2.1rem,4.6vw,3.7rem)]">
            {t("site.pocket.one")} <span className="site-fade">{t("site.pocket.two")}</span>
          </h2>
          <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-[var(--soft)]">{t("site.pocket.text")}</p>
          <p className="mt-4 text-[14px] text-[var(--soft)]">{t("site.system.fictional")}</p>
        </div>

        <div aria-hidden className="site-pocket relative mx-auto h-[430px] w-full max-w-[600px] sm:h-[520px]">
          <span className="site-beam" />
          <div className="site-phone">
            <div className="flex h-full flex-col rounded-[34px] bg-white px-4 pb-3 pt-5">
              <div className="flex items-center justify-between">
                <BrandLogo className="h-7" />
                <BellRing className="h-4 w-4" />
              </div>
              <p className="mt-5 text-[22px] font-medium leading-tight tracking-tight">{t("site.pocket.hello")}</p>
              <p className="mt-4 text-[12px] font-semibold">{t("site.system.orders")}</p>
              <ul className="mt-1">
                {[1, 2, 3].map((row) => {
                  const [name, detail, state] = t(`site.system.orders.row${row}`).split(" | ");
                  return (
                    <li key={row} className="flex items-center justify-between gap-2 border-b border-black/10 py-2.5 text-[12px] leading-tight">
                      <span>
                        <span className="block font-semibold">{name}</span>
                        <span className="text-[var(--soft)]">{detail}</span>
                      </span>
                      <span className="rounded-md bg-[var(--pale)] px-2 py-1 font-medium">{state}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 rounded-xl bg-[var(--y)] p-3 text-[12px] text-[#000]">
                <p>{t("site.system.orders.row1").split(" | ")[0]}</p>
                <p className="mt-0.5 text-[17px] font-semibold tabular-nums">{t("site.journey.payment.card", { a: formatNumber(100000), b: formatNumber(220000) })}</p>
              </div>
              <div className="mt-auto flex justify-between px-2 pt-3">
                {TABS.map(({ key, icon: Icon }, index) => (
                  <Icon key={key} className={index ? "h-5 w-5 opacity-40" : "h-5 w-5"} strokeWidth={1.75} />
                ))}
              </div>
            </div>
          </div>
          {[
            { icon: FileText, title: "site.system.documents.row1", place: "left-0 top-[24%] -rotate-6 max-sm:!hidden" },
            { icon: Wallet, title: "site.system.documents.row2", place: "right-0 top-[9%] rotate-6 max-sm:-right-2 max-sm:top-0" },
          ].map(({ icon: Icon, title, place }) => {
            const [name, detail] = t(title).split(" | ");
            return (
              <div key={title} className={`site-chip ${place}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--y)] text-[#000]">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="text-[13px] leading-tight">
                  <span className="block font-semibold">{name}</span>
                  <span className="text-[var(--soft)]">{detail}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

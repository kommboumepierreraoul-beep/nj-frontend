"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { MovingNumber } from "./moving-number";
import { ProformaSheet, type DemoOffer } from "./proforma-sheet";

/** Exemple fictif ; même calcul que l'application (commission du client, taux de change figé). */
const COMMISSION = 0.1;
const YUAN_RATE = 84;
const OFFERS: DemoOffer[] = [
  { name: "A", price: 3000, yuan: 20, minimum: 50, days: 15, weight: 0.45 },
  { name: "B", price: 2000, yuan: 12, minimum: 100, days: 20, weight: 0.35 },
  { name: "C", price: 1500, yuan: 9, minimum: 300, days: 30, weight: 0.3 },
];

/** À gauche ce que l'agence saisit et gagne, à droite la proforma qui se met à jour. */
export function OfferDemo() {
  const t = useT();
  const [quantity, setQuantity] = useState(100);
  const [wanted, setWanted] = useState(1);
  const selected = quantity >= OFFERS[wanted].minimum ? wanted : 0;
  const total = quantity * OFFERS[selected].price * (1 + COMMISSION);
  const cost = quantity * OFFERS[selected].yuan * YUAN_RATE;

  return (
    <section id="proforma" className="site-section px-5 pb-16 pt-24 sm:px-10 lg:px-16 lg:pb-24">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="site-wide max-w-[17ch] text-[clamp(1.9rem,4.6vw,3.6rem)]">{t("site.demo.title")}</h2>
        <p className="mt-6 max-w-[62ch] text-[17px] leading-relaxed text-[var(--soft)]">{t("site.demo.lead")}</p>

        <div className="mt-12 grid gap-x-14 gap-y-12 lg:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-start">
          <div className="lg:[@media(min-height:720px)]:sticky lg:top-28">
            <h3 className="text-[21px] font-semibold tracking-tight">{t("site.demo.yours")}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--soft)]">{t("site.demo.formula")}</p>

            <label className="mt-7 block">
              <span className="flex items-baseline justify-between text-[17px] font-semibold">
                {t("site.demo.quantity")}
                <output className="site-wide text-[28px] tabular-nums">{quantity}</output>
              </span>
              <input
                type="range"
                aria-label={t("site.demo.quantity")}
                min={50}
                max={500}
                step={10}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                style={{ "--fill": `${(quantity - 50) / 4.5}%` } as CSSProperties}
                className="site-range mt-2 h-11 w-full cursor-pointer"
              />
            </label>

            <p id="demo-choice" className="mt-6 text-[17px] font-semibold">
              {t("site.demo.choice")}
            </p>
            <div role="group" aria-labelledby="demo-choice" className="relative mt-3 grid grid-cols-3 rounded-xl bg-[var(--pale)]">
              {/* Le fond jaune glisse d'un choix à l'autre. */}
              <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 rounded-xl bg-[var(--y)] transition-transform duration-700 ease-[var(--ease)]" style={{ transform: `translateX(${selected * 100}%)` }} />
              {OFFERS.map((offer, index) => (
                <button key={offer.name} type="button" disabled={quantity < offer.minimum} aria-pressed={selected === index} onClick={() => setWanted(index)} className={cn("relative min-h-13 cursor-pointer rounded-xl px-1 text-[15px] font-bold transition-[color,opacity] duration-500 disabled:cursor-not-allowed disabled:opacity-45", selected === index && "text-[#000]")}>
                  {t(`site.sheet.short${offer.name}`)}
                </button>
              ))}
            </div>
            <p className={cn("mt-2 min-h-6 text-[14px] text-[var(--soft)] transition-opacity duration-500", quantity >= 300 && "opacity-0")} aria-hidden={quantity >= 300}>
              {t("site.demo.minimum", { x: quantity < 100 ? 100 : 300 })}
            </p>

            <dl className="mt-5">
              {[
                ["site.demo.clientPays", total],
                ["site.demo.cost", cost],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-1.5 text-[17px]">
                  <dt>{t(String(label))}</dt>
                  <dd className="whitespace-nowrap">
                    <MovingNumber value={Number(value)} /> FCFA
                  </dd>
                </div>
              ))}
              <div className="mt-3 border-t border-[var(--line)] pt-4">
                <dt className="text-[17px] font-semibold">{t("site.demo.margin")}</dt>
                <dd className="site-wide mt-1 whitespace-nowrap text-[clamp(2rem,4vw,3rem)]">
                  <MovingNumber value={total - cost} /> <span className="text-[0.45em]">FCFA</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0">
            <h3 className="text-[21px] font-semibold tracking-tight">{t("site.demo.theirs")}</h3>
            <p className="mb-6 mt-2 max-w-[60ch] text-[15px] leading-relaxed text-[var(--soft)]">{t("site.demo.hidden")}</p>
            <ProformaSheet offers={OFFERS} quantity={quantity} selected={selected} commission={COMMISSION} />
          </div>
        </div>
      </div>
    </section>
  );
}

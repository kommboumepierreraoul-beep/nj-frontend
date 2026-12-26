"use client";

import { useState, type ReactNode } from "react";
import { formatNumber } from "@/lib/format";
import { useLocale, useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { MovingNumber } from "./moving-number";

export type DemoOffer = { name: string; minimum: number; days: number; price: number; yuan: number; weight: number };

/** Tarifs et volume fictifs du transport estimé. */
const AIR_RATE = 8000;
const SEA_RATE = 250000;
const UNIT_VOLUME = 0.002;

/** Aperçu de la proforma comparative : mêmes rubriques que le PDF généré par l'application. */
export function ProformaSheet({ offers, quantity, selected, commission }: { offers: DemoOffer[]; quantity: number; selected: number; commission: number }) {
  const t = useT();
  const { locale } = useLocale();
  // Sur mobile, l'essentiel d'abord ; le reste du document s'ouvre à la demande.
  const [open, setOpen] = useState(false);
  const detail = open ? "" : "max-sm:hidden";
  const money = (value: number) => <MovingNumber value={value} />;
  const weight = Math.round(quantity * offers[selected].weight);
  const volume = Math.round(quantity * UNIT_VOLUME * 100) / 100;

  // Une offre dont le minimum n'est pas atteint reste affichée, sans montant.
  const rows: { key: string; cell: (offer: DemoOffer) => ReactNode; always?: boolean; essential?: boolean; className?: string }[] = [
    { key: "lead", cell: (offer) => t("site.sheet.days", { x: offer.days }), always: true, essential: true },
    { key: "minimum", cell: (offer) => offer.minimum, always: true, essential: true },
    { key: "weight", cell: (offer) => <>{formatNumber(Math.round(quantity * offer.weight))} kg</> },
    { key: "price", cell: (offer) => formatNumber(offer.price), always: true, essential: true },
    { key: "quantity", cell: () => quantity },
    { key: "subtotal", cell: (offer) => money(quantity * offer.price) },
    { key: "commission", cell: (offer) => money(quantity * offer.price * commission) },
    { key: "total", cell: (offer) => money(quantity * offer.price * (1 + commission)), essential: true, className: "border-t-2 border-black text-[15px] font-extrabold sm:text-[17px]" },
    { key: "strength", cell: (offer) => t(`site.sheet.strength${offer.name}`), always: true },
    { key: "advice", cell: (offer) => t(`site.sheet.advice${offer.name}`), always: true },
  ];

  const heading = "text-[15px] font-bold";
  const term = "text-[13px] text-[var(--soft)]";

  return (
    <article aria-label={t("site.sheet.label")} className="site-paper rounded-[14px] bg-white p-5 text-[14px] leading-snug shadow-[0_24px_50px_-30px_rgb(0_0_0/0.45)] ring-1 ring-black/10 sm:p-9">
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        {/* Papier toujours blanc : version à texte noir, même en thème sombre. */}
        <img src="/logo.png" alt="NJ Global Trade Co. Ltd" className="h-14 w-auto" />
        <div className="sm:text-right">
          <p className="site-wide text-[clamp(1.2rem,2vw,1.5rem)]">{t("site.sheet.title")}</p>
          <p className={cn("mt-1.5", term)}>{t("site.sheet.notice")}</p>
        </div>
      </header>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y-2 border-black py-4 sm:grid-cols-3">
        {["reference", "issued", "valid", "client", "city", "country"].map((field) => (
          <div key={field}>
            <dt className={term}>{t(`site.sheet.${field}`)}</dt>
            <dd className="font-semibold">{t(`site.sheet.${field}Value`)}</dd>
          </div>
        ))}
      </dl>

      <p className={cn("mt-6", heading)}>{t("site.sheet.product")}</p>
      <p className="mt-1">{t("site.sheet.productValue")}</p>

      {/* Sur mobile, chaque critère passe au-dessus de ses valeurs ; les rôles gardent le sens du tableau. */}
      <table role="table" className="mt-6 block w-full border-collapse text-left tabular-nums sm:table">
        <caption className="block pb-2 text-left sm:table-caption">
          <span className={heading}>{t("site.sheet.comparison")}</span> <span className={term}>{t("site.sheet.currency")}</span>
        </caption>
        <thead role="rowgroup" className="block sm:table-header-group">
          <tr role="row" className="grid grid-cols-3 bg-black text-white sm:table-row">
            <th role="columnheader" scope="col" className="sr-only sm:not-sr-only sm:w-[24%] sm:!p-3 sm:font-bold">
              {t("site.sheet.criteria")}
            </th>
            {offers.map((offer) => (
              <th key={offer.name} role="columnheader" scope="col" className="p-2 align-top font-bold sm:w-[25.33%] sm:p-3">
                {t(`site.sheet.level${offer.name}`)}
                <span className="block text-[12px] font-medium text-[var(--y)]">{t(`site.sheet.tag${offer.name}`)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {rows.map((row) => (
            <tr key={row.key} role="row" className={cn("grid grid-cols-3 border-b border-black/10 sm:table-row", !row.essential && detail)}>
              <th role="rowheader" scope="row" className={cn("col-span-3 px-2 pt-2.5 align-top text-[13px] font-semibold sm:px-3 sm:py-2.5", row.key === "total" && "border-t-2 border-black sm:text-[15px] sm:font-extrabold")}>
                {t(`site.sheet.${row.key}`)}
              </th>
              {offers.map((offer, index) => (
                <td key={offer.name} role="cell" className={cn("px-2 pb-2.5 pt-0.5 align-top transition-colors duration-500 sm:px-3 sm:py-2.5", index === selected && "bg-[var(--pale)]", row.className, row.key === "total" && "max-sm:border-t-0")}>
                  {row.always || quantity >= offer.minimum ? row.cell(offer) : "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-5 min-h-12 w-full cursor-pointer rounded-xl border border-black/25 text-[15px] font-bold sm:hidden">
        {t(open ? "site.sheet.less" : "site.sheet.more")}
      </button>

      <div className={cn("mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2", detail)}>
        <div>
          <p className={heading}>{t("site.sheet.shipping")}</p>
          <dl className="mt-2">
            {[
              ["air", t("site.sheet.airDetail", { x: formatNumber(weight), rate: formatNumber(AIR_RATE) }), weight * AIR_RATE],
              ["sea", t("site.sheet.seaDetail", { x: volume.toLocaleString(locale), rate: formatNumber(SEA_RATE) }), volume * SEA_RATE],
            ].map(([mode, detail, cost]) => (
              <div key={mode} className="flex items-start justify-between gap-4 border-b border-black/10 py-2.5">
                <dt>
                  <span className="font-semibold">{t(`site.sheet.${mode}`)}</span>
                  <span className={cn("block", term)}>{detail}</span>
                </dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums">{money(Number(cost))} FCFA</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className={heading}>{t("site.sheet.terms")}</p>
          <dl className="mt-2">
            {["payment", "customs"].map((field) => (
              <div key={field} className="border-b border-black/10 py-2.5">
                <dt className="font-semibold">{t(`site.sheet.${field}`)}</dt>
                <dd className={term}>{t(`site.sheet.${field}Value`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className={cn("mt-6", term, detail)}>{t("site.sheet.footer")}</p>
    </article>
  );
}

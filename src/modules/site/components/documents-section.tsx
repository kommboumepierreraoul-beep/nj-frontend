"use client";

import { useState } from "react";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { localize } from "../simulation/localize";
import { credit, seed, TODAY } from "../simulation/model";
import { pdf } from "../simulation/sheets";
import type { IssuedDocument, Line, Order } from "../simulation/types";
import "../simulation/sheet.css";

const KINDS = ["choices", "several", "receipt", "invoice", "credit"] as const;
type Kind = (typeof KINDS)[number];
/** Offres de fournisseurs fictives pour le même produit : vente, achat en yuans, quantité minimum, délai. */
const OFFERS = [
  { sell: 3000, buy: 20, moq: 50, days: 15 },
  { sell: 2000, buy: 12, moq: 100, days: 20 },
  { sell: 1500, buy: 9, moq: 300, days: 30 },
  { sell: 1300, buy: 8, moq: 500, days: 35 },
  { sell: 1200, buy: 7.5, moq: 800, days: 40 },
];
const PRODUCTS = ["fans", "strips", "leads"];

// Les documents montrés sont ceux du compte démo, avec un avoir en plus.
const agency = seed();
const order = (ref: string) => agency.orders.find((item) => item.ref === ref)!;
const returned = order("SIM-2027-0121-001");
credit(agency, returned, returned.docs[0], { 0: 10 }, "", `${TODAY} 09:00`);

function sheet(kind: Kind, offers: number, quantity: number, quantities: number[]): string {
  const draw = (from: Order, type: IssuedDocument["t"]) => pdf(agency, from, from.docs.findLast((document) => document.t === type)!);
  if (kind === "receipt") return draw(order("SIM-2027-0105-002"), "RECU");
  if (kind === "invoice") return draw(order("SIM-2027-0108-001"), "FACTURE");
  if (kind === "credit") return draw(returned, "AVOIR");

  const base = order(kind === "choices" ? "SIM-2027-0105-002" : "SIM-2027-0112-001");
  const lines: Line[] =
    kind === "choices"
      ? OFFERS.slice(0, offers).map((offer) => ({ ...base.lines[0], ...offer, name: "", q: Math.max(quantity, offer.moq), disc: 0, sel: false }))
      : base.lines.map((line, index) => ({ ...line, q: quantities[index] }));
  const issued: IssuedDocument = { t: "PROFORMA", n: base.ref, at: base.docs[0]?.at ?? base.date, amt: 0, cmp: kind === "choices", lines };
  return pdf(agency, { ...base, pays: [], rule: null, lines }, issued);
}

export function DocumentsSection() {
  const t = useT();
  const [kind, setKind] = useState<Kind>("choices");
  const [offers, setOffers] = useState(3);
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(100);
  const [quantities, setQuantities] = useState([60, 200, 120]);

  const slider = (id: string, label: string, value: number, range: { min: number; max: number; step: number }, change: (value: number) => void) => (
    <div key={id}>
      <label htmlFor={id}>
        {label}
        <output className="tabular-nums">{formatNumber(value)}</output>
      </label>
      <input type="range" id={id} {...range} value={value} onChange={(event) => change(Number(event.target.value))} />
    </div>
  );

  return (
    <section className="band gray" id="documents">
      <div className="wrap docs">
        <div>
          <h2>{t("site.documents.title")}</h2>
          <p className="lead">{t("site.documents.lead")}</p>
          <div className="panel list">
            {KINDS.map((item) => [
              <button
                key={item}
                type="button"
                aria-pressed={item === kind}
                onClick={() => {
                  setKind(item);
                  setAdded(false);
                }}
              >
                <b>{t(`site.documents.${item}`)}</b>
                <small>{t(`site.documents.${item}Text`)}</small>
              </button>,
              item === kind && kind === "choices" ? (
                <div key="settings" className="settings">
                  <div role="group" aria-labelledby="offers-label">
                    <p id="offers-label">{t("site.documents.offers")}</p>
                    <div className="count">
                      {[2, 3, 4, 5].map((count) => (
                        <button
                          key={count}
                          type="button"
                          aria-pressed={count === offers}
                          aria-label={t("site.documents.offersCount", { x: count })}
                          onClick={() => {
                            setAdded(count > offers);
                            setOffers(count);
                          }}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>
                  {slider("quantity", t("site.documents.quantity"), quantity, { min: 50, max: 900, step: 50 }, setQuantity)}
                </div>
              ) : null,
              item === kind && kind === "several" ? (
                <div key="settings" className="settings">
                  {PRODUCTS.map((product, index) =>
                    slider(`quantity-${product}`, t(`site.documents.${product}`), quantities[index], { min: 10, max: 400, step: 10 }, (value) => setQuantities(quantities.with(index, value))),
                  )}
                </div>
              ) : null,
            ])}
          </div>
        </div>
        <div className="sheet" data-reveal>
          {/* `key` rejoue l'apparition quand le document ou le nombre d'offres change, pas quand une quantité bouge. */}
          <div key={`${kind}-${offers}`} className={added ? "more" : undefined} dangerouslySetInnerHTML={{ __html: localize(sheet(kind, offers, quantity, quantities)) }} />
        </div>
      </div>
    </section>
  );
}

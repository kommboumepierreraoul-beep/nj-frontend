"use client";

import { useEffect, useState } from "react";
import { FileText, LayoutGrid, Package, Search, ShoppingCart, Truck, Users, Wallet } from "lucide-react";
import { useT } from "@/i18n";
import { motionAllowed } from "../motion";
import { MovingNumber } from "./moving-number";

const MENU = [LayoutGrid, Users, Truck, Package, ShoppingCart, FileText, Wallet];
/** Janvier du compte démo : mêmes montants que `dash(seed(), "month")` dans simulation/model.ts. */
const FIGURES = [
  { key: "sales", value: 1979150 },
  { key: "received", value: 1461150 },
  { key: "due", value: 518000 },
];
const ORDERS = [
  { key: "lamps", client: "Boutique Awa", total: 220000, status: "EXPEDIEE" },
  { key: "bags", client: "Librairie du Port", total: 748000, status: "CONFIRMEE" },
  { key: "cases", client: "Maison Nala", total: 1011150, status: "LIVREE" },
];
const SALES = "0,150 104,150 108,135 178,135 184,66 494,66 500,15 720,15";
const RECEIVED = "0,150 178,150 184,143 230,143 236,109 520,109 526,74 600,74 608,50 720,50";
const STEPS = ["BROUILLON", "PROFORMA_ENVOYEE", "CONFIRMEE", "EXPEDIEE", "LIVREE"];
const LAST_STEP = 3;

/** Écran du haut de page : le tableau de bord et une commande qui avance, une seule fois. */
export function HeroScreen() {
  const t = useT();
  const [step, setStep] = useState(LAST_STEP);

  useEffect(() => {
    if (!motionAllowed()) return;
    const timers = [0, 1, 2, 3].map((next) => setTimeout(() => setStep(next), next === 0 ? 0 : 500 + next * 900));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="screens" aria-hidden>
      <div className="screen">
        <div className="side">
          {MENU.map((Icon, index) => (
            <i key={index} className={index === 0 ? "on" : undefined}>
              <Icon size={17} />
            </i>
          ))}
        </div>
        <div className="body">
          <div className="top">
            <Search size={16} />
            <b>{t("site.screen.agency")}</b>
            <span>{t("site.screen.fictional")}</span>
          </div>
          <div className="title">
            <b>{t("site.screen.dashboard")}</b>
            <span>{t("site.screen.month")}</span>
          </div>
          <div className="figures">
            {FIGURES.map(({ key, value }) => (
              <div key={key}>
                <small>{t(`site.screen.${key}`)}</small>
                <b>
                  <MovingNumber value={value} from={0} /> FCFA
                </b>
              </div>
            ))}
          </div>
          <div className="chart">
            <p>
              <span className="sales">{t("site.screen.sales")}</span>
              <span className="received">{t("site.screen.received")}</span>
            </p>
            <svg viewBox="0 0 720 156" preserveAspectRatio="none">
              <path d="M0 5h720M0 53h720M0 101h720M0 150h720" className="rules" />
              <polyline points={SALES} pathLength={1} className="sales" />
              <polyline points={RECEIVED} pathLength={1} className="received" />
            </svg>
          </div>
          <div className="orders">
            <b>{t("site.screen.recent")}</b>
            {ORDERS.map(({ key, client, total, status }) => (
              <p key={key}>
                <span>{client}</span>
                <span>{t(`site.screen.${key}`)}</span>
                <span className="tabular-nums">
                  <MovingNumber value={total} />
                </span>
                <em data-status={status}>{t(`site.status.${status}`)}</em>
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="phone">
        <small>{t("site.screen.order")}</small>
        <b>{t("site.screen.lamps")}</b>
        <span>Boutique Awa</span>
        <ol>
          {STEPS.map((status, index) => (
            <li key={status} data-state={index < step ? "done" : index === step ? "now" : "next"}>
              {t(`site.status.${status}`)}
            </li>
          ))}
        </ol>
        <dl>
          <dt>{t("site.screen.total")}</dt>
          <dd>
            <MovingNumber value={220000} /> FCFA
          </dd>
          <dt>{t("site.screen.due")}</dt>
          <dd className="due">
            <MovingNumber value={step < 2 ? 220000 : 120000} /> FCFA
          </dd>
        </dl>
      </div>
    </div>
  );
}

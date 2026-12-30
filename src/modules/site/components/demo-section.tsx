"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Monitor, Play, RotateCcw, Smartphone } from "lucide-react";
import { useT } from "@/i18n";
import { motionAllowed, whenVisible } from "../motion";
import { dayMonth, fcfa } from "../simulation/format";
import { localizeText } from "../simulation/localize";
import { seed, sums } from "../simulation/model";
import type { Agency, Status } from "../simulation/types";

type Simulation = ReturnType<typeof import("../simulation/simulation").openSimulation>;

const STATUSES: Status[] = ["BROUILLON", "PROFORMA_ENVOYEE", "CONFIRMEE", "EXPEDIEE", "LIVREE"];

/** Une ligne par commande, les plus avancées d'abord. */
function trackedOrders(agency: Agency) {
  return agency.orders
    .filter((order) => order.status !== "ANNULEE")
    .sort((a, b) => STATUSES.indexOf(b.status) - STATUSES.indexOf(a.status))
    .slice(0, 6)
    .map((order) => {
      const { pending, total } = sums(agency, order);
      return {
        ref: order.ref,
        client: agency.clients.find((client) => client.id === order.client)?.name,
        need: localizeText(order.need || order.lines[0].name),
        total: pending ? null : fcfa(total),
        step: STATUSES.indexOf(order.status),
        since: dayMonth(order.hist.at(-1)?.at ?? order.date),
        dates: STATUSES.map((status) => dayMonth(order.hist.findLast((passage) => passage.s === status)?.at ?? order.date)),
      };
    });
}

/** Compte démo de la page et suivi des commandes : les lignes du suivi viennent du compte démo. */
export function DemoSection() {
  const t = useT();
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const opening = useRef<Promise<Simulation> | null>(null);
  const [state, setState] = useState<"closed" | "open" | "failed">("closed");
  const [phone, setPhone] = useState(false);
  const [full, setFull] = useState(false);
  const [orders, setOrders] = useState(() => trackedOrders(seed()));

  /** Charge le compte démo une seule fois ; un échec permet de réessayer. */
  const open = () => {
    opening.current ??= import("../simulation/simulation").then(
      ({ openSimulation }) => {
        const simulation = openSimulation(screen.current!, (agency) => setOrders(trackedOrders(agency)));
        setState("open");
        return simulation;
      },
      (error) => {
        opening.current = null;
        setState("failed");
        throw error;
      },
    );
    return opening.current;
  };
  // L'échec est déjà affiché dans le cadre.
  const act = (action: (simulation: Simulation) => void) => void open().then(action, () => {});
  const showFrame = () => frame.current?.scrollIntoView({ behavior: motionAllowed() ? "smooth" : "instant", block: "center" });

  useEffect(() => {
    if (!section.current) return;
    return whenVisible(section.current, () => act(() => {}), "600px 0px");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule surveillance, au montage
  }, []);

  useEffect(() => {
    if (!full || !section.current) return;
    const main = section.current.parentElement!;
    const others = [...main.children, ...main.parentElement!.children].filter((node): node is HTMLElement => node instanceof HTMLElement && node !== section.current && node !== main);
    const scroll = window.scrollY;
    const leave = (event: KeyboardEvent) => {
      // Une fenêtre ouverte dans le compte démo garde pour elle la touche Échap.
      if (event.key === "Escape") setFull(false);
    };
    others.forEach((node) => (node.inert = true));
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", leave);
    return () => {
      others.forEach((node) => (node.inert = false));
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", leave);
      window.scrollTo({ top: scroll, behavior: "instant" });
    };
  }, [full]);

  return (
    <>
      <section ref={section} id="demo" className={full ? "stage full" : "stage"} aria-labelledby="demo-title">
        <div className="wrap">
          <div className="head">
            <div>
              <h2 id="demo-title">{t("site.demo.title")}</h2>
              <p className="lead">{t("site.demo.lead")}</p>
            </div>
            <div className="size" role="group" aria-label={t("site.demo.screen")}>
              <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
                <Monitor aria-hidden size={17} />
                {t("site.demo.desktop")}
              </button>
              <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
                <Smartphone aria-hidden size={17} />
                {t("site.demo.phone")}
              </button>
            </div>
            <button type="button" className="btn line small" onClick={() => setFull(!full)}>
              {full ? <Minimize aria-hidden size={17} /> : <Maximize aria-hidden size={17} />}
              {t(full ? "site.demo.leaveFull" : "site.demo.full")}
            </button>
          </div>

          <div ref={frame} className={phone ? "frame tel" : "frame"}>
            <div ref={screen} className="sim" role="region" aria-label={t("site.demo.region")} hidden={state !== "open"} />
            {state === "open" ? null : (
              <div className="opening" role="status">
                <noscript>
                  <style>{".opening>p{display:none}"}</style>
                  {t("site.demo.unavailable")}
                </noscript>
                <p>{t(state === "failed" ? "site.demo.failed" : "site.demo.loading")}</p>
                {state === "failed" ? (
                  <button type="button" className="btn line" onClick={() => act(() => {})}>
                    {t("site.demo.retry")}
                  </button>
                ) : null}
              </div>
            )}
          </div>

          <div className="below">
            <p>{t("site.demo.note")}</p>
            <div className="actions">
              <button
                type="button"
                className="btn yellow small"
                onClick={() => {
                  act((simulation) => simulation.run("tour"));
                  showFrame();
                }}
              >
                <Play aria-hidden size={17} />
                {t("site.demo.tour")}
              </button>
              <button type="button" className="btn line small" onClick={() => act((simulation) => simulation.reset())}>
                <RotateCcw aria-hidden size={17} />
                {t("site.demo.reset")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="suivi">
        <div className="wrap">
          <div className="intro" data-reveal>
            <h2>{t("site.tracking.title")}</h2>
            <p className="lead">{t("site.tracking.lead")}</p>
          </div>
          <div className="panel track" data-reveal>
            <div className="head" aria-hidden>
              <span>{t("site.tracking.order")}</span>
              {STATUSES.map((status) => (
                <span key={status}>{t(`site.status.${status}`)}</span>
              ))}
            </div>
            {orders.map((order) => (
              <button
                key={order.ref}
                type="button"
                className="row"
                onClick={() => {
                  act((simulation) => simulation.run(`order:${order.ref}`));
                  showFrame();
                }}
              >
                <span>
                  <b>{order.client}</b>
                  <small>
                    {order.need}, {order.total ?? t("site.tracking.pending")}
                  </small>
                  <small className="mobile">
                    <b>{t(`site.status.${STATUSES[order.step]}`)}</b> {t("site.tracking.since", { x: order.since })}
                  </small>
                </span>
                {STATUSES.map((status, index) => (
                  <span key={status} className={index < order.step ? "done" : index === order.step ? "now" : "next"} style={{ "--i": index } as React.CSSProperties}>
                    {index <= order.step ? order.dates[index] : "–"}
                    <i />
                  </span>
                ))}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

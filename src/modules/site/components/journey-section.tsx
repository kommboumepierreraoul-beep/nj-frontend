"use client";

import { ClipboardList, Coins, FileText, PackageCheck, Scale, Ship } from "lucide-react";
import { useT } from "@/i18n";

const STEPS = [
  { key: "need", icon: ClipboardList },
  { key: "offers", icon: Scale },
  { key: "proforma", icon: FileText },
  { key: "deposit", icon: Coins },
  { key: "shipping", icon: Ship },
  { key: "delivery", icon: PackageCheck },
];

export function JourneySection() {
  const t = useT();
  return (
    <section className="band" id="parcours">
      <div className="wrap">
        <div className="intro" data-reveal>
          <h2>{t("site.journey.title")}</h2>
          <p className="lead">{t("site.journey.lead")}</p>
        </div>
        <ol className="journey" data-reveal>
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li key={key} style={{ "--i": index } as React.CSSProperties}>
              <span className="round">
                <Icon aria-hidden size={23} strokeWidth={1.6} />
              </span>
              <h3>{t(`site.journey.${key}`)}</h3>
              <p>
                <b>{t("site.journey.you")}</b>
                {t(`site.journey.${key}You`)}
              </p>
              <p>
                <b>{t("site.journey.system")}</b>
                {t(`site.journey.${key}System`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

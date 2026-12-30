"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { CONTACT } from "@/config/demo";
import { useLocale, useT } from "@/i18n";
import { PRIVACY, type PrivacyBlock } from "../privacy-content";
import { SiteFooter } from "./site-footer";
import { PageHeader } from "./site-header";

/** Rend cliquable l'adresse de contact citée dans un paragraphe. */
function Paragraph({ text }: { text: string }) {
  const [before, after] = text.split(CONTACT);
  if (after === undefined) return <p>{text}</p>;
  return (
    <p>
      {before}
      <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
      {after}
    </p>
  );
}

/** Les couples « intitulé, détail » se lisent en deux colonnes, les listes simples en puces. */
function Block({ block }: { block: PrivacyBlock }) {
  if (typeof block === "string") return <Paragraph text={block} />;
  if (Array.isArray(block[0])) {
    return (
      <dl>
        {(block as [string, string][]).map(([term, detail]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <ul>
      {(block as string[]).map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Sommaire : déplié sur ordinateur, repliable sous l'en-tête ailleurs. Il suit la lecture. */
function Contents({ titles }: { titles: string[] }) {
  const t = useT();
  const nav = useRef<HTMLElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  // Titre cliqué : il reste marqué jusqu'au prochain défilement à la main, même si la page s'arrête avant lui.
  const picked = useRef<number | null>(null);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1000px)");
    const fold = () => {
      if (details.current) details.current.open = !narrow.matches;
    };
    const release = () => {
      picked.current = null;
    };
    let frame = 0;
    const read = () => {
      frame = 0;
      const sections = titles.map((_, index) => document.getElementById(`section-${index + 1}`)!);
      const height = window.innerHeight;
      const start = Math.min(height * 0.33, 260);
      // En bas de page, la ligne de lecture descend pour que les dernières sections soient atteintes.
      const left = document.documentElement.scrollHeight - height - window.scrollY;
      const line = start + (height - start) * Math.max(0, 1 - left / (height * 0.6));
      setCurrent(picked.current ?? sections.findLastIndex((section) => section.getBoundingClientRect().top <= line));
      const text = sections[0].parentElement!.getBoundingClientRect();
      nav.current?.style.setProperty("--progress", String(Math.min(1, Math.max(0, (line - text.top) / (text.height - height * 0.5)))));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    const close = (event: KeyboardEvent) => {
      release();
      if (event.key !== "Escape" || !narrow.matches || !details.current?.open) return;
      details.current.open = false;
      details.current.querySelector("summary")?.focus();
    };
    fold();
    ask();
    narrow.addEventListener("change", fold);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", close);
    return () => {
      cancelAnimationFrame(frame);
      narrow.removeEventListener("change", fold);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", close);
    };
  }, [titles]);

  // Le titre en cours reste visible quand le sommaire est plus haut que l'écran.
  useEffect(() => {
    const box = nav.current;
    const link = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !link || box.scrollHeight <= box.clientHeight) return;
    if (link.offsetTop < box.scrollTop || link.offsetTop + 60 > box.scrollTop + box.clientHeight) box.scrollTop = link.offsetTop - 80;
  }, [current]);

  return (
    <nav ref={nav} className="toc" aria-label={t("site.toc")}>
      <h2>{t("site.toc")}</h2>
      <details ref={details}>
        <summary>
          <span>{titles[current] ?? t("site.toc")}</span>
          <ChevronDown aria-hidden size={22} />
        </summary>
        <ol>
          {titles.map((title, index) => (
            <li key={title}>
              <a
                href={`#section-${index + 1}`}
                className={index < current ? "past" : undefined}
                aria-current={index === current ? "true" : undefined}
                onClick={() => {
                  picked.current = index;
                  setCurrent(index);
                  if (window.matchMedia("(max-width: 1000px)").matches && details.current) details.current.open = false;
                }}
              >
                {title}
              </a>
            </li>
          ))}
        </ol>
      </details>
      <div className="progress" aria-hidden />
    </nav>
  );
}

export function PrivacyScreen() {
  const t = useT();
  const { locale } = useLocale();
  const { lead, updated, sections } = PRIVACY[locale];
  const titles = sections.map(({ title }) => title);

  return (
    <>
      <a href="#section-1" className="skip">
        {t("site.skip")}
      </a>
      <PageHeader />
      <main>
        <div className="policy-head">
          <div className="wrap">
            <h1>{t("site.privacy")}</h1>
            <p className="lead">{lead}</p>
            <p className="lead">{updated}</p>
          </div>
        </div>
        <div className="wrap policy">
          <Contents titles={titles} />
          <div>
            {sections.map(({ title, blocks }, index) => (
              <section key={title} id={`section-${index + 1}`}>
                <h2>{title}</h2>
                {blocks.map((block, blockIndex) => (
                  <Block key={blockIndex} block={block} />
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

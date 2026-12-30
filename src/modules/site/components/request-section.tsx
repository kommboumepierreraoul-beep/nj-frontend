"use client";

import { useEffect, useRef, useState } from "react";
import { demoRequestUrl } from "@/config/demo";
import { useT } from "@/i18n";

const TOPICS = ["orders", "proformas", "catalogue", "payments", "invoices", "team"];

/** Demande de démo : le visiteur compose le message, sa messagerie l'envoie. */
export function RequestSection() {
  const t = useT();
  const message = useRef<HTMLParagraphElement>(null);
  const [topics, setTopics] = useState(["orders", "proformas"]);
  const [copied, setCopied] = useState<"copy" | "copied" | "selected">("copy");

  const chosen = TOPICS.filter((topic) => topics.includes(topic)).map((topic) => t(`site.request.${topic}`).toLowerCase());
  const text = [t("site.request.hello"), ...(chosen.length ? [t("site.request.list", { x: chosen.join(", ") })] : [])].join("\n");

  useEffect(() => {
    if (copied === "copy") return;
    const timer = setTimeout(() => setCopied("copy"), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("copied");
    } catch {
      // Copie refusée par le navigateur : le texte est sélectionné, prêt à être copié à la main.
      if (message.current) getSelection()?.selectAllChildren(message.current);
      setCopied("selected");
    }
  };

  return (
    <section className="request" id="fin">
      <div className="wrap">
        <div>
          <h2>{t("site.request.title")}</h2>
          <p className="lead">{t("site.request.lead")}</p>
        </div>
        <form onSubmit={(event) => event.preventDefault()}>
          <fieldset>
            <legend>{t("site.request.what")}</legend>
            <div className="choices">
              {TOPICS.map((topic) => (
                <label key={topic}>
                  <input type="checkbox" checked={topics.includes(topic)} onChange={(event) => setTopics(event.target.checked ? [...topics, topic] : topics.filter((item) => item !== topic))} />
                  {t(`site.request.${topic}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <p ref={message} className="message">
            {text}
          </p>
          <div className="actions">
            <a className="btn yellow" href={`${demoRequestUrl()}&body=${encodeURIComponent(text)}`}>
              {t("site.askDemo")}
            </a>
            <button type="button" className="btn line" onClick={copy}>
              <span aria-live="polite">{t(`site.request.${copied}`)}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

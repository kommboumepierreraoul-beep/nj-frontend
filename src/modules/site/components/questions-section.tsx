"use client";

import { Plus } from "lucide-react";
import { useT } from "@/i18n";

const QUESTIONS = ["access", "online", "privacy", "separate", "device", "language"];

export function QuestionsSection() {
  const t = useT();
  return (
    <section className="band" id="questions">
      <div className="wrap faq">
        <h2>{t("site.questions.title")}</h2>
        <div>
          {QUESTIONS.map((key) => (
            <details key={key} name="questions">
              <summary>
                {t(`site.questions.${key}.q`)}
                <Plus aria-hidden size={28} />
              </summary>
              <p>{t(`site.questions.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

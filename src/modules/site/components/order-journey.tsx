"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";
import { useT } from "@/i18n";

const STEPS = ["need", "offers", "proforma", "choice", "payment", "delivery"];

/** Une commande de bout en bout : la fiche se remplit à mesure qu'on défile. */
export function OrderJourney() {
  const t = useT();
  const track = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      if (!track.current || !line.current) return;
      const box = track.current.getBoundingClientRect();
      const progress = Math.min(Math.max((window.innerHeight * 0.6 - box.top) / box.height, 0), 1);
      line.current.style.clipPath = `inset(0 -20px ${(1 - progress) * 100}% -20px)`;
      setActive(Math.min(Math.floor(progress * STEPS.length), STEPS.length - 1));
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const path = "M50 0 C 110 90, -10 160, 50 250 S 110 410, 50 500 S -10 660, 50 750 S 100 910, 50 1000";

  return (
    <section id="parcours" className="site-section px-5 pb-16 pt-24 sm:px-10 lg:px-16 lg:pb-24 lg:pt-24">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="site-wide max-w-[18ch] text-[clamp(1.9rem,4.6vw,3.6rem)]">{t("site.journey.title")}</h2>
        <p className="mt-6 max-w-[56ch] text-[17px] leading-relaxed text-[var(--soft)]">{t("site.journey.lead")}</p>

        <div className="mt-2 grid gap-x-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_90px_minmax(0,1fr)]">
          <div className="z-10 -mx-5 self-start bg-[color-mix(in_srgb,var(--tint)_72%,transparent)] backdrop-blur-xl lg:backdrop-blur-none px-5 pb-8 pt-20 max-lg:[@media(min-height:700px)]:sticky max-lg:[@media(min-height:700px)]:top-0 sm:-mx-10 sm:px-10 lg:sticky lg:top-[18vh] lg:order-3 lg:m-0 lg:bg-transparent lg:p-0">
            <div className="site-card p-5 sm:p-8">
              <p className="flex items-baseline justify-between gap-4">
                <span className="site-wide text-[clamp(1rem,2.2vw,1.6rem)]">{t("site.journey.card")}</span>
                <span className="whitespace-nowrap text-[14px] text-[var(--soft)]">{t("site.journey.example")}</span>
              </p>
              <ul className="mt-3 lg:mt-6">
                {STEPS.map((step, index) => (
                  <li key={step} className="site-fold" data-open={index <= active}>
                    <div>
                      <span className="flex items-center gap-3 py-1.5 text-[15px] sm:text-[17px] lg:py-2.5">
                        <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-500", index === active ? "bg-[var(--y)] text-[#000]" : "bg-[var(--ink)] text-[var(--tint)]")}>
                          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                        </span>
                        <span className={cn(index === active && "font-semibold")}>{t(`site.journey.${step}.card`, { a: formatNumber(100000), b: formatNumber(220000) })}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div aria-hidden className="relative order-2 hidden lg:block">
            {["text-black/15", "text-[var(--y)]"].map((color, index) => (
              <div key={color} ref={index ? line : undefined} className={cn("absolute inset-0", color)}>
                <svg viewBox="0 0 100 1000" preserveAspectRatio="none" className="h-full w-full overflow-visible" fill="none">
                  <path d={path} stroke="currentColor" strokeWidth={index ? 5 : 2} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                </svg>
              </div>
            ))}
          </div>

          <ol ref={track} className="order-1 mt-2 lg:mt-0">
            {STEPS.map((step, index) => (
              <li key={step} className={cn("flex min-h-[34svh] flex-col justify-center transition-opacity duration-700 lg:min-h-[56vh]", index === active ? "opacity-100" : "opacity-55")}>
                <h3 className="site-wide text-[clamp(1.5rem,3.2vw,2.5rem)]">
                  {index + 1}. {t(`site.journey.${step}.title`)}
                </h3>
                <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed">{t(`site.journey.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

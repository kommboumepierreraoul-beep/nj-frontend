import { Building2, Scale, Truck, Users, type LucideIcon } from "lucide-react";
import { translate } from "@/i18n/translate";
import { BrandLogoLink } from "@/components/brand-logo";

/** Présentation du logiciel, à gauche de la connexion. Uniquement des fonctions qui existent. */
const FEATURES: { icon: LucideIcon; key: string }[] = [
  { icon: Building2, key: "login.featSpace" },
  { icon: Scale, key: "login.featOffers" },
  { icon: Truck, key: "login.featOrders" },
  { icon: Users, key: "login.featTeam" },
];

/** Chiffres du logiciel lui-même : statuts de commande, types de document et moyens de paiement gérés. */
const STATS = [
  { value: "5", label: "login.statSteps" },
  { value: "4", label: "login.statDocuments" },
  { value: "5", label: "login.statPayments" },
];

export function LoginBrandPanel() {
  return (
    <section className="hidden flex-col px-16 pb-14 pt-12 lg:flex">
      <div className="relative z-10 flex flex-1 flex-col gap-9">
        <BrandLogoLink className="h-[58px]" />

        <div
          className="flex max-w-[520px] flex-col gap-[18px]"
        >
          <h1 className="m-0 text-[46px] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground text-pretty">
            {translate("login.brandTitle")
              .split(" ")
              .map((word, index) => (
                <span key={index}>
                  <span className="inline-block" style={{ animation: `njWord 620ms cubic-bezier(.2,.7,.2,1) ${120 + index * 75}ms both` }}>
                    {word}
                  </span>{" "}
                </span>
              ))}
          </h1>
          <p className="m-0 text-[17px] font-semibold leading-[1.5] tracking-[-0.01em] text-muted-foreground" style={{ animation: "njRise 700ms cubic-bezier(.2,.7,.2,1) 520ms both" }}>
            {translate("login.brandLead")}
          </p>
        </div>

        <div className="flex max-w-[560px] flex-col">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.key}
              className="flex gap-[22px] transition-transform duration-200 hover:translate-x-1.5"
              style={{ animation: `njRise 700ms cubic-bezier(.2,.7,.2,1) ${260 + index * 110}ms both` }}
            >
              <div className="flex w-[14px] shrink-0 flex-col items-center">
                <div
                  className="mt-[5px] h-[14px] w-[14px] shrink-0 rounded-full border-[2.5px] border-accent"
                  style={{
                    background: index ? "var(--color-surface)" : "var(--color-accent)",
                    animation: index === 0 ? "njPulse 2.8s ease-out infinite" : undefined,
                  }}
                />
                <div className="w-[2px] flex-1 bg-accent" style={{ opacity: index === FEATURES.length - 1 ? 0 : 1 }} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 pb-6">
                <div className="flex items-center gap-2.5">
                  <feature.icon className="h-[21px] w-[21px] text-foreground" aria-hidden />
                  <div className="text-[19px] font-bold leading-[1.3] tracking-[-0.02em] text-foreground">
                    {translate(feature.key)}
                  </div>
                </div>
                <div className="text-[14px] leading-[1.5] text-muted-foreground text-pretty">{translate(`${feature.key}Text`)}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex-1" />

        <div
          className="grid max-w-[600px] grid-cols-3 gap-7 self-start rounded-[14px] border border-white/70 bg-white/55 px-6 py-[18px] shadow-[0_8px_32px_rgba(17,17,17,0.06)] dark:border-white/10 dark:bg-white/5 backdrop-blur-[14px]"
          style={{
            animation: "njRise 700ms cubic-bezier(.2,.7,.2,1) 420ms both",
          }}
        >
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div className="text-[14px] font-bold leading-snug text-foreground">
                <span className="mr-1.5 text-[22px] font-extrabold tracking-[-0.02em]">{stat.value}</span>
                {translate(stat.label)}
              </div>
              <div className="mt-1 text-[12.5px] leading-snug text-muted-foreground">{translate(`${stat.label}Text`)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

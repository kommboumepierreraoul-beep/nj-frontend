"use client";

import { useId, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

export interface TrendSeries<K extends string> {
  key: K;
  label: string;
  /** Variable de couleur, ex. `var(--color-chart-1)`. */
  color: string;
}

// Minuit local : une date nue serait lue en UTC et pourrait reculer d'un jour.
const day = (date: string) => new Date(`${date}T00:00:00`);
const shortDay = (date: string) => formatDate(day(date), { day: "numeric", month: "short" });

/** Courbes par jour : légende cliquable, infobulle au survol ou aux flèches du clavier, tableau des valeurs. */
export function TrendChart<K extends string>({
  title,
  hint,
  data,
  series,
  formatValue,
}: {
  title: string;
  hint?: string;
  data: ({ date: string } & Record<K, number>)[];
  series: TrendSeries<K>[];
  formatValue: (value: number) => string;
}) {
  const gradientId = useId();
  const [hidden, setHidden] = useState<K[]>([]);
  const visible = series.filter((item) => !hidden.includes(item.key));
  const reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function toggle(key: K) {
    if (hidden.includes(key)) setHidden(hidden.filter((item) => item !== key));
    // La dernière courbe visible reste : un graphique vide ne dit rien.
    else if (visible.length > 1) setHidden([...hidden, key]);
  }

  return (
    <figure className="rounded-[14px] border border-border bg-surface p-5">
      <figcaption className="mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <div className="text-[14px] font-bold text-foreground">{title}</div>
          {hint ? <div className="mt-0.5 text-xs text-text-tertiary">{hint}</div> : null}
        </div>
        {series.length > 1 ? (
          <div className="flex flex-wrap gap-1.5">
            {series.map((item) => {
              const on = !hidden.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(item.key)}
                  className={cn(
                    "flex h-8 items-center gap-2 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    on ? "text-foreground" : "text-text-quaternary line-through",
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: on ? item.color : "var(--color-border-2)" }} />
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </figcaption>

      <div className="h-[260px] w-full text-[11px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <defs>
              {visible.map((item) => (
                <linearGradient key={item.key} id={`${gradientId}-${item.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={item.color} stopOpacity={visible.length === 1 ? 0.22 : 0.1} />
                  <stop offset="100%" stopColor={item.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis dataKey="date" tickFormatter={shortDay} tick={{ fill: "var(--color-text-tertiary)" }} tickLine={false} axisLine={false} minTickGap={28} tickMargin={10} />
            <YAxis tickFormatter={formatCompact} tick={{ fill: "var(--color-text-tertiary)" }} tickLine={false} axisLine={false} width={52} allowDecimals={false} />
            <Tooltip
              cursor={{ stroke: "var(--color-text-quaternary)", strokeDasharray: "3 3" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="rounded-[10px] border border-border bg-surface px-3 py-2.5 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                    <div className="mb-1.5 font-semibold text-foreground">{formatDate(day(String(label)))}</div>
                    {payload.map((entry) => (
                      <div key={String(entry.dataKey)} className="flex items-center gap-2 py-0.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-muted-foreground">{entry.name}</span>
                        <span className="ml-auto pl-4 font-semibold tabular-nums text-foreground">{formatValue(Number(entry.value))}</span>
                      </div>
                    ))}
                  </div>
                ) : null
              }
            />
            {visible.map((item) => (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={2}
                fill={`url(#${gradientId}-${item.key})`}
                // Un seul jour ne trace pas de ligne : on montre le point.
                dot={data.length === 1 ? { r: 4, fill: item.color } : false}
                activeDot={{ r: 5, stroke: "var(--color-surface)", strokeWidth: 2 }}
                isAnimationActive={!reducedMotion}
                animationDuration={500}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-3 text-xs">
        <summary className="w-fit cursor-pointer font-medium text-link">{translate("chart.table")}</summary>
        <div className="mt-2 max-h-56 overflow-auto rounded-[10px] border border-border">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-surface-subtle text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">{translate("col.date")}</th>
                {series.map((item) => (
                  <th key={item.key} scope="col" className="px-3 py-2 text-right font-semibold">{item.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.date} className="border-t border-border">
                  <td className="px-3 py-1.5">{formatDate(day(row.date))}</td>
                  {series.map((item) => (
                    <td key={item.key} className="px-3 py-1.5 text-right">{formatValue(row[item.key])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

import { cn } from "@/lib/utils";

/**
 * Courbes de Bézier : elles se tracent à l'arrivée, ondulent, et des traits de
 * lumière les parcourent. Un faisceau monte entre la présentation et le
 * formulaire puis passe au-dessus, l'autre passe dessous.
 */
const RISING = Array.from({ length: 9 }, (_, i) => `M-60 ${730 + i * 17} C ${500 + i * 9} ${930 - i * 8}, ${680 + i * 8} ${650 + i * 6}, ${735 + i * 9} ${430 + i * 4} S ${850 + i * 7} ${40 + i * 7}, 1660 ${-20 + i * 14}`);
const PASSING = Array.from({ length: 6 }, (_, i) => `M-60 ${830 + i * 15} C 420 ${985 + i * 6}, 1000 ${730 + i * 16}, 1660 ${800 + i * 17}`);

const CURVES = [...RISING, ...PASSING].map((d, i) => ({
  d,
  delay: `${i * 70}ms`,
  duration: `${8 + ((i * 5) % 7) * 0.8}s`,
  start: `${-((i * 1.7) % 8)}s`,
}));

/** En sombre, courbes atténuées : elles passent sous des textes clairs. `centered` : décale la montée vers la gauche quand le formulaire est au milieu. */
export function BezierFlow({ centered }: { centered: boolean }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-y-0 h-full max-w-none opacity-45 lg:opacity-100 dark:opacity-25 dark:lg:opacity-25", centered ? "right-0 w-[155%]" : "left-0 w-full")}
      fill="none"
      strokeLinecap="round"
    >
      {CURVES.map(({ d, delay, duration, start }) => (
        <g key={d} className="nj-bezier-wave" style={{ animationDelay: start }}>
          <path d={d} pathLength={1} strokeWidth="1.2" className="nj-bezier-line stroke-accent opacity-25" style={{ animationDelay: delay }} />
          <path d={d} pathLength={1} strokeWidth="2.2" className="nj-bezier-light stroke-accent" style={{ animationDuration: duration, animationDelay: start }} />
        </g>
      ))}
    </svg>
  );
}

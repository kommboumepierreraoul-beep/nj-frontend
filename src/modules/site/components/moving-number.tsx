"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";

/** Nombre qui glisse de l'ancienne valeur à la nouvelle. */
export function MovingNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const [initial] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = shown.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = still ? 1 : Math.min(Math.max(now - start, 0) / 550, 1);
      shown.current = Math.round(from + (value - from) * (1 - Math.pow(1 - progress, 3)));
      node.textContent = formatNumber(shown.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  // React ne rend que la valeur de départ ; l'effet tient ensuite le texte à jour.
  return (
    <span className="tabular-nums">
      <span ref={ref} aria-hidden suppressHydrationWarning>
        {formatNumber(initial)}
      </span>
      <span className="sr-only">{formatNumber(value)}</span>
    </span>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { motionAllowed, whenVisible } from "../motion";

/** Nombre qui glisse de l'ancienne valeur à la nouvelle. Avec `from`, il part de là quand il arrive à l'écran. */
export function MovingNumber({ value, from }: { value: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const pending = useRef(from);
  const [initial] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    const run = () => {
      const begin = pending.current ?? shown.current;
      const moving = motionAllowed() && begin !== value;
      pending.current = undefined;
      const start = performance.now();
      const step = (now: number) => {
        const progress = moving ? Math.min(Math.max(now - start, 0) / 400, 1) : 1;
        shown.current = Math.round(begin + (value - begin) * (1 - Math.pow(1 - progress, 3)));
        node.textContent = formatNumber(shown.current);
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    };
    const stop = pending.current === undefined ? void run() : whenVisible(node, run);
    return () => {
      stop?.();
      cancelAnimationFrame(frame);
    };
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

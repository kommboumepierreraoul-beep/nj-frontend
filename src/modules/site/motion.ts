import { useEffect, type RefObject } from "react";

export const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Au-dessus de l'écran compte comme vu : un saut dans la page ne laisse aucune section masquée. */
const SEEN = "100000px 0px -12% 0px";

/** Appelle `run` une seule fois, quand l'élément arrive à l'écran (ou s'en approche de `margin`). */
export function whenVisible(node: Element, run: () => void, margin = SEEN): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      run();
    },
    { rootMargin: margin },
  );
  observer.observe(node);
  return () => observer.disconnect();
}

/**
 * Fait apparaître au défilement les éléments `data-reveal`. Seuls ceux qui sont sous l'écran sont
 * masqués, et par ce script : sans JavaScript, tout reste lisible.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || !motionAllowed()) return;
    const stops = [...root.current.querySelectorAll<HTMLElement>("[data-reveal]")]
      .filter((node) => node.getBoundingClientRect().top > window.innerHeight)
      .map((node) => {
        node.dataset.wait = "";
        const stop = whenVisible(node, () => delete node.dataset.wait);
        return () => {
          stop();
          delete node.dataset.wait;
        };
      });
    return () => stops.forEach((stop) => stop());
  }, [root]);
}

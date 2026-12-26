import { BezierFlow } from "./bezier-flow";

/** Fond animé des pages de connexion, d'un seul tenant. À placer dans un parent `relative isolate`. */
export function AuthBackdrop({ centered = false }: { centered?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(160deg,#FBFAF7_0%,#F8F7F3_60%,#FAF9F6_100%)] dark:bg-surface dark:bg-none">
      <div className="pointer-events-none absolute inset-[-12%] z-0 opacity-[0.62] blur-[76px] dark:opacity-30">
        <div
          className="absolute rounded-full"
          style={{
            top: "4%",
            left: "-4%",
            width: "46%",
            height: "52%",
            background: "radial-gradient(circle at 40% 40%, rgba(229,168,23,0.55), rgba(229,168,23,0) 70%)",
            animation: "njDrift1 17s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: "32%",
            left: "34%",
            width: "52%",
            height: "56%",
            background: "radial-gradient(circle at 50% 50%, rgba(122,110,255,0.30), rgba(122,110,255,0) 70%)",
            animation: "njDrift2 21s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: "54%",
            left: "2%",
            width: "44%",
            height: "46%",
            background: "radial-gradient(circle at 50% 50%, rgba(64,208,196,0.26), rgba(64,208,196,0) 70%)",
            animation: "njDrift3 25s ease-in-out infinite",
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden dark:hidden">
        <div
          className="absolute left-[12%] top-0 h-[42%] w-[130%]"
          style={{
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 45%, rgba(255,255,255,0) 100%)",
            filter: "blur(26px)",
            animation: "njSweep 11s linear infinite",
          }}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-0 z-0 dark:invert"
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,17,0.07) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(120% 90% at 20% 15%, #000 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(120% 90% at 20% 15%, #000 20%, transparent 75%)",
        }}
      />

      <BezierFlow centered={centered} />
    </div>
  );
}

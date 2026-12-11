"use client";

import * as React from "react";
import { Snowflake, Sparkles } from "lucide-react";

const HOLD_MS = 3000;
const FADE_MS = 700;

/**
 * A short opening curtain. It automatically lifts after three seconds so the
 * site opens on its own, while a tap anywhere skips the wait. The fade is also
 * driven by CSS, so a busy main thread (the globe compiling shaders) can never
 * leave the page stuck behind the overlay.
 */
export function WinterLoader() {
  const [phase, setPhase] = React.useState<"hold" | "out" | "done">("hold");

  React.useEffect(() => {
    const reduce =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false;
    const hold = reduce ? 500 : HOLD_MS;
    const fade = reduce ? 300 : FADE_MS;
    const toOut = window.setTimeout(() => setPhase("out"), hold);
    const toDone = window.setTimeout(() => setPhase("done"), hold + fade);
    return () => {
      window.clearTimeout(toOut);
      window.clearTimeout(toDone);
    };
  }, []);

  const dismiss = React.useCallback(() => {
    setPhase((current) => (current === "hold" ? "out" : current));
    window.setTimeout(() => setPhase("done"), FADE_MS);
  }, []);

  if (phase === "done") return null;

  return (
    <button
      type="button"
      aria-label="Skip the intro"
      onClick={dismiss}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setPhase("done");
      }}
      style={phase === "out" ? { animation: "none" } : undefined}
      className={`loader-curtain fixed inset-0 z-[80] grid w-full cursor-pointer place-items-center overflow-hidden border-0 bg-[#040b13] p-0 text-left transition-opacity duration-700 ${
        phase === "out" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* ambient christmas glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/10 blur-[90px] sm:size-[32rem]" />
        <div className="absolute left-[18%] top-[24%] size-40 rounded-full bg-emerald-500/15 blur-[70px]" />
        <div className="absolute right-[16%] bottom-[22%] size-40 rounded-full bg-amber-400/10 blur-[70px]" />
      </div>

      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <div className="loader-orb relative grid size-24 place-items-center rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-sm sm:size-28">
          <span className="absolute inset-0 rounded-full border border-emerald-300/20" />
          <span className="absolute inset-2 animate-[spin_7s_linear_infinite] rounded-full border border-dashed border-red-300/25" />
          <Snowflake className="loader-flake size-10 text-emerald-100 sm:size-12" strokeWidth={1.6} />
          {[0, 1, 2, 3].map((i) => (
            <Sparkles
              key={i}
              className="loader-spark absolute size-2.5 text-amber-200/80"
              style={{ "--spark-angle": `${i * 90}deg` } as React.CSSProperties}
            />
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.42em] text-emerald-100/60">
            Winter Globe
          </p>
          <p className="font-serif text-2xl font-semibold tracking-tight text-emerald-50 sm:text-3xl">
            Lighting the tree
            <span className="loader-dots" aria-hidden="true" />
          </p>
        </div>

        <div className="h-[3px] w-52 overflow-hidden rounded-full bg-white/10 sm:w-64">
          <span className="loader-bar block h-full w-full origin-left rounded-full bg-gradient-to-r from-red-400 via-amber-300 to-emerald-300" />
        </div>

        <span className="text-[0.62rem] font-medium uppercase tracking-[0.28em] text-emerald-100/35">
          Opening the winter wonderland
        </span>
      </div>
    </button>
  );
}

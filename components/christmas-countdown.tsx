"use client";

import * as React from "react";
import { Clock, Sparkles } from "lucide-react";

/* Christmas Day, Philippine Standard Time (UTC+8, no daylight saving). */
const PH_OFFSET_MS = 8 * 60 * 60 * 1000;
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function targetChristmas(now: number): number {
  // Midnight of Dec 25 in PH == 16:00 UTC on Dec 24.
  const phYear = new Date(now + PH_OFFSET_MS).getUTCFullYear();
  let target = Date.UTC(phYear, 11, 24, 16, 0, 0, 0);
  if (target <= now) target = Date.UTC(phYear + 1, 11, 24, 16, 0, 0, 0);
  return target;
}

function split(ms: number): Parts {
  const clamped = Math.max(0, ms);
  const days = Math.floor(clamped / DAY);
  const hours = Math.floor((clamped % DAY) / HOUR);
  const minutes = Math.floor((clamped % HOUR) / MINUTE);
  const seconds = Math.floor((clamped % MINUTE) / SECOND);
  return { days, hours, minutes, seconds };
}

const UNITS = [
  { key: "days", label: "Days", long: "days" },
  { key: "hours", label: "Hours", long: "hours" },
  { key: "minutes", label: "Minutes", long: "minutes" },
  { key: "seconds", label: "Seconds", long: "seconds" },
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

export function ChristmasCountdown({ active = false }: { active?: boolean }) {
  const [left, setLeft] = React.useState<Parts | null>(null);
  const [burst, setBurst] = React.useState<{ key: string; id: number } | null>(null);
  const burstId = React.useRef(0);
  const burstTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const tick = () => setLeft(split(targetChristmas(Date.now()) - Date.now()));
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, []);

  React.useEffect(
    () => () => {
      if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    },
    []
  );

  const pop = (key: string) => {
    burstId.current += 1;
    setBurst({ key, id: burstId.current });
    if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => setBurst(null), 750);
  };

  const parts = left ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const ready = left !== null;

  const summary = ready
    ? `${parts.days} ${parts.days === 1 ? "day" : "days"}, ${parts.hours} hours, ${parts.minutes} minutes and ${parts.seconds} seconds until Christmas Day, Philippine Time.`
    : "Counting down to Christmas Day, Philippine Time.";

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={summary}
      className={`group/countdown relative w-full max-w-md rounded-2xl border p-3.5 backdrop-blur-md transition-colors duration-500 sm:p-4 ${
        active
          ? "border-red-500/30 bg-red-500/10 dark:border-red-400/30 dark:bg-red-500/10"
          : "border-emerald-900/10 bg-white/55 dark:border-white/10 dark:bg-white/[0.04]"
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-emerald-950/55 dark:text-emerald-50/55">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5 text-red-600 dark:text-red-300" />
          Christmas Day
        </span>
        <span className="inline-flex items-center gap-1.5 text-emerald-800/70 dark:text-emerald-200/70">
          Philippine Time
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {UNITS.map((unit) => {
          const value = parts[unit.key];
          const text = unit.key === "days" ? String(value) : pad(value);
          return (
            <button
              key={unit.key}
              type="button"
              onClick={() => pop(unit.key)}
              aria-label={`${value} ${unit.long} until Christmas`}
              className="countdown-tile group/tile relative flex min-w-0 flex-col items-center justify-center overflow-visible rounded-xl px-1 py-2 text-center outline-none transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-900/[0.04] focus-visible:ring-2 focus-visible:ring-red-500/50 dark:hover:bg-white/[0.06]"
            >
              {burst?.key === unit.key && (
                <span key={burst.id} aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <Sparkles
                      key={i}
                      className="countdown-spark absolute size-2.5 text-amber-400 dark:text-amber-300"
                      style={
                        {
                          "--spark-angle": `${i * 60}deg`,
                          animationDelay: `${i * 18}ms`,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </span>
              )}

              <span
                key={text}
                className={`countdown-tick block font-mono text-[1.55rem] font-semibold leading-none tracking-tight tabular-nums transition-colors duration-300 sm:text-[1.8rem] ${
                  unit.key === "seconds"
                    ? "text-red-600 dark:text-red-300"
                    : "text-emerald-800 dark:text-emerald-100"
                } ${ready ? "" : "opacity-40"}`}
              >
                {ready ? text : "--"}
              </span>
              <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-emerald-950/45 transition-colors group-hover/tile:text-emerald-900/70 dark:text-emerald-50/40 dark:group-hover/tile:text-emerald-100/70">
                {unit.label}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 truncate text-center text-[0.68rem] font-medium text-emerald-950/50 dark:text-emerald-50/45">
        {ready ? (
          <>
            {parts.days === 0 ? "It is almost here" : `${parts.days} ${parts.days === 1 ? "day" : "days"} to go`}
            {" · tap a number for a little sparkle"}
          </>
        ) : (
          "Counting down…"
        )}
      </p>
    </div>
  );
}

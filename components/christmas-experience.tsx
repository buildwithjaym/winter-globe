"use client";

import * as React from "react";
import {
  Gift,
  Heart,
  Keyboard,
  Moon,
  MousePointer2,
  Snowflake,
  Sparkles,
  Sun,
} from "lucide-react";

import { ChristmasCountdown } from "@/components/christmas-countdown";
import { SoundToggle } from "@/components/sound-toggle";
import { WinterLoader } from "@/components/winter-loader";
import { Button } from "@/components/ui/button";
import { SnowGlobe } from "@/components/ui/snow-globe";
import { playChime, playTick, playWhoosh, unlockAudio } from "@/lib/christmas-audio";

type Theme = "light" | "dark";

const THEME_EVENT = "noel-theme-change";

function subscribeTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function getThemeSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

/* ---------------------------------------------------------------- palettes */
const LIGHT_GLOBE = {
  background: "#e9f0f5",
  floor: "#dce6ed",
  snowColor: "#fbfdff",
  cabinColor: "#c23a2e",
  doorColor: "#2f7a67",
  glowColor: "#ffc35c",
  pineColor: "#24714a",
  bandColor: "#17211c",
  accent: "#c9a35a",
  baseColor: "#f6f3ec",
  veinColor: "#aab5bf",
};

const DARK_GLOBE = {
  background: "#071320",
  floor: "#0b1d2c",
  snowColor: "#f7fbff",
  cabinColor: "#d94a3d",
  doorColor: "#3f8f7a",
  glowColor: "#ffcb73",
  pineColor: "#2f8a5c",
  bandColor: "#0a1512",
  accent: "#e8c47c",
  baseColor: "#ece9e2",
  veinColor: "#7d8a97",
};

/* ---------------------------------------------------------------- deterministic decorations */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const starRng = seeded(20261225);
const STARS = Array.from({ length: 48 }, () => ({
  left: Number((starRng() * 100).toFixed(2)),
  top: Number((starRng() * 56).toFixed(2)),
  size: Number((0.8 + starRng() * 1.9).toFixed(2)),
  duration: Number((3 + starRng() * 5).toFixed(2)),
  delay: Number((starRng() * 6).toFixed(2)),
  opacity: Number((0.3 + starRng() * 0.6).toFixed(2)),
}));

const BULB_COLORS = ["#ff4d5a", "#48d17a", "#ffd166", "#ffd166", "#5ee0a0", "#ff7a8a", "#a7f3d0"];

function buildString(segments: number, perSegment: number, width: number, sag: number) {
  const segW = width / segments;
  const paths: string[] = [];
  const bulbs: { x: number; y: number; color: string; index: number }[] = [];

  for (let s = 0; s < segments; s++) {
    const x0 = s * segW;
    paths.push(`M ${x0} 12 Q ${x0 + segW / 2} ${12 + sag * 2} ${x0 + segW} 12`);
    for (let i = 1; i <= perSegment; i++) {
      const t = i / (perSegment + 1);
      bulbs.push({
        x: x0 + segW * t,
        y: 12 + 4 * sag * t * (1 - t),
        color: BULB_COLORS[(s * perSegment + i) % BULB_COLORS.length],
        index: s * perSegment + i,
      });
    }
  }

  return { d: paths.join(" "), bulbs };
}

const STRING_ONE = buildString(5, 6, 1200, 26);

function StringLights({ string, className }: { string: ReturnType<typeof buildString>; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 100"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      fill="none"
    >
      <path
        d={string.d}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {string.bulbs.map((bulb) => (
        <g
          key={`${bulb.x}-${bulb.index}`}
          className="twinkle"
          transform={`translate(${bulb.x} ${bulb.y})`}
          style={{
            animation: `twinkle ${2.6 + (bulb.index % 5) * 0.38}s ease-in-out ${bulb.index * 0.16}s infinite`,
            transformBox: "fill-box",
            transformOrigin: "center",
          }}
        >
          <rect x="-2" y="0" width="4" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <circle cx="0" cy="11" r="11" fill={bulb.color} opacity="0.14" />
          <circle cx="0" cy="11" r="7" fill={bulb.color} opacity="0.28" />
          <circle
            cx="0"
            cy="11"
            r="4.4"
            fill={bulb.color}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="0.9"
            style={{ filter: `drop-shadow(0 0 5px ${bulb.color})` }}
          />
        </g>
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------------- santa */
function Reindeer({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      {/* legs */}
      <g stroke="#543528" strokeWidth="4.5" strokeLinecap="round">
        <path d="M-18 7 L-22 40" />
        <path d="M-7 10 L-9 42" />
        <path d="M12 8 L14 41" />
        <path d="M19 5 L25 37" />
      </g>
      {/* tail */}
      <path d="M-26 -4 Q-36 -9 -36 2" stroke="#543528" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* neck */}
      <path d="M17 -8 C23 -19 30 -27 37 -33 L47 -27 C40 -20 33 -10 28 0 Z" fill="#6c4635" />
      {/* head */}
      <path d="M34 -34 Q36 -45 48 -45 Q59 -45 59 -37 L55 -31 L40 -31 Z" fill="#6c4635" />
      <circle cx="59" cy="-36" r="4.4" fill="#5a372a" />
      <circle cx="52" cy="-39" r="1.4" fill="#ffe0a8" />
      {/* ear */}
      <path d="M43 -45 L46 -54 L51 -45 Z" fill="#6c4635" />
      {/* antlers */}
      <g stroke="#e0b36a" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M45 -46 L37 -63" />
        <path d="M41 -55 L29 -59" />
        <path d="M44 -47 L53 -64" />
        <path d="M47 -55 L59 -54" />
        <path d="M38 -61 L34 -68" />
      </g>
      {/* body */}
      <ellipse cx="0" cy="0" rx="27" ry="13" fill="#6c4635" />
      {/* saddle */}
      <path d="M-11 -6 L10 -6 L8 6 L-9 6 Z" fill="#b3202f" stroke="#e0b36a" strokeWidth="1.4" />
      {/* harness */}
      <path d="M-16 -1 L19 -1" stroke="#e0b36a" strokeWidth="1.6" />
      <circle cx="24" cy="-26" r="2.2" fill="#e0b36a" />
    </g>
  );
}

function SantaSleigh() {
  return (
    <div
      aria-hidden="true"
      className="santa-track pointer-events-none absolute left-0 top-[10%] z-0 w-[420px] max-w-[62vw] opacity-0 transition-opacity duration-1000 dark:opacity-100"
      style={{ animationDelay: "1.5s" }}
    >
      <div className="santa-bob">
        <svg
          viewBox="0 0 440 150"
          fill="none"
          className="h-auto w-full drop-shadow-[0_0_16px_rgba(255,214,150,0.35)]"
        >
          {/* stardust trail */}
          <g fill="#ffd88a">
            <circle cx="12" cy="62" r="1.6" opacity="0.7" />
            <circle cx="22" cy="74" r="1.2" opacity="0.5" />
            <circle cx="9" cy="88" r="1.4" opacity="0.6" />
            <circle cx="28" cy="52" r="1" opacity="0.45" />
          </g>

          {/* reins */}
          <path d="M128 84 Q210 70 300 64" stroke="#e0b36a" strokeWidth="1.4" opacity="0.8" />
          <path d="M300 64 Q348 58 396 50" stroke="#e0b36a" strokeWidth="1.2" opacity="0.55" />

          {/* lead reindeer */}
          <Reindeer transform="translate(360 68) scale(0.84)" />
          {/* near reindeer */}
          <Reindeer transform="translate(270 88)" />

          {/* sleigh runner */}
          <path
            d="M26 118 C52 133 100 135 140 127 C156 124 164 116 166 106"
            stroke="#e0b36a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M166 106 C173 102 173 91 165 88" stroke="#e0b36a" strokeWidth="4" strokeLinecap="round" />

          {/* sleigh body */}
          <path
            d="M36 105 C33 94 42 88 54 86 L112 80 C124 71 143 73 151 85 L157 98 C147 110 122 117 100 119 L54 119 C44 119 38 113 36 105 Z"
            fill="#c8102e"
            stroke="#8d0f22"
            strokeWidth="1.6"
          />
          <path d="M49 88 C70 82 100 78 127 76" stroke="#e0b36a" strokeWidth="2" strokeLinecap="round" />
          <path d="M55 86 C50 72 57 62 69 60" stroke="#c8102e" strokeWidth="6" strokeLinecap="round" />

          {/* sack */}
          <ellipse cx="66" cy="94" rx="14" ry="12.5" fill="#8b5a2b" />
          <path d="M58 82 L74 82" stroke="#d9a86a" strokeWidth="3" strokeLinecap="round" />

          {/* santa */}
          <path
            d="M92 79 C104 74 116 79 120 92 L122 108 L92 110 L88 92 Z"
            fill="#d7263d"
            stroke="#a3122a"
            strokeWidth="1.4"
          />
          <rect x="92" y="97" width="30" height="6" rx="1" fill="#2a1712" />
          <rect x="104" y="96" width="7" height="8" rx="1" fill="#e0b36a" />
          {/* arm + mitten */}
          <path d="M100 88 C109 93 119 91 126 84" stroke="#d7263d" strokeWidth="6" strokeLinecap="round" />
          <circle cx="128" cy="83" r="3.6" fill="#f3c9a4" />
          {/* head, beard, hat */}
          <circle cx="112" cy="69" r="8" fill="#f3c9a4" />
          <path d="M104 72 C103 83 113 87 121 82 L123 73 C118 79 110 80 104 72 Z" fill="#fff6ec" />
          <path d="M102 64 C105 55 115 51 123 56 L129 61 L123 63 C118 58 110 60 108 67 Z" fill="#d7263d" />
          <path d="M100 65 L124 60" stroke="#fff6ec" strokeWidth="3" strokeLinecap="round" />
          <circle cx="130" cy="59" r="3.5" fill="#fff6ec" />
        </svg>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- page */
export default function ChristmasExperience() {
  const theme = React.useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [demo, setDemo] = React.useState(true);
  const [trigger, setTrigger] = React.useState(0);
  const [shaking, setShaking] = React.useState(false);
  const pressRef = React.useRef(false);
  const tickRef = React.useRef(0);

  // Browsers only allow audio after a gesture; the first tap starts the music.
  React.useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const pressStage = () => {
    pressRef.current = true;
    unlockAudio();
    playChime(0.9);
  };

  const moveStage = () => {
    if (!pressRef.current) return;
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    if (now - tickRef.current > 150) {
      tickRef.current = now;
      playTick();
    }
  };

  const releaseStage = () => {
    pressRef.current = false;
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      /* storage can be unavailable in private mode */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const shake = () => {
    setTrigger((value) => value + 1);
  };

  const palette = theme === "dark" ? DARK_GLOBE : LIGHT_GLOBE;

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-x-clip bg-[#f7f0e3] text-[#1b1a16] transition-colors duration-500 dark:bg-[#040b13] dark:text-[#eef4ec]">
      <WinterLoader />

      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 top-1/3 size-[24rem] rounded-full bg-red-500/15 blur-[100px] sm:-left-40 sm:top-1/4 sm:size-[38rem] sm:blur-[120px] dark:bg-red-600/25" />
        <div className="absolute -right-36 top-10 size-[26rem] rounded-full bg-emerald-500/15 blur-[110px] sm:-right-48 sm:top-8 sm:size-[42rem] sm:blur-[130px] dark:bg-emerald-500/20" />
        <div className="absolute -bottom-40 left-1/3 size-[24rem] rounded-full bg-amber-300/20 blur-[100px] sm:size-[34rem] sm:blur-[120px] dark:bg-amber-500/10" />
        <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-emerald-900/10 to-transparent dark:from-black/70" />
      </div>

      {/* night sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 dark:opacity-100"
      >
        <div className="absolute right-[7%] top-20 size-16 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fffaf0,#f4dca4_55%,#d7b26a)] shadow-[0_0_70px_28px_rgba(244,220,164,0.22)] sm:right-[11%] sm:top-16 sm:size-28" />
        {STARS.map((star, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              boxShadow: "0 0 6px rgba(255,255,255,0.8)",
              animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
            }}
          />
        ))}
        <SantaSleigh />
      </div>

      {/* header */}
      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30 ring-1 ring-white/40 sm:size-10 dark:ring-white/20">
            <Snowflake className="size-[1.15rem] sm:size-5" strokeWidth={2.2} />
          </span>
          <p className="truncate text-base font-semibold tracking-tight sm:text-lg">Winter Globe</p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-emerald-900/10 bg-white/60 px-3.5 py-1.5 text-xs font-medium text-emerald-900 backdrop-blur sm:flex dark:border-white/10 dark:bg-white/5 dark:text-emerald-100">
            <Gift className="size-3.5 text-red-500 dark:text-red-300" />
            December 25, 2026
          </span>
          <SoundToggle />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="grid size-9 place-items-center rounded-full border border-emerald-900/10 bg-white/70 text-emerald-900 shadow-sm backdrop-blur transition hover:scale-105 hover:border-red-500/40 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 sm:size-10 dark:border-white/10 dark:bg-white/5 dark:text-amber-200 dark:hover:text-amber-100"
          >
            {theme === "dark" ? <Sun className="size-[1.15rem]" /> : <Moon className="size-[1.15rem]" />}
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-7 px-4 pb-9 pt-6 sm:gap-10 sm:px-8 sm:pt-8 lg:grid-cols-[1fr_1.02fr] lg:gap-12 lg:pb-14">
        {/* christmas lights strung across the top of the scene */}
        <div className="pointer-events-none absolute inset-x-0 -top-1 z-20 text-emerald-950/30 sm:-top-2 dark:text-emerald-100/25">
          <StringLights string={STRING_ONE} className="h-auto w-full" />
        </div>

        {/* globe, floating with no card around it */}
        <div className="relative order-1 w-full min-w-0 lg:order-2">
          <div
            className="relative mx-auto aspect-[4/5] w-full max-w-[28rem] sm:max-w-[30rem]"
            onPointerDown={pressStage}
            onPointerMove={moveStage}
            onPointerUp={releaseStage}
            onPointerLeave={releaseStage}
            onPointerCancel={releaseStage}
          >
            <SnowGlobe
              label="WINTER GLOBE"
              demo={demo}
              trigger={trigger}
              strength={1.1}
              deviceMotion
              transparentBackground
              ariaLabel="Snow globe with a cabin and pine trees. Drag to turn it, tap or press Space to shake it."
              onShake={() => {
                setShaking(true);
                playWhoosh();
              }}
              onSettle={() => setShaking(false)}
              {...palette}
              className="h-full w-full"
              style={{ minHeight: 0 }}
            />
          </div>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[0.7rem] font-medium text-emerald-950/60 sm:text-xs dark:text-emerald-50/60">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`size-1.5 rounded-full transition-colors ${
                  shaking ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" : "bg-emerald-500"
                }`}
              />
              {shaking ? "Snow storm" : "All is calm"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MousePointer2 className="size-3.5" /> Drag to turn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="size-3.5 text-red-500 dark:text-red-300" /> Made by jaymaruji
            </span>
          </div>
        </div>

        {/* copy */}
        <div className="relative order-2 flex min-w-0 flex-col items-start gap-4 sm:gap-6 lg:order-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-600/20 bg-red-600/10 px-3.5 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-red-700 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-300">
            <Sparkles className="size-3.5" />
            A little winter magic
          </span>

          <h1 className="font-serif text-[2.6rem] font-semibold leading-[1.02] tracking-tight min-[380px]:text-[2.9rem] sm:text-6xl xl:text-7xl">
            <span className="bg-gradient-to-r from-red-700 via-red-500 to-rose-500 bg-clip-text text-transparent dark:from-red-300 dark:via-red-400 dark:to-rose-300">
              Merry
            </span>{" "}
            <span className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-200">
              Christmas
            </span>
          </h1>

          <p className="max-w-md text-sm font-normal leading-relaxed text-emerald-950/70 sm:text-base lg:text-lg dark:text-emerald-50/70">
            Turn the glass, flick the snow and watch a hand-built winter village settle under a
            quiet storm.
          </p>

          <div className="flex w-full flex-col gap-2.5 min-[420px]:flex-row sm:w-auto sm:gap-3">
            <Button
              type="button"
              onClick={shake}
              className="h-11 w-full gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition hover:-translate-y-0.5 hover:bg-red-500 min-[420px]:w-auto dark:bg-red-500 dark:hover:bg-red-400"
            >
              <Sparkles className="size-4" />
              Shake the globe
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDemo((value) => !value)}
              className="h-11 w-full gap-2 rounded-full border-emerald-800/20 bg-white/70 px-6 text-sm font-semibold text-emerald-900 backdrop-blur hover:bg-emerald-50 min-[420px]:w-auto dark:border-emerald-200/20 dark:bg-white/5 dark:text-emerald-100 dark:hover:bg-white/10"
            >
              <Snowflake className="size-4" />
              {demo ? "Pause the show" : "Play the show"}
            </Button>
          </div>

          <ChristmasCountdown active={shaking} />

          <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.7rem] font-medium text-emerald-950/55 dark:text-emerald-50/55 sm:text-xs">
            <span className="inline-flex items-center gap-1.5">
              <MousePointer2 className="size-3.5" /> Drag the glass
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Keyboard className="size-3.5" /> Space to shake
            </span>
            <span className="inline-flex items-center gap-1.5 sm:hidden">
              <Sparkles className="size-3.5" /> Tap or tilt to shake
            </span>
          </p>
        </div>
      </section>

      {/* footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 border-t border-emerald-900/10 px-4 py-5 text-center text-[0.7rem] text-emerald-950/50 sm:flex-row sm:px-8 sm:py-6 sm:text-left sm:text-xs dark:border-white/10 dark:text-emerald-50/45">
        <p>
          © 2026 Winter Globe · Made by{" "}
          <span className="font-semibold text-emerald-800 dark:text-emerald-200">jaymaruji</span>
        </p>
        <p className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
          <span className="size-1.5 rounded-full bg-red-500" />
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <span className="size-1.5 rounded-full bg-amber-400" />
          Globe by Louis Studios · Next.js, Tailwind &amp; shadcn/ui
        </p>
      </footer>
    </main>
  );
}

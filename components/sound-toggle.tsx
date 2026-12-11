"use client";

import * as React from "react";
import { Volume2, VolumeX } from "lucide-react";

import {
  getAudioEnabled,
  getServerAudioEnabled,
  subscribeAudio,
  toggleAudio,
} from "@/lib/christmas-audio";

export function SoundToggle() {
  const enabled = React.useSyncExternalStore(subscribeAudio, getAudioEnabled, getServerAudioEnabled);

  return (
    <button
      type="button"
      onClick={toggleAudio}
      data-sound-toggle
      aria-label={enabled ? "Mute the jingle bells" : "Play the jingle bells"}
      aria-pressed={enabled}
      title={enabled ? "Mute the music" : "Play the music"}
      className="group relative grid size-9 place-items-center rounded-full border border-emerald-900/10 bg-white/70 text-emerald-900 shadow-sm backdrop-blur transition hover:scale-105 hover:border-red-500/40 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 sm:size-10 dark:border-white/10 dark:bg-white/5 dark:text-amber-200 dark:hover:text-amber-100"
    >
      {enabled ? (
        <>
          <Volume2 className="size-[1.15rem]" />
          <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-red-400/0 transition group-hover:ring-red-400/40" />
          <span className="pointer-events-none absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
        </>
      ) : (
        <VolumeX className="size-[1.15rem]" />
      )}
    </button>
  );
}

/**
 * Tiny Web Audio engine for the Winter Globe page.
 *
 * Everything is synthesised on the fly, so there are no audio assets to load.
 * The browser autoplay policy means the AudioContext can only start from a
 * user gesture — `unlock()` is wired to the first pointer/key press.
 */

type Listener = () => void;

const listeners = new Set<Listener>();
const STORAGE_KEY = "wg-sound";

let audio: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let enabled = true;
let musicRunning = false;
let schedulerId: number | null = null;
let noteIndex = 0;
let nextNoteTime = 0;

const BEAT = 0.42; // seconds per quarter note (~143 bpm)
const LOOKAHEAD = 0.35;

/** [midi note, beats]. 0 midi = rest. "Jingle Bells" (public domain). */
const MELODY: Array<[number, number]> = [
  [64, 1], [64, 1], [64, 1], [0, 1],
  [64, 1], [64, 1], [64, 1], [0, 1],
  [64, 1], [67, 1], [60, 1], [62, 1], [64, 1], [0, 1],
  [65, 1], [65, 1], [65, 1], [65, 1],
  [65, 1], [64, 1], [64, 1], [64, 1],
  [64, 1], [62, 1], [62, 1], [64, 1], [62, 1], [67, 1], [0, 1],
];

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeAudio(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAudioEnabled() {
  return enabled;
}

export function getServerAudioEnabled() {
  return true;
}

function readStoredPreference() {
  if (typeof window === "undefined") return;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "off") enabled = false;
  } catch {
    /* storage can be unavailable */
  }
}

function buildContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audio) return audio;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  try {
    audio = new Ctor();
  } catch {
    return null;
  }

  master = audio.createGain();
  master.gain.value = 0.55;
  master.connect(audio.destination);

  musicBus = audio.createGain();
  musicBus.gain.value = 0.14;
  musicBus.connect(master);

  sfxBus = audio.createGain();
  sfxBus.gain.value = 0.5;
  sfxBus.connect(master);

  const length = Math.floor(audio.sampleRate * 1.2);
  noiseBuffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  return audio;
}

function resumeContext() {
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume();
}

/** Start or resume audio. Must be called from a user gesture the first time. */
export function unlockAudio() {
  if (!enabled) return;
  const ctx = buildContext();
  if (!ctx) return;
  resumeContext();
  startMusic();
}

export function setAudioEnabled(next: boolean) {
  enabled = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
  }

  if (!next) {
    stopMusic();
    if (audio && audio.state === "running") {
      // Let the tail fade, then pause the clock so nothing leaks while muted.
      window.setTimeout(() => {
        if (!enabled && audio && audio.state === "running") void audio.suspend();
      }, 220);
    }
  } else {
    unlockAudio();
  }
  notify();
}

export function toggleAudio() {
  setAudioEnabled(!enabled);
}

/* ---------------------------------------------------------------- synthesis */

function bell(ctx: AudioContext, dest: AudioNode, midi: number, when: number, beats: number, level: number) {
  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  const decay = Math.min(1.6, Math.max(0.45, beats * BEAT * 1.35));
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, when);
  out.gain.exponentialRampToValueAtTime(level, when + 0.008);
  out.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  out.connect(dest);

  const partials: Array<[number, number]> = [
    [1, 1],
    [2.01, 0.32],
    [2.76, 0.13],
    [5.4, 0.05],
  ];
  for (const [ratio, gain] of partials) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq * ratio;
    const g = ctx.createGain();
    g.gain.value = gain;
    osc.connect(g);
    g.connect(out);
    osc.start(when);
    osc.stop(when + decay + 0.05);
  }
}

function scheduleMusic() {
  if (!audio || !musicBus || !enabled) return;
  const horizon = audio.currentTime + LOOKAHEAD;
  while (nextNoteTime < horizon) {
    const [midi, beats] = MELODY[noteIndex];
    const duration = beats * BEAT;
    if (midi > 0) bell(audio, musicBus, midi, nextNoteTime, beats, 0.5);
    nextNoteTime += duration;
    noteIndex = (noteIndex + 1) % MELODY.length;
  }
}

function startMusic() {
  const ctx = buildContext();
  if (!ctx || !musicBus || musicRunning || !enabled) return;
  musicRunning = true;
  nextNoteTime = Math.max(nextNoteTime, ctx.currentTime + 0.08);
  if (noteIndex === 0 || nextNoteTime <= ctx.currentTime) nextNoteTime = ctx.currentTime + 0.08;
  scheduleMusic();
  schedulerId = window.setInterval(scheduleMusic, 90);
}

function stopMusic() {
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
  musicRunning = false;
  noteIndex = 0;
  nextNoteTime = 0;
}

/** A soft glass chime. `strength` scales volume (0–1.2). */
export function playChime(strength = 1) {
  if (!enabled) return;
  const ctx = buildContext();
  if (!ctx || !sfxBus) return;
  resumeContext();

  const now = ctx.currentTime;
  const base = 1046.5 * (0.95 + Math.random() * 0.1);
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, now);
  out.gain.exponentialRampToValueAtTime(0.32 * Math.min(1.2, strength), now + 0.006);
  out.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  out.connect(sfxBus);

  for (const [ratio, level] of [
    [1, 1],
    [2.0, 0.45],
    [2.76, 0.22],
    [4.07, 0.1],
  ] as Array<[number, number]>) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = base * ratio;
    const g = ctx.createGain();
    g.gain.value = level;
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  // A whisper of noise gives the "glass" its edge.
  if (noiseBuffer) {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 4200;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.05 * strength, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    noise.connect(hp).connect(ng).connect(sfxBus);
    noise.start(now);
    noise.stop(now + 0.09);
  }
}

/** Tiny, higher tick used while the globe is being turned. */
export function playTick() {
  if (!enabled) return;
  const ctx = buildContext();
  if (!ctx || !sfxBus) return;
  resumeContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = 2200 + Math.random() * 500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.09, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(g).connect(sfxBus);
  osc.start(now);
  osc.stop(now + 0.13);
}

/** Soft snow swish for a shake. */
export function playWhoosh() {
  if (!enabled) return;
  const ctx = buildContext();
  if (!ctx || !sfxBus || !noiseBuffer) return;
  resumeContext();

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(480, now);
  band.frequency.exponentialRampToValueAtTime(1800, now + 0.18);
  band.frequency.exponentialRampToValueAtTime(520, now + 0.55);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
  src.connect(band).connect(g).connect(sfxBus);
  src.start(now);
  src.stop(now + 0.62);
}

if (typeof window !== "undefined") {
  readStoredPreference();
}

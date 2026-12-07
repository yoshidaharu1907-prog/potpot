import type { SongPresetId } from '../shared/types.ts';

let sharedAudioCtx: AudioContext | null = null;
let stopCurrentSongFn: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Browser autoplay gate until first gesture
    });
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a cute, gentle "Meow!" sound using Web Audio API formants.
 */
export function playMeowSound(variant: 'sweet' | 'happy' | 'chirp' = 'sweet'): boolean {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const duration = variant === 'chirp' ? 0.28 : 0.46;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';

    const baseStart = variant === 'chirp' ? 760 : variant === 'happy' ? 660 : 590;
    const peak = variant === 'chirp' ? 1080 : variant === 'happy' ? 980 : 880;
    const tail = variant === 'chirp' ? 840 : variant === 'happy' ? 640 : 490;

    osc1.frequency.setValueAtTime(baseStart, now);
    osc1.frequency.exponentialRampToValueAtTime(peak, now + duration * 0.32);
    osc1.frequency.exponentialRampToValueAtTime(tail, now + duration);

    osc2.frequency.setValueAtTime(baseStart * 2, now);
    osc2.frequency.exponentialRampToValueAtTime(peak * 2, now + duration * 0.32);
    osc2.frequency.exponentialRampToValueAtTime(tail * 1.9, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.linearRampToValueAtTime(1650, now + duration * 0.35);
    filter.frequency.linearRampToValueAtTime(900, now + duration);
    filter.Q.value = 1.6;

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.001, now);
    mainGain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    mainGain.gain.setValueAtTime(0.2, now + duration * 0.48);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.08, now);
    harmonicGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);

    return ctx.state === 'running';
  } catch {
    return false;
  }
}

interface NoteStep {
  freq: number;
  dur: number;
}

const SONG_MELODIES: Record<Exclude<SongPresetId, 'none'>, NoteStep[]> = {
  'happy-birthday': [
    { freq: 392, dur: 0.28 },
    { freq: 392, dur: 0.22 },
    { freq: 440, dur: 0.45 },
    { freq: 392, dur: 0.45 },
    { freq: 523.25, dur: 0.45 },
    { freq: 493.88, dur: 0.8 },
    { freq: 392, dur: 0.28 },
    { freq: 392, dur: 0.22 },
    { freq: 440, dur: 0.45 },
    { freq: 392, dur: 0.45 },
    { freq: 587.33, dur: 0.45 },
    { freq: 523.25, dur: 0.85 },
    { freq: 392, dur: 0.28 },
    { freq: 392, dur: 0.22 },
    { freq: 783.99, dur: 0.45 },
    { freq: 659.25, dur: 0.45 },
    { freq: 523.25, dur: 0.45 },
    { freq: 493.88, dur: 0.45 },
    { freq: 440, dur: 0.7 },
    { freq: 698.46, dur: 0.28 },
    { freq: 698.46, dur: 0.22 },
    { freq: 659.25, dur: 0.45 },
    { freq: 523.25, dur: 0.45 },
    { freq: 587.33, dur: 0.45 },
    { freq: 523.25, dur: 0.9 },
  ],
  'valentine-waltz': [
    { freq: 523.25, dur: 0.4 },
    { freq: 659.25, dur: 0.4 },
    { freq: 783.99, dur: 0.4 },
    { freq: 659.25, dur: 0.4 },
    { freq: 587.33, dur: 0.4 },
    { freq: 698.46, dur: 0.4 },
    { freq: 880, dur: 0.6 },
    { freq: 783.99, dur: 0.5 },
    { freq: 659.25, dur: 0.4 },
    { freq: 587.33, dur: 0.4 },
    { freq: 523.25, dur: 0.8 },
  ],
  'party-chime': [
    { freq: 523.25, dur: 0.22 },
    { freq: 659.25, dur: 0.22 },
    { freq: 783.99, dur: 0.22 },
    { freq: 1046.5, dur: 0.42 },
    { freq: 880, dur: 0.22 },
    { freq: 1046.5, dur: 0.5 },
    { freq: 783.99, dur: 0.22 },
    { freq: 880, dur: 0.22 },
    { freq: 987.77, dur: 0.22 },
    { freq: 1046.5, dur: 0.65 },
  ],
  lullaby: [
    { freq: 440, dur: 0.45 },
    { freq: 523.25, dur: 0.45 },
    { freq: 659.25, dur: 0.65 },
    { freq: 587.33, dur: 0.45 },
    { freq: 523.25, dur: 0.45 },
    { freq: 440, dur: 0.7 },
    { freq: 392, dur: 0.45 },
    { freq: 440, dur: 0.45 },
    { freq: 523.25, dur: 0.85 },
  ],
};

export function stopCardSong() {
  if (stopCurrentSongFn) {
    stopCurrentSongFn();
    stopCurrentSongFn = null;
  }
}

/**
 * Plays a gentle Web Audio music-box melody for the card and invokes onEnded when done.
 */
export function playCardSong(
  preset: SongPresetId,
  onEnded?: () => void
): () => void {
  stopCardSong();
  if (preset === 'none') {
    onEnded?.();
    return () => {};
  }

  const ctx = getAudioContext();
  if (!ctx) {
    onEnded?.();
    return () => {};
  }

  const notes = SONG_MELODIES[preset];
  let cancelled = false;
  const activeOscs: OscillatorNode[] = [];
  let cursor = ctx.currentTime + 0.05;
  let totalSec = 0;

  for (const step of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(step.freq, cursor);

    gain.gain.setValueAtTime(0.001, cursor);
    gain.gain.linearRampToValueAtTime(0.16, cursor + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, cursor + step.dur * 0.95);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(cursor);
    osc.stop(cursor + step.dur);
    activeOscs.push(osc);

    cursor += step.dur;
    totalSec += step.dur;
  }

  const timer = setTimeout(() => {
    if (!cancelled) {
      stopCurrentSongFn = null;
      onEnded?.();
    }
  }, Math.round(totalSec * 1000) + 120);

  const stop = () => {
    cancelled = true;
    clearTimeout(timer);
    for (const o of activeOscs) {
      try {
        o.stop();
      } catch {
        // Already stopped
      }
    }
  };

  stopCurrentSongFn = stop;
  return stop;
}

/**
 * Plays a gentle crisp cardstock page-turn sound via filtered noise.
 */
export function playPageTurnSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.28;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Plays a cheerful built-in voicemail greeting chime/purr effect.
 */
export function playVoicemailMood(
  mood: 'birthday-cheer' | 'sweet-purr' | 'party-applause' | 'cozy-greeting',
  onEnded?: () => void
): () => void {
  stopCardSong();
  const ctx = getAudioContext();
  if (!ctx) {
    onEnded?.();
    return () => {};
  }

  let cancelled = false;
  const oscs: OscillatorNode[] = [];
  const notes =
    mood === 'birthday-cheer'
      ? [
          { f: 523.25, d: 0.2 },
          { f: 659.25, d: 0.2 },
          { f: 783.99, d: 0.2 },
          { f: 1046.5, d: 0.45 },
          { f: 783.99, d: 0.22 },
          { f: 1046.5, d: 0.55 },
        ]
      : mood === 'sweet-purr'
      ? [
          { f: 440, d: 0.28 },
          { f: 554.37, d: 0.28 },
          { f: 659.25, d: 0.42 },
          { f: 880, d: 0.55 },
        ]
      : mood === 'party-applause'
      ? [
          { f: 587.33, d: 0.16 },
          { f: 739.99, d: 0.16 },
          { f: 880, d: 0.16 },
          { f: 1174.66, d: 0.48 },
        ]
      : [
          { f: 392, d: 0.3 },
          { f: 493.88, d: 0.3 },
          { f: 587.33, d: 0.45 },
          { f: 783.99, d: 0.6 },
        ];

  let cursor = ctx.currentTime + 0.04;
  let total = 0;

  if (mood === 'sweet-purr') {
    playMeowSound('happy');
  }

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(n.f, cursor);
    gain.gain.setValueAtTime(0.001, cursor);
    gain.gain.linearRampToValueAtTime(0.18, cursor + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, cursor + n.d);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(cursor);
    osc.stop(cursor + n.d + 0.02);
    oscs.push(osc);
    cursor += n.d;
    total += n.d;
  }

  const timer = setTimeout(() => {
    if (!cancelled) {
      stopCurrentSongFn = null;
      onEnded?.();
    }
  }, Math.round(total * 1000) + 120);

  const stop = () => {
    cancelled = true;
    clearTimeout(timer);
    for (const o of oscs) {
      try {
        o.stop();
      } catch {
        // Already stopped
      }
    }
  };
  stopCurrentSongFn = stop;
  return stop;
}

export type CatBehaviorKind =
  | 'highfive'
  | 'jump'
  | 'tail-swing'
  | 'lick-screen'
  | 'attack'
  | 'belly-roll'
  | 'zoomies'
  | 'nuzzle';

export function playCatReactionSound(behavior: CatBehaviorKind): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (behavior === 'highfive') {
      // Bright clap + happy chirp meow
      playMeowSound('chirp');
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
      gain.gain.setValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.04);
      osc.stop(now + 0.2);
      return;
    }

    if (behavior === 'jump' || behavior === 'zoomies') {
      // Bouncy spring boing + excited trill
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + 0.22);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
      return;
    }

    if (behavior === 'attack') {
      // Playful fierce mini-hiss / pounce swipe
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.18);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1400;
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (behavior === 'lick-screen') {
      // Cute wet "mlem!" upward blip
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.18);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (behavior === 'belly-roll' || behavior === 'nuzzle') {
      // Warm gentle low purr rumble
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const mainGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, now);
      lfoGain.gain.value = 0.07;
      mainGain.gain.setValueAtTime(0.09, now);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      lfo.connect(lfoGain);
      lfoGain.connect(mainGain.gain);
      osc.connect(mainGain);
      mainGain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.56);
      lfo.stop(now + 0.56);
      playMeowSound('sweet');
      return;
    }

    // tail-swing
    playMeowSound('happy');
  } catch {
    // Ignore audio context issues
  }
}


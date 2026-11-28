import type { PlaylistTrack } from '@/types/database';

export interface DemoTrackDefinition {
  id: string;
  title: string;
  artist: string;
  durationSeconds: number;
  kind: 'warm_pad' | 'brown_noise' | 'soft_rain' | 'calm_chimes';
}

export const DEMO_TRACKS: readonly DemoTrackDefinition[] = [
  {
    id: 'demo-warm-pad',
    title: 'Warm Focus Pad',
    artist: 'Focus Planner Ambient (CC0)',
    durationSeconds: 24,
    kind: 'warm_pad',
  },
  {
    id: 'demo-brown-noise',
    title: 'Deep Brown Noise',
    artist: 'Focus Planner Ambient (CC0)',
    durationSeconds: 24,
    kind: 'brown_noise',
  },
  {
    id: 'demo-soft-rain',
    title: 'Soft Rain Ambience',
    artist: 'Focus Planner Ambient (CC0)',
    durationSeconds: 24,
    kind: 'soft_rain',
  },
  {
    id: 'demo-calm-chimes',
    title: 'Calm Study Harmonics',
    artist: 'Focus Planner Ambient (CC0)',
    durationSeconds: 24,
    kind: 'calm_chimes',
  },
] as const;

/**
 * Add your own royalty-free / CC0 audio files placed in `public/audio/` here.
 * Example:
 * {
 *   id: 'static-lofi-study',
 *   title: 'Lo-Fi Study Beats',
 *   artist: 'Royalty Free',
 *   sourceType: 'demo',
 *   url: '/audio/lofi-study.mp3',
 * },
 */
export const CUSTOM_STATIC_TRACKS: readonly PlaylistTrack[] = [];

export const DEFAULT_DEMO_PLAYLIST_TRACKS: PlaylistTrack[] = [
  ...CUSTOM_STATIC_TRACKS,
  ...DEMO_TRACKS.map((track) => ({
    id: track.id,
    title: track.title,
    artist: track.artist,
    sourceType: 'demo' as const,
    durationSeconds: track.durationSeconds,
  })),
];

const generatedUrlCache = new Map<string, string>();

function encodeMonoWav(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function synthesizeDemoSamples(kind: DemoTrackDefinition['kind'], durationSeconds: number): Float32Array {
  const sampleRate = 22050;
  const totalSamples = sampleRate * durationSeconds;
  const samples = new Float32Array(totalSamples);
  const fadeSamples = Math.floor(sampleRate * 1.2);

  if (kind === 'warm_pad') {
    const freqs = [130.81, 196.0, 246.94, 329.63]; // C3, G3, B3, E4
    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      const lfo = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.12 * t);
      let sum = 0;
      for (let f = 0; f < freqs.length; f += 1) {
        sum += Math.sin(2 * Math.PI * freqs[f] * t + f * 0.7) * (0.28 / (f + 1));
      }
      samples[i] = sum * lfo * 0.45;
    }
  } else if (kind === 'brown_noise') {
    let lastOut = 0;
    for (let i = 0; i < totalSamples; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      samples[i] = lastOut * 2.4;
    }
  } else if (kind === 'soft_rain') {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < totalSamples; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const t = i / sampleRate;
      const swell = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.08 * t);
      samples[i] = (b0 + b1 + b2) * 0.55 * swell;
    }
  } else {
    // calm_chimes: gentle pentatonic harmonic shimmer
    const freqs = [220.0, 261.63, 329.63, 392.0, 440.0];
    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      let val = 0;
      for (let f = 0; f < freqs.length; f += 1) {
        const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * (0.09 + f * 0.03) * t + f * 1.1);
        val += Math.sin(2 * Math.PI * freqs[f] * t) * pulse * 0.14;
      }
      samples[i] = val * 0.5;
    }
  }

  // Smooth fade-in and fade-out to avoid clicks on loop
  for (let i = 0; i < fadeSamples && i < totalSamples; i += 1) {
    const gain = i / fadeSamples;
    samples[i] *= gain;
    samples[totalSamples - 1 - i] *= gain;
  }

  return samples;
}

/**
 * Returns a cached Object URL for a built-in CC0 ambient demo track.
 * Generated lazily on first playback so startup stays fast and 100% offline-capable.
 */
export function getDemoTrackAudioUrl(trackId: string): string | null {
  const existing = generatedUrlCache.get(trackId);
  if (existing) {
    return existing;
  }

  const def = DEMO_TRACKS.find((item) => item.id === trackId);
  if (!def) {
    return null;
  }

  const samples = synthesizeDemoSamples(def.kind, def.durationSeconds);
  const blob = encodeMonoWav(samples, 22050);
  const url = URL.createObjectURL(blob);
  generatedUrlCache.set(trackId, url);
  return url;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

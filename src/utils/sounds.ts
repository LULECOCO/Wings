let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export const modSounds = {
  beacon: () => {
    playTone(523.25, 0.25, 'triangle', 0.09, 784);
    setTimeout(() => playTone(659.25, 0.35, 'sine', 0.08, 1046.5), 90);
  },
  laserStart: () => {
    playTone(220, 0.16, 'sawtooth', 0.06, 540);
  },
  halo: () => {
    playTone(880, 0.35, 'sine', 0.07, 1320);
    setTimeout(() => playTone(1174, 0.3, 'triangle', 0.05, 1760), 60);
  },
  flash: () => {
    playTone(1200, 0.28, 'sine', 0.09, 260);
    playTone(620, 0.22, 'triangle', 0.06, 180);
  },
  boost: () => {
    playTone(160, 0.38, 'sawtooth', 0.08, 680);
  },
  skillUnlock: () => {
    playTone(440, 0.12, 'triangle', 0.08);
    setTimeout(() => playTone(554.37, 0.12, 'triangle', 0.08), 80);
    setTimeout(() => playTone(659.25, 0.22, 'triangle', 0.09), 160);
  },
};

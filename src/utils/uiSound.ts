// Ultra-subtle synthesized Web Audio UI micro-sounds (muted by default).

let audioCtx: AudioContext | null = null;
let enabled = false;

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(next: boolean): void {
  enabled = next;
  if (next && typeof window !== 'undefined' && !audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtor) {
      audioCtx = new AudioCtor();
    }
  }
  if (next && audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  if (!enabled || !audioCtx || audioCtx.state !== 'running') return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore audio context edge errors silently.
  }
}

export function playClickSound() {
  playTone(540, 380, 0.055, 0.035, 'triangle');
}

export function playFlipSound() {
  playTone(310, 620, 0.11, 0.03, 'sine');
}

export function playHopSound() {
  playTone(280, 520, 0.13, 0.032, 'sine');
}

export function playLeadPingSound() {
  playTone(680, 880, 0.08, 0.024, 'triangle');
}

export function playMessageSound() {
  playTone(520, 660, 0.075, 0.02, 'sine');
}

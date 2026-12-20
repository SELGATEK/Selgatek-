// Lightweight zero-dependency Web Audio synthesizer for cute subtle mascot feedback

export class MascotAudio {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureCtx();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playBoop() {
    this.playTone(440, 0.12, 'sine', 0.08, 0, 660);
    this.playTone(660, 0.16, 'triangle', 0.05, 0.05, 880);
  }

  public playWave() {
    this.playTone(523.25, 0.15, 'sine', 0.07, 0);
    this.playTone(659.25, 0.15, 'sine', 0.07, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.05, 0.18);
  }

  public playJump() {
    this.playTone(260, 0.22, 'sine', 0.08, 0, 740);
    this.playTone(880, 0.14, 'triangle', 0.04, 0.14);
  }

  public playPlayOrb() {
    this.playTone(587.33, 0.11, 'sine', 0.07, 0, 784);
    this.playTone(784, 0.14, 'sine', 0.06, 0.12, 523.25);
  }

  public playDanceChime() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.055, i * 0.075);
    });
  }

  public playBow() {
    this.playTone(392, 0.24, 'sine', 0.06, 0);
    this.playTone(523.25, 0.34, 'sine', 0.06, 0.12);
  }

  public playExpression() {
    this.playTone(620, 0.1, 'sine', 0.05, 0, 720);
  }

  public playTapKey() {
    this.playTone(820 + Math.random() * 160, 0.045, 'triangle', 0.025, 0);
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(523.25, 0.08, 'triangle', 0.06);
  }

  public playCorrect() {
    // Pelog/Slendro-inspired bright chime
    this.playTone(523.25, 0.18, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.2, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.28, 'sine', 0.1, 0.16);
  }

  public playWrong() {
    this.playTone(220, 0.18, 'sine', 0.08, 0);
    this.playTone(196, 0.22, 'sine', 0.07, 0.1);
  }

  public playStamp() {
    this.playTone(440, 0.06, 'sine', 0.05);
  }

  public playZoneComplete() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.3, 'triangle', 0.08, idx * 0.07);
    });
  }
}

export const soundEngine = new SoundEngine();

// Web Audio API synthesized TV Studio sound effects engine

class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined" || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainValue = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(620, 0.06, "triangle", 0.08, 0, 880);
  }

  public playJoin() {
    this.playTone(392, 0.14, "triangle", 0.12, 0);
    this.playTone(523.25, 0.16, "triangle", 0.12, 0.08);
    this.playTone(783.99, 0.25, "sine", 0.14, 0.16);
  }

  public playBuzzer() {
    this.playTone(340, 0.18, "sawtooth", 0.14, 0, 520);
    this.playTone(680, 0.18, "triangle", 0.12, 0.03, 880);
  }

  public playFalseStart() {
    this.playTone(220, 0.16, "square", 0.14, 0, 140);
    this.playTone(140, 0.22, "sawtooth", 0.14, 0.1, 95);
  }

  public playTick() {
    this.playTone(980, 0.04, "sine", 0.07, 0);
  }

  // Distinct bright emerald chime for RIGHT answers
  public playCorrect() {
    this.playTone(587.33, 0.12, "triangle", 0.15, 0);
    this.playTone(739.99, 0.12, "triangle", 0.16, 0.08);
    this.playTone(880, 0.14, "triangle", 0.17, 0.16);
    this.playTone(1174.66, 0.42, "sine", 0.22, 0.24);
  }

  // Distinct low crimson broadcast buzzer for WRONG answers
  public playWrong() {
    this.playTone(165, 0.26, "sawtooth", 0.18, 0, 130);
    this.playTone(152, 0.26, "square", 0.12, 0, 118);
    this.playTone(118, 0.42, "sawtooth", 0.18, 0.22, 82);
  }

  public playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.5 : 0.14, "triangle", 0.14, idx * 0.09);
    });
  }

  public playCrackerBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Synthesize firework crackle bursts + celebratory chord
    for (let burst = 0; burst < 3; burst++) {
      const startOffset = burst * 0.35;
      const bufferSize = ctx.sampleRate * 0.22;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400 + burst * 600;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(ctx.currentTime + startOffset);
    }

    this.playFanfare();
  }
}

export const studioSound = new StudioSoundEngine();

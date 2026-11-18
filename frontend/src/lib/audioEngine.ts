// Web Audio & Speech Engine for Kai Mastery

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Crisp synthetic beep tone
   */
  public playTone(freq: number = 880, duration: number = 0.12, type: OscillatorType = 'sine') {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  /**
   * Countdown tick (3, 2, 1)
   */
  public playCountdownTick(isFinal: boolean = false) {
    if (isFinal) {
      // High triumphant chime
      this.playTone(1046.5, 0.35, 'triangle'); // C6
    } else {
      // Short prep tick
      this.playTone(659.25, 0.12, 'sine'); // E5
    }
  }

  /**
   * Water Droplet / Hydration Sip Sound
   */
  public playWaterDrop() {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Pitch ramp simulating a water bubble / droplet
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch (_) {}
  }

  /**
   * Hydration Daily Goal Milestone Chime
   */
  public playWaterGoalComplete() {
    if (this.isMuted) return;
    try {
      const notes = [659.25, 783.99, 1046.5, 1318.5]; // E5, G5, C6, E6
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 0.25, 'sine');
        }, idx * 100);
      });
    } catch (_) {}
  }

  /**
   * Success / Level Up Fanfare
   */
  public playSuccessFanfare() {
    if (this.isMuted) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 0.22, 'triangle');
        }, idx * 110);
      });
    } catch (_) {}
  }

  /**
   * Anime Hunter Rank Up & Benchmark Fanfare
   */
  public playRankUpFanfare() {
    if (this.isMuted) return;
    try {
      const chords = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]; // C5, E5, G5, C6, E6, G6
      chords.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 0.35, 'triangle');
        }, idx * 90);
      });
    } catch (_) {}
  }

  /**
   * Rhythmic Metronome Cadence Tick (3-1-1 tempo)
   */
  public playMetronomeTick(isAccent: boolean = false) {
    if (this.isMuted) return;
    try {
      const freq = isAccent ? 880 : 440;
      this.playTone(freq, 0.08, 'sine');
    } catch (_) {}
  }

  /**
   * Quick Whoosh sound effect
   */
  public playWhoosh() {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (_) {}
  }

  /**
   * Spoken voice cue from Kai Sensei
   */
  public speakKai(text: string) {
    if (this.isMuted) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05; // Slightly athletic cadence
      utterance.pitch = 0.95; // Confident, calm tone
      utterance.volume = 0.85;

      // Pick an english voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('David'))
      );
      if (preferred) {
        utterance.voice = preferred;
      }

      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  }
}

export const audioEngine = new AudioEngine();

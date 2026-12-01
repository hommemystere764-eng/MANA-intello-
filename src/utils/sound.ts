// Gestionnaire centralisé du contexte Web Audio partagé + effets sonores (SFX)
// Précharge les buffers de bruit pour des percussions et effets sans latence.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private volume = 0.85;
  private unlockListeners: Array<(unlocked: boolean) => void> = [];

  public isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  public onUnlockChange(cb: (unlocked: boolean) => void): () => void {
    this.unlockListeners.push(cb);
    return () => {
      this.unlockListeners = this.unlockListeners.filter((item) => item !== cb);
    };
  }

  private notifyUnlock(state: boolean) {
    for (const cb of this.unlockListeners) {
      cb(state);
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    this.syncMasterGain();
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    this.syncMasterGain();
  }

  private syncMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.enabled ? this.volume : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
  }

  public getSharedContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.getSharedContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        this.notifyUnlock(false);
        return false;
      }
    }
    const running = ctx.state === 'running';
    this.notifyUnlock(running);
    return running;
  }

  private getPlayableContext(): {
    ctx: AudioContext;
    dest: AudioNode;
  } | null {
    if (!this.enabled || this.volume <= 0.005) return null;
    const ctx = this.getSharedContext();
    if (!ctx || !this.masterGain) return null;
    if (ctx.state === 'suspended') {
      ctx.resume()
        .then(() => {
          if (ctx.state === 'running') this.notifyUnlock(true);
        })
        .catch(() => {});
    }
    return { ctx, dest: this.masterGain };
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.14,
    delay = 0,
    freqEnd?: number
  ) {
    const audio = this.getPlayableContext();
    if (!audio) return;
    const { ctx, dest } = audio;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, freqEnd),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playClick() {
    this.tone(580, 0.055, 'triangle', 0.09);
  }

  public playCorrect() {
    // Son court et joyeux de victoire
    this.tone(523.25, 0.13, 'triangle', 0.16, 0);
    this.tone(659.25, 0.14, 'triangle', 0.16, 0.075);
    this.tone(783.99, 0.16, 'triangle', 0.16, 0.15);
    this.tone(1046.5, 0.28, 'sine', 0.18, 0.22);
  }

  public playWrong() {
    // Son discret et doux d'erreur
    this.tone(245, 0.14, 'triangle', 0.11, 0, 210);
    this.tone(185, 0.22, 'sine', 0.12, 0.09, 155);
  }

  public playTick() {
    this.tone(920, 0.045, 'sine', 0.07);
  }

  public playLevelAdvance() {
    // Son court de réussite et de progression vers le niveau suivant
    this.tone(440, 0.1, 'sine', 0.12, 0);
    this.tone(554.37, 0.1, 'sine', 0.13, 0.07);
    this.tone(659.25, 0.14, 'triangle', 0.15, 0.14);
    this.tone(880, 0.26, 'triangle', 0.16, 0.21);
  }

  public playVictory() {
    this.tone(523.25, 0.12, 'triangle', 0.14, 0);
    this.tone(659.25, 0.12, 'triangle', 0.14, 0.09);
    this.tone(783.99, 0.14, 'triangle', 0.15, 0.18);
    this.tone(1046.5, 0.36, 'sine', 0.18, 0.28);
  }

  public playDefeat() {
    this.tone(329.63, 0.18, 'triangle', 0.11, 0);
    this.tone(277.18, 0.18, 'triangle', 0.11, 0.15);
    this.tone(220, 0.34, 'sine', 0.11, 0.3);
  }
}

export const soundFX = new SoundEngine();

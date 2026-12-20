/**
 * Studio-quality lightweight Web Audio sound & music engine for Arpi's Birthday Experience.
 *
 * - Provides a gentle, warm default background melody (piano/celesta music box)
 *   so music plays immediately on interaction even before a custom MP3 is added.
 * - Synthesizes tactile, delicate sound effects for every interactive moment:
 *   envelope opening, confetti bursts, candle blowing, wish chime, letter unfold,
 *   gallery open/close, lightbox swipe, video play/pause, and button taps.
 * - Always respects the global mute toggle and mobile browser autoplay policies.
 */

class BirthdaySoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private melodyStep = 0;
  private enabled = true;
  private musicActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Master SFX bus with gentle warm low-pass filter
      const sfxFilter = this.ctx.createBiquadFilter();
      sfxFilter.type = 'lowpass';
      sfxFilter.frequency.value = 3400;
      const sfxOut = this.ctx.createGain();
      sfxOut.gain.value = 0.34;
      sfxOut.connect(sfxFilter);
      sfxFilter.connect(this.ctx.destination);
      this.sfxGain = sfxOut;

      // Master music bus with dreamy mellow low-pass filter
      const musicFilter = this.ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 1750;
      const musicOut = this.ctx.createGain();
      musicOut.gain.value = 0.16;
      musicOut.connect(musicFilter);
      musicFilter.connect(this.ctx.destination);
      this.musicGain = musicOut;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish noise for warm paper & breath textures
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /** Call inside any user gesture handler so mobile browsers unlock Web Audio immediately. */
  public unlock(): void {
    this.ensureContext();
  }

  /** Returns the shared unlocked AudioContext so voiceovers play automatically without autoplay blocking. */
  public getContext(): AudioContext | null {
    return this.ensureContext();
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /** Smoothly lowers background melody volume while human Bengali voice narration plays. */
  public duckMusic(ducked: boolean): void {
    if (!this.ctx || !this.musicGain) return;
    const target = !this.enabled || !this.musicActive ? 0 : ducked ? 0.04 : 0.16;
    try {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    } catch {
      // Ignore if context closed
    }
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    gainPeak: number,
    destination: AudioNode,
    type: OscillatorType = 'sine',
    withOvertone = true
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0005, gainPeak), startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(destination);

    if (withOvertone) {
      const harmonic = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, startTime);
      harmGain.gain.setValueAtTime(0.14, startTime);
      harmonic.connect(harmGain);
      harmGain.connect(env);
      harmonic.start(startTime);
      harmonic.stop(startTime + duration + 0.05);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playFilteredNoise(
    startTime: number,
    duration: number,
    filterFreqStart: number,
    filterFreqEnd: number,
    q: number,
    gainPeak: number,
    type: BiquadFilterType = 'bandpass'
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(filterFreqStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(80, filterFreqEnd),
      startTime + duration
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(gainPeak, startTime + duration * 0.2);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    source.start(startTime);
    source.stop(startTime + duration + 0.05);
  }

  /** Soft, dreamy music-box & warm bass lullaby loop inspired by gentle birthday waltz harmonies. */
  public startMusic(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    if (this.musicActive) return;

    this.musicActive = true;
    this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
    this.musicGain.gain.setTargetAtTime(0.16, ctx.currentTime, 0.35);

    // Gentle Happy Birthday music-box melody in F major (note frequency + beat multiplier)
    const melody: Array<{f: number; bass?: number; d: number}> = [
      // "Happy birthday to you"
      {f: 261.63, d: 0.75},
      {f: 261.63, d: 0.4},
      {f: 293.66, bass: 174.61, d: 1.0},
      {f: 261.63, d: 1.0},
      {f: 349.23, bass: 174.61, d: 1.0},
      {f: 329.63, bass: 130.81, d: 2.0},
      // "Happy birthday to you"
      {f: 261.63, d: 0.75},
      {f: 261.63, d: 0.4},
      {f: 293.66, bass: 130.81, d: 1.0},
      {f: 261.63, d: 1.0},
      {f: 392.0, bass: 130.81, d: 1.0},
      {f: 349.23, bass: 174.61, d: 2.0},
      // "Happy birthday dear Arpi"
      {f: 261.63, d: 0.75},
      {f: 261.63, d: 0.4},
      {f: 523.25, bass: 174.61, d: 1.0},
      {f: 440.0, d: 1.0},
      {f: 349.23, bass: 146.83, d: 1.0},
      {f: 329.63, bass: 233.08, d: 1.0},
      {f: 293.66, bass: 233.08, d: 1.7},
      // "Happy birthday to you"
      {f: 466.16, d: 0.75},
      {f: 466.16, d: 0.4},
      {f: 440.0, bass: 174.61, d: 1.0},
      {f: 349.23, d: 1.0},
      {f: 392.0, bass: 130.81, d: 1.0},
      {f: 349.23, bass: 174.61, d: 2.6},
      // Quiet breath before looping
      {f: 0, d: 1.2},
    ];

    const beatMs = 540;

    const scheduleNext = () => {
      if (!this.musicActive || !this.enabled || !this.ctx || !this.musicGain) return;
      const item = melody[this.melodyStep % melody.length];
      this.melodyStep += 1;

      const now = this.ctx.currentTime;
      const durSec = Math.max(0.45, (item.d * beatMs) / 1000);

      if (item.f > 0) {
        this.playTone(item.f * 2, now, durSec * 1.85, 0.24, this.musicGain, 'sine', true);
        this.playTone(item.f, now, durSec * 2.1, 0.16, this.musicGain, 'triangle', false);
      }

      if (item.bass) {
        this.playTone(item.bass, now, durSec * 2.4, 0.22, this.musicGain, 'sine', false);
      }

      this.musicTimer = window.setTimeout(scheduleNext, item.d * beatMs);
    };

    scheduleNext();
  }

  public stopMusic(): void {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain && this.ctx) {
      try {
        this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.18);
      } catch {
        // Ignore if already closed
      }
    }
  }

  public playEnvelopeOpen(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Gentle paper slide sound
    this.playFilteredNoise(now, 0.45, 700, 1900, 1.4, 0.24, 'bandpass');

    // Warm ascending celesta glissando
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      this.playTone(freq, now + 0.18 + i * 0.085, 1.45, 0.14 - i * 0.015, this.sfxGain!, 'sine', true);
    });
  }

  public playConfettiBurst(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Soft pop
    this.playFilteredNoise(now, 0.14, 1400, 380, 0.9, 0.18, 'lowpass');

    // Sparkling shimmer chimes
    const notes = [880, 1046.5, 1174.66, 1396.91, 1567.98, 1760];
    notes.forEach((freq, i) => {
      const jitter = (i * 0.055) + Math.random() * 0.02;
      this.playTone(freq, now + jitter, 0.85, 0.09, this.sfxGain!, 'sine', true);
    });
  }

  public playCandleBlow(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Realistic gentle breath puff
    this.playFilteredNoise(now, 0.28, 950, 320, 1.2, 0.22, 'bandpass');
  }

  public playWishGranted(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Lush ascending Fmaj9 wish chime
    const notes = [349.23, 440, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, now + i * 0.09, 2.0, 0.14, this.sfxGain!, 'sine', true);
    });
  }

  public playCandleRelight(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.playTone(659.25, now, 0.45, 0.11, this.sfxGain, 'sine', true);
    this.playTone(987.77, now + 0.07, 0.55, 0.09, this.sfxGain, 'sine', true);
  }

  public playLetterUnfold(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Crisp delicate parchment rustle
    this.playFilteredNoise(now, 0.36, 1200, 2600, 1.6, 0.19, 'bandpass');
    // Soft warm chord underneath
    this.playTone(349.23, now + 0.1, 1.8, 0.09, this.sfxGain, 'triangle', false);
    this.playTone(440, now + 0.16, 1.7, 0.08, this.sfxGain, 'sine', false);
    this.playTone(523.25, now + 0.22, 1.6, 0.08, this.sfxGain, 'sine', true);
  }

  public playPhotoOpen(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.playTone(587.33, now, 0.5, 0.09, this.sfxGain, 'sine', true);
    this.playTone(880, now + 0.045, 0.6, 0.08, this.sfxGain, 'sine', false);
  }

  public playSwipe(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.playFilteredNoise(now, 0.1, 1100, 2200, 2.0, 0.09, 'bandpass');
    this.playTone(740, now, 0.18, 0.055, this.sfxGain, 'sine', false);
  }

  public playVideoToggle(playing: boolean): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    if (playing) {
      this.playTone(440, now, 0.32, 0.09, this.sfxGain, 'sine', false);
      this.playTone(659.25, now + 0.06, 0.42, 0.09, this.sfxGain, 'sine', true);
    } else {
      this.playTone(523.25, now, 0.28, 0.08, this.sfxGain, 'sine', false);
      this.playTone(392, now + 0.06, 0.35, 0.07, this.sfxGain, 'sine', false);
    }
  }

  public playButtonTap(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.playTone(698.46, now, 0.16, 0.065, this.sfxGain, 'sine', false);
  }

  public playMusicToggle(enabled: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    if (enabled) {
      this.playTone(523.25, now, 0.25, 0.09, this.sfxGain, 'sine', false);
      this.playTone(783.99, now + 0.07, 0.38, 0.1, this.sfxGain, 'sine', true);
    } else {
      this.playTone(587.33, now, 0.22, 0.07, this.sfxGain, 'sine', false);
      this.playTone(392, now + 0.07, 0.28, 0.06, this.sfxGain, 'sine', false);
    }
  }

  /** Cute playful marimba boop when someone tries to scroll before the voice finishes. */
  public playPlayfulBoop(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  /** Playful bright pop chime when Arpita selects a quiz answer. */
  public playQuizAnswer(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.playTone(523.25, now, 0.22, 0.11, this.sfxGain, 'triangle', true);
    this.playTone(659.25, now + 0.06, 0.26, 0.12, this.sfxGain, 'sine', true);
    this.playTone(783.99, now + 0.12, 0.36, 0.11, this.sfxGain, 'sine', true);
  }

  /** Festive mini fanfare when finishing the birthday quiz. */
  public playQuizComplete(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.playTone(freq, now + i * 0.075, 0.75, 0.13, this.sfxGain!, 'sine', true);
    });
  }
}

export const soundEngine = new BirthdaySoundEngine();

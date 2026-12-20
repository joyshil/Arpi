import {VOICE_LINES, type VoiceSceneKey} from '../config/voiceScript';
import {soundEngine} from './soundEngine';

export interface VoiceState {
  activeKey: VoiceSceneKey | null;
  caption: string;
  isSpeaking: boolean;
  isLoading: boolean;
  isLocked: boolean;
  error: string | null;
}

type VoiceListener = (state: VoiceState) => void;

const SCENE_ORDER: VoiceSceneKey[] = [
  'intro',
  'reveal',
  'gallery',
  'memories',
  'quiz',
  'quiz_done',
  'cake',
  'wish',
  'letter',
  'final',
];

/**
 * Instant, unlimited Bengali human neural voice narrator for Arpita.
 *
 * Uses the 27 pre-generated Bangladeshi Bengali female neural voice MP3 clips
 * (`/assets/voice/<key>.mp3`, bn-BD-NabanitaNeural) with zero API keys, zero
 * daily limits, and ~5ms instant playback. Falls back to `/api/voice` (free
 * unlimited Google Translate Bengali TTS) only if a clip isn't found on disk.
 *
 * Plays through the shared unlocked Web Audio context so music smoothly ducks
 * while speaking, and falls back to HTML5 `<audio>` if Web Audio is unavailable.
 */
class VoiceNarrator {
  private bufferCache = new Map<VoiceSceneKey, AudioBuffer>();
  private rawCache = new Map<VoiceSceneKey, ArrayBuffer>();
  private inFlight = new Map<VoiceSceneKey, Promise<ArrayBuffer>>();
  private activeSource: AudioBufferSourceNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private voiceGain: GainNode | null = null;
  private listeners = new Set<VoiceListener>();
  private playedKeys = new Set<VoiceSceneKey>();
  private currentRequestId = 0;
  private safetyTimer: number | null = null;
  private pendingGestureKey: {key: VoiceSceneKey; lockScroll: boolean} | null = null;
  private gestureListenerAttached = false;

  private state: VoiceState = {
    activeKey: null,
    caption: '',
    isSpeaking: false,
    isLoading: false,
    isLocked: false,
    error: null,
  };

  public subscribe(listener: VoiceListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): VoiceState {
    return this.state;
  }

  public isScrollLocked(): boolean {
    return this.state.isLocked && soundEngine.isEnabled();
  }

  private emit(partial: Partial<VoiceState>): void {
    this.state = {...this.state, ...partial};
    this.listeners.forEach((fn) => fn(this.state));
  }

  private clearSafetyTimer(): void {
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
  }

  private stopActiveAudio(): void {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeSource = null;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      this.activeHtmlAudio = null;
    }
  }

  private finishPlayback(requestId: number): void {
    if (requestId !== this.currentRequestId) return;
    this.clearSafetyTimer();
    this.activeSource = null;
    this.activeHtmlAudio = null;
    soundEngine.duckMusic(false);
    this.emit({
      activeKey: null,
      caption: '',
      isSpeaking: false,
      isLoading: false,
      isLocked: false,
      error: null,
    });
  }

  private attachGestureRetry(): void {
    if (this.gestureListenerAttached || typeof window === 'undefined') return;
    this.gestureListenerAttached = true;

    const retry = () => {
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('touchstart', retry);
      window.removeEventListener('keydown', retry);
      this.gestureListenerAttached = false;

      const pending = this.pendingGestureKey;
      this.pendingGestureKey = null;
      if (pending && soundEngine.isEnabled()) {
        soundEngine.unlock();
        this.play(pending.key, pending.lockScroll);
      }
    };

    window.addEventListener('pointerdown', retry, {passive: true});
    window.addEventListener('touchstart', retry, {passive: true});
    window.addEventListener('keydown', retry);
  }

  private async fetchRawMp3(key: VoiceSceneKey): Promise<ArrayBuffer> {
    const cached = this.rawCache.get(key);
    if (cached) return cached;

    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const promise = (async () => {
      // 1. Primary: pre-generated Bangladeshi neural voice MP3 directly from /public/assets/voice/
      const staticRes = await fetch(`${import.meta.env.BASE_URL}assets/voice/${key}.mp3`);
      if (staticRes.ok) {
        const contentType = staticRes.headers.get('content-type') || '';
        const buf = await staticRes.arrayBuffer();
        if (buf.byteLength > 500 && !contentType.includes('text/html')) {
          this.rawCache.set(key, buf);
          return buf;
        }
      }

      // 2. Backup: free unlimited Google Translate Bengali TTS endpoint
      const apiRes = await fetch(`${import.meta.env.BASE_URL}api/voice`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({key}),
      });
      if (!apiRes.ok || apiRes.status === 204) {
        throw new Error(`voice-unavailable-${apiRes.status}`);
      }
      const apiBuf = await apiRes.arrayBuffer();
      if (apiBuf.byteLength <= 500) {
        throw new Error('voice-empty');
      }
      this.rawCache.set(key, apiBuf);
      return apiBuf;
    })();

    this.inFlight.set(key, promise);
    try {
      return await promise;
    } finally {
      this.inFlight.delete(key);
    }
  }

  private async getDecodedBuffer(key: VoiceSceneKey, ctx: AudioContext): Promise<AudioBuffer> {
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const raw = await this.fetchRawMp3(key);
    const decoded = await ctx.decodeAudioData(raw.slice(0));
    this.bufferCache.set(key, decoded);
    return decoded;
  }

  private preloadNextScene(key: VoiceSceneKey): void {
    const idx = SCENE_ORDER.indexOf(key);
    if (idx === -1 || idx + 1 >= SCENE_ORDER.length) return;
    const nextKey = SCENE_ORDER[idx + 1];
    this.preload([nextKey]);
  }

  private playWithHtmlAudio(
    key: VoiceSceneKey,
    lockScroll: boolean,
    requestId: number
  ): void {
    const line = VOICE_LINES[key];
    const audio = new Audio(`${import.meta.env.BASE_URL}assets/voice/${key}.mp3`);
    audio.volume = 1.0;
    audio.preload = 'auto';
    this.activeHtmlAudio = audio;

    audio.onended = () => this.finishPlayback(requestId);
    audio.onerror = () => this.finishPlayback(requestId);

    const estimatedMs = Math.min(18000, Math.max(4500, line.text.length * 105));
    this.safetyTimer = window.setTimeout(() => this.finishPlayback(requestId), estimatedMs);

    soundEngine.duckMusic(true);
    this.emit({
      activeKey: key,
      caption: line.text,
      isLoading: false,
      isSpeaking: true,
      isLocked: lockScroll,
      error: null,
    });

    audio.play().catch((err) => {
      if (requestId !== this.currentRequestId) return;
      const isAutoplayBlocked = err instanceof DOMException && err.name === 'NotAllowedError';
      if (isAutoplayBlocked) {
        this.pendingGestureKey = {key, lockScroll};
        this.attachGestureRetry();
      }
      this.finishPlayback(requestId);
    });
  }

  public preload(keys: VoiceSceneKey[]): void {
    for (const key of keys) {
      if (this.rawCache.has(key) || this.inFlight.has(key)) continue;
      this.fetchRawMp3(key).catch(() => {});
    }
  }

  public stop(): void {
    this.currentRequestId += 1;
    this.pendingGestureKey = null;
    this.clearSafetyTimer();
    this.stopActiveAudio();
    soundEngine.duckMusic(false);
    this.emit({
      activeKey: null,
      caption: '',
      isSpeaking: false,
      isLoading: false,
      isLocked: false,
      error: null,
    });
  }

  public resetPlayed(): void {
    this.stop();
    this.playedKeys.clear();
  }

  public hasPlayed(key: VoiceSceneKey): boolean {
    return this.playedKeys.has(key);
  }

  public async playOnce(key: VoiceSceneKey, lockScroll = true): Promise<void> {
    if (this.playedKeys.has(key)) return;
    if (!soundEngine.isEnabled()) return;
    this.playedKeys.add(key);
    await this.play(key, lockScroll);
  }

  public async play(key: VoiceSceneKey, lockScroll = true): Promise<void> {
    if (!soundEngine.isEnabled()) return;
    const line = VOICE_LINES[key];
    const requestId = ++this.currentRequestId;

    this.clearSafetyTimer();
    this.stopActiveAudio();
    this.pendingGestureKey = null;

    // Immediately engage scroll lock while the tiny MP3 clip finishes loading (~10-50ms)
    this.emit({
      activeKey: key,
      caption: line.text,
      isLoading: true,
      isSpeaking: false,
      isLocked: lockScroll,
      error: null,
    });

    // Guard against any unexpected network hang so scroll never locks forever
    this.safetyTimer = window.setTimeout(() => {
      if (requestId === this.currentRequestId && this.state.isLoading) {
        this.finishPlayback(requestId);
      }
    }, 6000);

    const ctx = soundEngine.getContext();
    if (!ctx) {
      this.playWithHtmlAudio(key, lockScroll, requestId);
      this.preloadNextScene(key);
      return;
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Browser still waiting for first user gesture — fallback handles retry cleanly
      }
    }

    try {
      const audioBuffer = await this.getDecodedBuffer(key, ctx);
      if (requestId !== this.currentRequestId || !soundEngine.isEnabled()) return;

      // If browser still holds AudioContext suspended, queue on first gesture & avoid silent fail
      if (ctx.state === 'suspended') {
        this.playWithHtmlAudio(key, lockScroll, requestId);
        this.preloadNextScene(key);
        return;
      }

      if (!this.voiceGain) {
        const gain = ctx.createGain();
        gain.gain.value = 1.0;
        gain.connect(ctx.destination);
        this.voiceGain = gain;
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.voiceGain);
      this.activeSource = source;

      this.clearSafetyTimer();
      soundEngine.duckMusic(true);

      this.emit({
        activeKey: key,
        caption: line.text,
        isLoading: false,
        isSpeaking: true,
        isLocked: lockScroll,
        error: null,
      });

      this.safetyTimer = window.setTimeout(() => {
        this.finishPlayback(requestId);
      }, Math.ceil((audioBuffer.duration + 1.2) * 1000));

      source.onended = () => {
        this.finishPlayback(requestId);
      };

      source.start(0);
      this.preloadNextScene(key);
    } catch {
      if (requestId !== this.currentRequestId || !soundEngine.isEnabled()) return;
      this.clearSafetyTimer();
      this.playWithHtmlAudio(key, lockScroll, requestId);
    }
  }
}

export const voiceNarrator = new VoiceNarrator();

import {Music, VolumeX} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {birthdayContent} from '../config/birthdayContent';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';

interface MusicPlayerProps {
  src: string;
  autoStartSignal: number;
}

/**
 * Sound is ON by default from the very first moment.
 * Attempts immediate playback and seamlessly unlocks on the first touch, click,
 * or key press if a browser holds autoplay suspended before user gesture.
 */
export function MusicPlayer({src, autoStartSignal}: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [useBuiltInMelody, setUseBuiltInMelody] = useState(false);
  const isPlayingRef = useRef(true);
  const useBuiltInRef = useRef(false);

  useEffect(() => {
    useBuiltInRef.current = useBuiltInMelody;
  }, [useBuiltInMelody]);

  useEffect(() => {
    useBuiltInRef.current = false;
    setUseBuiltInMelody(false);
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [src]);

  const startPlayback = useCallback(async () => {
    soundEngine.unlock();
    soundEngine.setEnabled(true);
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (useBuiltInRef.current || !audioRef.current) {
      soundEngine.startMusic();
      return;
    }

    const audio = audioRef.current;
    audio.volume = birthdayContent.music.volume;
    try {
      await audio.play();
    } catch (err) {
      // Only fall back to built-in melody when the audio file itself fails,
      // not when the browser temporarily suspends autoplay before first touch.
      const isNotAllowed = err instanceof DOMException && err.name === 'NotAllowedError';
      if (!isNotAllowed) {
        useBuiltInRef.current = true;
        setUseBuiltInMelody(true);
        soundEngine.startMusic();
      }
    }
  }, []);

  const pausePlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    voiceNarrator.stop();
    soundEngine.setEnabled(false);
  }, []);

  const toggleMusic = () => {
    soundEngine.unlock();
    if (isPlaying) {
      soundEngine.playMusicToggle(false);
      pausePlayback();
    } else {
      soundEngine.playMusicToggle(true);
      startPlayback();
    }
  };

  // Start immediately on mount (default ON) and wake up on first user gesture if suspended.
  useEffect(() => {
    soundEngine.setEnabled(true);
    startPlayback();

    const wakeAudio = () => {
      if (!isPlayingRef.current) return;
      soundEngine.unlock();
      if (useBuiltInRef.current || !audioRef.current) {
        soundEngine.startMusic();
      } else {
        audioRef.current.volume = birthdayContent.music.volume;
        audioRef.current.play().catch(() => {
          soundEngine.startMusic();
        });
      }
      window.removeEventListener('pointerdown', wakeAudio);
      window.removeEventListener('touchstart', wakeAudio);
      window.removeEventListener('keydown', wakeAudio);
    };

    window.addEventListener('pointerdown', wakeAudio, {passive: true});
    window.addEventListener('touchstart', wakeAudio, {passive: true});
    window.addEventListener('keydown', wakeAudio);

    return () => {
      window.removeEventListener('pointerdown', wakeAudio);
      window.removeEventListener('touchstart', wakeAudio);
      window.removeEventListener('keydown', wakeAudio);
    };
  }, [startPlayback]);

  // Also ensure playback kicks in smoothly on envelope open interaction
  useEffect(() => {
    if (autoStartSignal === 0 || !isPlayingRef.current) return;
    startPlayback();
  }, [autoStartSignal, startPlayback]);

  useEffect(() => {
    return () => {
      voiceNarrator.stop();
      soundEngine.stopMusic();
    };
  }, []);

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="none"
        onError={() => {
          setUseBuiltInMelody(true);
          if (isPlayingRef.current) {
            soundEngine.startMusic();
          }
        }}
      />

      <button
        type="button"
        onClick={toggleMusic}
        aria-label={isPlaying ? 'Mute music and sound effects' : 'Enable music and sound effects'}
        aria-pressed={isPlaying}
        className="glass-surface fixed top-4 right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wide text-[#fff8f0] shadow-[0_10px_30px_rgba(8,3,15,0.38)] transition-all duration-200 hover:bg-[#fff8f0]/14 active:scale-95 whitespace-nowrap sm:top-6 sm:right-6"
      >
        {isPlaying ? (
          <>
            <Music aria-hidden="true" className="h-3.5 w-3.5 text-[#e9c46a]" />
            <span>Sound On</span>
          </>
        ) : (
          <>
            <VolumeX aria-hidden="true" className="h-3.5 w-3.5 text-[#fff8f0]/70" />
            <span>Sound Off</span>
          </>
        )}
      </button>
    </>
  );
}

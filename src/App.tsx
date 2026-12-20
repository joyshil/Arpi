/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {AnimatePresence, motion} from 'framer-motion';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AssetPreviewDrawer, type MediaOverrides} from './components/AssetPreviewDrawer';
import {BirthdayCake} from './components/BirthdayCake';
import {BirthdayLetter} from './components/BirthdayLetter';
import {BirthdayQuiz} from './components/BirthdayQuiz';
import {BirthdayReveal} from './components/BirthdayReveal';
import {BirthdayScrollDecor} from './components/BirthdayScrollDecor';
import {ConfettiEffect} from './components/ConfettiEffect';
import {FinalCelebration} from './components/FinalCelebration';
import {IntroScene} from './components/IntroScene';
import {MemoryTimeline} from './components/MemoryTimeline';
import {MusicPlayer} from './components/MusicPlayer';
import {PhotoGallery} from './components/PhotoGallery';
import {VoiceCaption} from './components/VoiceCaption';
import {birthdayContent, type PhotoItem, type TimelineItem} from './config/birthdayContent';
import {SCROLL_LOCK_TOASTS, type VoiceSceneKey} from './config/voiceScript';
import {soundEngine} from './utils/soundEngine';
import {voiceNarrator} from './utils/voiceNarrator';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [musicStartSignal, setMusicStartSignal] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiIntensity, setConfettiIntensity] = useState<'gentle' | 'celebration'>(
    'celebration'
  );
  const [confettiOriginY, setConfettiOriginY] = useState(0.42);
  const [resetSignal, setResetSignal] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lockToast, setLockToast] = useState<string | null>(null);
  const [lockToastKey, setLockToastKey] = useState(0);
  const toastIndexRef = useRef(0);
  const lastToastTimeRef = useRef(0);
  const toastClearTimerRef = useRef<number | null>(null);

  const [overrides, setOverrides] = useState<MediaOverrides>({
    photos: {},
    videos: {},
    music: null,
  });

  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const triggerConfetti = useCallback(
    (intensity: 'gentle' | 'celebration' = 'celebration', originY = 0.42) => {
      soundEngine.playConfettiBurst();
      setConfettiIntensity(intensity);
      setConfettiOriginY(originY);
      setConfettiKey((prev) => prev + 1);
    },
    []
  );

  const handleRevealConfetti = useCallback(() => {
    triggerConfetti('celebration', 0.44);
  }, [triggerConfetti]);

  const handleWishConfetti = useCallback(() => {
    triggerConfetti('celebration', 0.48);
  }, [triggerConfetti]);

  const handleQuizConfetti = useCallback(() => {
    triggerConfetti('celebration', 0.44);
  }, [triggerConfetti]);

  const handleFinalConfetti = useCallback(() => {
    triggerConfetti('gentle', 0.36);
  }, [triggerConfetti]);

  const handleOpenInteract = useCallback(() => {
    setMusicStartSignal((prev) => prev + 1);
  }, []);

  const handleEnterExperience = useCallback(() => {
    setHasEntered(true);
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const handleReplay = useCallback(() => {
    voiceNarrator.resetPlayed();
    setResetSignal((prev) => prev + 1);
    setHasEntered(false);
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const showScrollLockWarning = useCallback(() => {
    const now = Date.now();
    if (now - lastToastTimeRef.current < 1100) return;
    lastToastTimeRef.current = now;

    const msg = SCROLL_LOCK_TOASTS[toastIndexRef.current % SCROLL_LOCK_TOASTS.length];
    toastIndexRef.current += 1;

    soundEngine.playPlayfulBoop();
    setLockToast(msg);
    setLockToastKey((prev) => prev + 1);

    if (toastClearTimerRef.current !== null) {
      window.clearTimeout(toastClearTimerRef.current);
    }
    toastClearTimerRef.current = window.setTimeout(() => {
      setLockToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastClearTimerRef.current !== null) {
        window.clearTimeout(toastClearTimerRef.current);
      }
    };
  }, []);

  // Automatically detect whichever section occupies the middle of the viewport
  // (works reliably even for tall sections like the 9-photo gallery on mobile!).
  useEffect(() => {
    if (!hasEntered) return;

    const sectionMap: Array<{id: string; key: VoiceSceneKey}> = [
      {id: 'gallery', key: 'gallery'},
      {id: 'memories', key: 'memories'},
      {id: 'quiz', key: 'quiz'},
      {id: 'wish', key: 'cake'},
      {id: 'letter', key: 'letter'},
      {id: 'celebration', key: 'final'},
    ];

    let rafPending = false;
    const checkActiveSection = () => {
      rafPending = false;
      if (!soundEngine.isEnabled()) return;
      // Don't interrupt an actively speaking section
      if (voiceNarrator.isScrollLocked()) return;

      const probeY = window.innerHeight * 0.45;
      for (const {id, key} of sectionMap) {
        if (voiceNarrator.hasPlayed(key)) continue;
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          voiceNarrator.playOnce(key, true);
          break;
        }
      }
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(checkActiveSection);
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    // Clear any lock warning & immediately enforce/release hard scroll lock
    const unsubscribe = voiceNarrator.subscribe((state) => {
      const shouldLock = state.isLocked && soundEngine.isEnabled() && !isDrawerOpen;
      document.documentElement.style.overflow = shouldLock ? 'hidden' : '';
      document.body.style.overscrollBehavior = shouldLock ? 'none' : '';

      if (!state.isLocked && !state.isSpeaking && !state.isLoading) {
        setLockToast(null);
      }
    });

    // Check initial position once entering the story
    window.requestAnimationFrame(checkActiveSection);

    return () => {
      window.removeEventListener('scroll', onScroll);
      unsubscribe();
      document.documentElement.style.overflow = '';
      document.body.style.overscrollBehavior = '';
    };
  }, [hasEntered, isDrawerOpen]);

  // Gently lock scrolling while a section's Bengali voice message is playing
  // (unless the user mutes sound or opens the drawer).
  useEffect(() => {
    if (!hasEntered) return;

    const onWheel = (event: WheelEvent) => {
      if (isDrawerOpen || !voiceNarrator.isScrollLocked()) return;
      if (Math.abs(event.deltaY) < 4) return;
      event.preventDefault();
      showScrollLockWarning();
    };

    const onTouchMove = (event: TouchEvent) => {
      if (isDrawerOpen || !voiceNarrator.isScrollLocked()) return;
      event.preventDefault();
      showScrollLockWarning();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isDrawerOpen || !voiceNarrator.isScrollLocked()) return;
      const scrollKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'];
      if (scrollKeys.includes(event.key)) {
        event.preventDefault();
        showScrollLockWarning();
      }
    };

    window.addEventListener('wheel', onWheel, {passive: false});
    window.addEventListener('touchmove', onTouchMove, {passive: false});
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hasEntered, isDrawerOpen, showScrollLockWarning]);

  const registerUrl = (file: File) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    return url;
  };

  const handleUploadPhoto = useCallback((photoId: string, file: File) => {
    const url = registerUrl(file);
    setOverrides((prev) => ({
      ...prev,
      photos: {...prev.photos, [photoId]: url},
    }));
  }, []);

  const handleUploadVideo = useCallback((timelineId: string, file: File) => {
    const url = registerUrl(file);
    setOverrides((prev) => ({
      ...prev,
      videos: {...prev.videos, [timelineId]: url},
    }));
  }, []);

  const handleUploadMusic = useCallback((file: File) => {
    const url = registerUrl(file);
    setOverrides((prev) => ({...prev, music: url}));
  }, []);

  const handleResetOverrides = useCallback(() => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
    setOverrides({photos: {}, videos: {}, music: null});
  }, []);

  const resolvePhotoSrc = useCallback(
    (photo: PhotoItem) => overrides.photos[photo.id] ?? photo.src,
    [overrides.photos]
  );

  const resolveTimelineSrc = useCallback(
    (item: TimelineItem) => {
      if (item.type === 'video') {
        return overrides.videos[item.id] ?? item.src;
      }
      const match = birthdayContent.gallery.photos.find((p) => p.src === item.src);
      return (match && overrides.photos[match.id]) || item.src;
    },
    [overrides.photos, overrides.videos]
  );

  const resolvePosterSrc = useCallback(
    (item: TimelineItem) => {
      if (!item.poster) return '';
      const match = birthdayContent.gallery.photos.find((p) => p.src === item.poster);
      return (match && overrides.photos[match.id]) || item.poster;
    },
    [overrides.photos]
  );

  const bgPhoto =
    birthdayContent.gallery.photos.find(
      (p) => p.id === birthdayContent.reveal.backgroundPhotoId
    ) ?? birthdayContent.gallery.photos[0];

  const resolvedMusicSrc = overrides.music ?? birthdayContent.music.src;

  return (
    <div className="relative min-h-[100svh] w-full bg-[#150c20] text-[#fff8f0]">
      <MusicPlayer src={resolvedMusicSrc} autoStartSignal={musicStartSignal} />

      <ConfettiEffect
        triggerKey={confettiKey}
        intensity={confettiIntensity}
        originY={confettiOriginY}
      />

      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <IntroScene
            key="intro"
            onUserInteract={handleOpenInteract}
            onOpenComplete={handleEnterExperience}
          />
        ) : (
          <motion.main
            key="story"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{duration: 0.75, ease: [0.22, 1, 0.36, 1]}}
            className="w-full"
          >
            <BirthdayScrollDecor />

            <BirthdayReveal
              backgroundPhotoSrc={resolvePhotoSrc(bgPhoto)}
              onTriggerConfetti={handleRevealConfetti}
            />

            <PhotoGallery resolvePhotoSrc={resolvePhotoSrc} />

            <MemoryTimeline
              resolveTimelineSrc={resolveTimelineSrc}
              resolvePosterSrc={resolvePosterSrc}
            />

            <BirthdayQuiz resetSignal={resetSignal} onQuizCelebrate={handleQuizConfetti} />

            <BirthdayCake resetSignal={resetSignal} onWishMade={handleWishConfetti} />

            <BirthdayLetter resetSignal={resetSignal} />

            <FinalCelebration
              resolvePhotoSrc={resolvePhotoSrc}
              onReplay={handleReplay}
              onFinalCelebrate={handleFinalConfetti}
              onOpenAssetDrawer={() => setIsDrawerOpen(true)}
            />
          </motion.main>
        )}
      </AnimatePresence>

      <VoiceCaption warningMessage={lockToast} warningKey={lockToastKey} />

      <AssetPreviewDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        overrides={overrides}
        onUploadPhoto={handleUploadPhoto}
        onUploadVideo={handleUploadVideo}
        onUploadMusic={handleUploadMusic}
        onResetAll={handleResetOverrides}
      />
    </div>
  );
}

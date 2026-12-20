import {AnimatePresence, motion} from 'framer-motion';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {birthdayContent, type PhotoItem} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {MediaFrame} from './MediaFrame';
import {VoiceReplayButton} from './VoiceReplayButton';

interface PhotoGalleryProps {
  resolvePhotoSrc: (photo: PhotoItem) => string;
}

export function PhotoGallery({resolvePhotoSrc}: PhotoGalleryProps) {
  const {chapterLabel, heading, subheading, photos} = birthdayContent.gallery;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  const closeLightbox = useCallback(() => {
    soundEngine.playButtonTap();
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    soundEngine.playSwipe();
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    soundEngine.playSwipe();
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) showPrev();
      else showNext();
    }
  };

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <section
      id="gallery"
      className="relative w-full bg-[#190f24] px-5 py-24 sm:px-8 sm:py-32"
      aria-labelledby="gallery-heading"
    >
      {/* Subtle section ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-0 h-96 w-96 rounded-full blur-3xl"
        style={{background: 'radial-gradient(circle, rgba(200,182,255,0.12) 0%, transparent 70%)'}}
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 22}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.75, ease: [0.22, 1, 0.36, 1]}}
          className="mb-14 flex flex-col items-start justify-between gap-4 sm:mb-20 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
              {chapterLabel}
            </p>
            <h2
              id="gallery-heading"
              className="balance-text mt-3 font-display text-3xl font-medium tracking-tight text-[#fff8f0] sm:text-5xl"
            >
              {heading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#fff8f0]/70 sm:text-base">
              {subheading}
            </p>
          </div>
          <VoiceReplayButton sceneKey="gallery" label="কথাটা শোনো" />
        </motion.div>

        {/* Asymmetric editorial grid showcasing all 9 authentic photographs */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
          {photos.map((photo, index) => {
            const src = resolvePhotoSrc(photo);
            const isPolaroid = photo.presentation === 'polaroid';
            const isArch = photo.presentation === 'arch';
            const isWide = photo.presentation === 'wide';

            const colSpanClass =
              index === 0
                ? 'md:col-span-5'
                : index === 1
                ? 'md:col-span-4 md:mt-16'
                : index === 2
                ? 'md:col-span-3 md:mt-4'
                : index === 3
                ? 'md:col-span-4'
                : index === 4
                ? 'md:col-span-4 md:mt-10'
                : index === 5
                ? 'md:col-span-4 md:-mt-4'
                : index === 6
                ? 'md:col-span-6'
                : index === 7
                ? 'md:col-span-3 md:mt-12'
                : 'md:col-span-3 md:mt-4';

            const posClass = photo.objectPositionClass ?? 'object-[50%_30%]';
            const enterDir =
              index % 3 === 0 ? {x: -36, y: 20} : index % 3 === 2 ? {x: 36, y: 20} : {x: 0, y: 38};

            return (
              <motion.figure
                key={photo.id}
                initial={reducedMotion ? false : {opacity: 0, x: enterDir.x, y: enterDir.y, scale: 0.96}}
                whileInView={{opacity: 1, x: 0, y: 0, scale: 1}}
                viewport={{once: true, amount: 0.12}}
                transition={{
                  duration: 0.78,
                  delay: reducedMotion ? 0 : (index % 3) * 0.09,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`${colSpanClass} flex flex-col`}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playPhotoOpen();
                    setSelectedIndex(index);
                  }}
                  aria-label={`View photo ${index + 1}: ${photo.caption}`}
                  style={
                    isPolaroid && !reducedMotion
                      ? {transform: `rotate(${photo.rotation ?? -2}deg)`}
                      : undefined
                  }
                  className={`group relative block w-full text-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 focus-visible:outline-offset-4 ${
                    isPolaroid
                      ? 'rounded-sm bg-[#fff8f0] p-3 pb-10 shadow-[0_24px_60px_rgba(8,3,15,0.48)] hover:rotate-0'
                      : isArch
                      ? 'overflow-hidden rounded-t-[999px] rounded-b-2xl shadow-[0_24px_60px_rgba(8,3,15,0.42)] ring-1 ring-[#fff8f0]/12'
                      : 'overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(8,3,15,0.42)] ring-1 ring-[#fff8f0]/10'
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden ${
                      photo.aspectClass ?? (isWide ? 'aspect-[16/10]' : 'aspect-[4/5]')
                    } ${isPolaroid ? 'rounded-[2px]' : ''}`}
                  >
                    <MediaFrame
                      src={src}
                      alt={photo.alt}
                      frameLabel={`Portrait 0${index + 1}`}
                      note={photo.note}
                      variant={isPolaroid ? 'ivory' : 'dark'}
                      imgClassName={`${posClass} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]`}
                    />

                    {/* Subtle hover scrim */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#150c20]/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  </div>

                  {isPolaroid && (
                    <div className="mt-4 flex items-baseline justify-between gap-2 px-1">
                      <span className="font-script text-2xl leading-none text-[#2c1b3d]">
                        {photo.note ?? photo.caption}
                      </span>
                      <span className="text-[11px] tracking-widest text-[#2c1b3d]/45 tabular-nums">
                        0{index + 1}
                      </span>
                    </div>
                  )}
                </button>

                <figcaption className="mt-4 flex items-baseline justify-between gap-4 px-1">
                  <span className="font-editorial text-lg leading-snug text-[#fff8f0]/88 sm:text-xl">
                    {photo.caption}
                  </span>
                  <span className="shrink-0 text-xs text-[#e9c46a]/65 tabular-nums">
                    0{index + 1}
                  </span>
                </figcaption>
              </motion.figure>
            );
          })}
        </div>
      </div>

      {/* Full-screen Lightbox with swipe + keyboard navigation */}
      <AnimatePresence>
        {activePhoto && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.28}}
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0f0817]/95 p-4 backdrop-blur-xl sm:p-8"
          >
            {/* Top bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-5xl items-center justify-between pt-safe"
            >
              <span className="text-xs font-medium tracking-[0.18em] text-[#fff8f0]/65 tabular-nums">
                {selectedIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close lightbox"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#fff8f0]/20 bg-[#fff8f0]/8 text-[#fff8f0] transition-colors hover:bg-[#fff8f0]/18"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            {/* Active photo frame */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative my-4 flex w-full max-w-4xl flex-1 items-center justify-center"
            >
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="absolute left-0 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#fff8f0]/18 bg-[#150c20]/70 text-[#fff8f0] backdrop-blur-md transition-colors hover:bg-[#fff8f0]/18 sm:-left-14"
              >
                <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activePhoto.id}
                  initial={reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: 8}}
                  animate={{opacity: 1, scale: 1, y: 0}}
                  exit={reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: -8}}
                  transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
                  className="relative max-h-[68svh] w-full max-w-lg overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.6)] ring-1 ring-[#fff8f0]/14 sm:max-w-xl"
                >
                  <div className="flex max-h-[68svh] w-full items-center justify-center bg-[#150c20]">
                    <MediaFrame
                      src={resolvePhotoSrc(activePhoto)}
                      alt={activePhoto.alt}
                      frameLabel={`Portrait 0${selectedIndex + 1}`}
                      note={activePhoto.note}
                      imgClassName="max-h-[68svh] w-auto object-contain bg-[#150c20]"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-0 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#fff8f0]/18 bg-[#150c20]/70 text-[#fff8f0] backdrop-blur-md transition-colors hover:bg-[#fff8f0]/18 sm:-right-14"
              >
                <ChevronRight aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            {/* Caption */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="pb-safe text-center"
            >
              <p className="font-editorial text-xl text-[#fff8f0] sm:text-2xl">
                {activePhoto.caption}
              </p>
              {activePhoto.note && (
                <p className="mt-1 text-xs tracking-wide text-[#e9c46a]/80">
                  {activePhoto.note}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

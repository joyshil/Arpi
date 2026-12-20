import {motion} from 'framer-motion';
import {ImagePlus, RotateCcw, Sparkles} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {birthdayContent, type PhotoItem} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {MediaFrame} from './MediaFrame';
import {ParticleField} from './ParticleField';
import {VoiceReplayButton} from './VoiceReplayButton';

interface FinalCelebrationProps {
  resolvePhotoSrc: (photo: PhotoItem) => string;
  onReplay: () => void;
  onFinalCelebrate: () => void;
  onOpenAssetDrawer: () => void;
}

export function FinalCelebration({
  resolvePhotoSrc,
  onReplay,
  onFinalCelebrate,
  onOpenAssetDrawer,
}: FinalCelebrationProps) {
  const {chapterLabel, heading, supportingText, replayLabel, collagePhotoIds} =
    birthdayContent.final;
  const reducedMotion = useReducedMotion();
  const hasFiredRef = useRef(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const collagePhotos = collagePhotoIds
    .map((id) => birthdayContent.gallery.photos.find((p) => p.id === id))
    .filter((p): p is PhotoItem => Boolean(p));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !hasFiredRef.current) {
          hasFiredRef.current = true;
          onFinalCelebrate();
        }
      },
      {threshold: 0.4}
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onFinalCelebrate]);

  const rotations = [-6, 4, -3.5, 5];

  return (
    <section
      id="celebration"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#190f24] via-[#261638] to-[#150c20] px-6 pt-24 pb-10 sm:px-8 sm:pt-32"
      aria-labelledby="final-heading"
    >
      {/* Ambient celebratory glow */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute top-1/3 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[46rem] sm:w-[46rem]"
        style={{
          background:
            'radial-gradient(circle, rgba(248,200,220,0.22) 0%, rgba(233,196,106,0.16) 38%, rgba(200,182,255,0.12) 64%, transparent 78%)',
        }}
      />

      <ParticleField density={72} />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
        {/* Floating Polaroid collage */}
        <div className="mb-14 grid w-full max-w-2xl grid-cols-2 gap-4 sm:mb-16 sm:grid-cols-4 sm:gap-5">
          {collagePhotos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={reducedMotion ? false : {opacity: 0, y: 24, rotate: 0}}
              whileInView={{
                opacity: 1,
                y: 0,
                rotate: reducedMotion ? 0 : rotations[index % rotations.length],
              }}
              viewport={{once: true, amount: 0.25}}
              transition={{
                duration: 0.75,
                delay: reducedMotion ? 0 : index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-sm bg-[#fff8f0] p-2 pb-5 shadow-[0_20px_50px_rgba(7,2,14,0.52)]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden rounded-[2px]">
                <MediaFrame
                  src={resolvePhotoSrc(photo)}
                  alt={photo.alt}
                  frameLabel={`0${index + 1}`}
                  variant="ivory"
                  imgClassName={photo.objectPositionClass ?? 'object-top'}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.8, ease: [0.22, 1, 0.36, 1]}}
          className="flex flex-col items-center"
        >
          <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
            {chapterLabel}
          </p>

          <h2
            id="final-heading"
            className="balance-text text-champagne-gradient mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl"
          >
            {heading}
          </h2>

          <p className="balance-text mt-5 max-w-lg font-editorial text-xl leading-relaxed text-[#fff8f0]/86 sm:text-2xl">
            {supportingText}
          </p>

          <div className="mt-4">
            <VoiceReplayButton sceneKey="final" label="শেষের শুভেচ্ছা শোনো" />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playButtonTap();
                onReplay();
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#f8c8dc] via-[#fff2df] to-[#e9c46a] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#21152e] shadow-[0_14px_38px_rgba(233,196,106,0.28)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap sm:text-[15px]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 text-[#21152e]" />
              <span>{replayLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onFinalCelebrate();
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#fff8f0]/22 bg-[#fff8f0]/6 px-6 py-3 text-sm font-medium text-[#fff8f0] backdrop-blur-md transition-colors hover:bg-[#fff8f0]/14 whitespace-nowrap"
            >
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[#e9c46a]" />
              <span>Celebrate</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Quiet, minimal footer */}
      <footer className="relative z-10 mx-auto mt-16 flex w-full max-w-5xl flex-col items-center justify-between gap-3 border-t border-[#fff8f0]/10 pt-6 pb-safe text-xs text-[#fff8f0]/50 sm:flex-row">
        <span>Made with care for {birthdayContent.recipient.name}</span>
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playButtonTap();
            onOpenAssetDrawer();
          }}
          className="inline-flex min-h-[40px] items-center gap-2 text-[#e9c46a]/80 transition-colors hover:text-[#fff8f0]"
        >
          <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Add your photos &amp; music</span>
        </button>
      </footer>
    </section>
  );
}

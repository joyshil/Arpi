import {motion} from 'framer-motion';
import {ChevronDown} from 'lucide-react';
import {useEffect} from 'react';
import {birthdayContent} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';
import {MediaFrame} from './MediaFrame';
import {ParticleField} from './ParticleField';
import {VoiceReplayButton} from './VoiceReplayButton';

interface BirthdayRevealProps {
  backgroundPhotoSrc: string;
  onTriggerConfetti: () => void;
}

function SplitLetters({
  text,
  delayStart = 0,
  stagger = 0.045,
  className = '',
  reducedMotion,
}: {
  text: string;
  delayStart?: number;
  stagger?: number;
  className?: string;
  reducedMotion: boolean;
}) {
  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {Array.from(text).map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          initial={
            reducedMotion
              ? {opacity: 1, y: 0}
              : {opacity: 0, y: 34, filter: 'blur(6px)'}
          }
          animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          transition={{
            duration: reducedMotion ? 0.01 : 0.72,
            delay: reducedMotion ? 0 : delayStart + index * stagger,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
}

export function BirthdayReveal({backgroundPhotoSrc, onTriggerConfetti}: BirthdayRevealProps) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onTriggerConfetti();
    }, reducedMotion ? 100 : 520);
    return () => window.clearTimeout(timer);
  }, [onTriggerConfetti, reducedMotion]);

  const scrollToGallery = () => {
    soundEngine.unlock();
    if (voiceNarrator.isScrollLocked()) {
      soundEngine.playPlayfulBoop();
      return;
    }
    soundEngine.playButtonTap();
    const el = document.getElementById('gallery');
    if (el) {
      el.scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth'});
    }
  };

  return (
    <section
      id="reveal"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1a0f26] via-[#21152e] to-[#190f24] px-6 py-24"
      aria-label="Happy Birthday Arpi"
    >
      {/* Subtle full-bleed background photograph reveal */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? {opacity: 0.22} : {opacity: 0, scale: 1.08}}
        animate={{opacity: 0.24, scale: 1}}
        transition={{duration: 1.4, ease: [0.22, 1, 0.36, 1]}}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="h-full w-full opacity-80">
          <MediaFrame
            src={backgroundPhotoSrc}
            alt=""
            loading="eager"
            showPlaceholderContent={false}
            className="h-full w-full"
            imgClassName="object-[46%_32%]"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(33,21,46,0.42) 0%, rgba(25,15,36,0.86) 68%, #190f24 100%)',
          }}
        />
      </motion.div>

      {/* Luminous soft blush & champagne aura */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute top-1/2 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[46rem] sm:w-[46rem]"
        style={{
          background:
            'radial-gradient(circle, rgba(248,200,220,0.22) 0%, rgba(233,196,106,0.16) 36%, rgba(200,182,255,0.08) 62%, transparent 78%)',
        }}
      />

      <ParticleField density={64} />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.p
          initial={reducedMotion ? false : {opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.65, delay: 0.1}}
          className="font-editorial text-lg italic tracking-wide text-[#e9c46a] sm:text-2xl"
        >
          {birthdayContent.reveal.kicker}
        </motion.p>

        {/* Fine gold ornament rule */}
        <motion.div
          aria-hidden="true"
          initial={reducedMotion ? {scaleX: 1} : {scaleX: 0}}
          animate={{scaleX: 1}}
          transition={{duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1]}}
          className="my-5 h-px w-20 bg-gradient-to-r from-transparent via-[#e9c46a]/85 to-transparent"
        />

        <h1 className="balance-text flex flex-col items-center">
          <span className="font-display text-3xl font-medium tracking-[0.06em] text-[#fff8f0] sm:text-5xl md:text-6xl">
            <SplitLetters
              text={birthdayContent.reveal.headingTop}
              delayStart={0.25}
              stagger={0.036}
              reducedMotion={reducedMotion}
            />
          </span>

          <span className="mt-2 font-display text-6xl font-semibold leading-[1.02] tracking-tight sm:mt-3 sm:text-8xl md:text-[7.5rem]">
            <SplitLetters
              text={birthdayContent.reveal.name}
              delayStart={0.78}
              stagger={0.09}
              className="text-champagne-gradient"
              reducedMotion={reducedMotion}
            />
          </span>
        </h1>

        <motion.p
          initial={reducedMotion ? false : {opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.75, delay: 1.18, ease: [0.22, 1, 0.36, 1]}}
          className="balance-text mt-7 max-w-lg font-editorial text-xl leading-relaxed text-[#fff8f0]/88 sm:text-2xl"
        >
          {birthdayContent.reveal.message}
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : {opacity: 0}}
          animate={{opacity: 1}}
          transition={{duration: 0.6, delay: 1.35}}
          className="mt-4"
        >
          <VoiceReplayButton sceneKey="reveal" label="অর্পিতার জন্য শুভেচ্ছা শোনো" />
        </motion.div>

        <motion.button
          type="button"
          onClick={scrollToGallery}
          initial={reducedMotion ? false : {opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.7, delay: 1.45}}
          className="mt-14 inline-flex min-h-[44px] flex-col items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#f8c8dc]/80 uppercase transition-colors hover:text-[#fff8f0]"
        >
          <span>{birthdayContent.reveal.scrollPrompt}</span>
          <ChevronDown aria-hidden="true" className="animate-scroll-cue h-4 w-4 text-[#e9c46a]" />
        </motion.button>
      </div>
    </section>
  );
}

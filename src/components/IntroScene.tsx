import {AnimatePresence, motion} from 'framer-motion';
import {Sparkles} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {birthdayContent} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';
import {ParticleField} from './ParticleField';

interface IntroSceneProps {
  onOpenComplete: () => void;
  onUserInteract: () => void;
}

export function IntroScene({onOpenComplete, onUserInteract}: IntroSceneProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'burst'>('sealed');
  const reducedMotion = useReducedMotion();

  const handleOpen = useCallback(() => {
    if (stage !== 'sealed') return;
    soundEngine.unlock();
    soundEngine.playEnvelopeOpen();
    onUserInteract();
    voiceNarrator.playOnce('intro');
    window.setTimeout(() => {
      voiceNarrator.preload(['gallery']);
    }, 3500);

    if (reducedMotion) {
      onOpenComplete();
      return;
    }

    setStage('opening');
    window.setTimeout(() => setStage('burst'), 680);
    window.setTimeout(() => onOpenComplete(), 1320);
  }, [stage, reducedMotion, onOpenComplete, onUserInteract]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === 'Enter' || event.key === ' ') && document.activeElement === document.body) {
        event.preventDefault();
        handleOpen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleOpen]);

  const isOpened = stage === 'opening' || stage === 'burst';

  return (
    <motion.section
      key="intro-scene"
      initial={{opacity: 1}}
      exit={{opacity: 0, scale: 1.04}}
      transition={{duration: reducedMotion ? 0.15 : 0.75, ease: [0.22, 1, 0.36, 1]}}
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#150c20] via-[#21152e] to-[#2c1936] px-6 py-12"
      aria-label="Birthday surprise introduction"
    >
      {/* Ambient layered twilight gradients */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -top-32 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full blur-3xl sm:h-[44rem] sm:w-[44rem]"
        style={{
          background:
            'radial-gradient(circle, rgba(248,200,220,0.22) 0%, rgba(200,182,255,0.14) 42%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-aurora-delay pointer-events-none absolute -right-24 -bottom-24 h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(233,196,106,0.18) 0%, transparent 70%)',
        }}
      />

      <ParticleField density={68} />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        {/* Heading above the envelope */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 18}}
          animate={{opacity: isOpened ? 0.18 : 1, y: isOpened ? -16 : 0}}
          transition={{duration: 0.7, ease: [0.22, 1, 0.36, 1]}}
          className="mb-10 sm:mb-12"
        >
          <p className="font-editorial text-lg italic tracking-wide text-[#f8c8dc]/90 sm:text-xl">
            For {birthdayContent.recipient.name}
          </p>
          <h1 className="balance-text mt-3 font-display text-4xl font-medium tracking-tight text-[#fff8f0] sm:text-6xl">
            {birthdayContent.intro.greeting}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#fff8f0]/75 sm:text-base">
            {birthdayContent.intro.subheading}
          </p>
        </motion.div>

        {/* Interactive 3D Envelope */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={isOpened}
          aria-label="Open the birthday envelope"
          initial={reducedMotion ? false : {opacity: 0, y: 24, scale: 0.96}}
          animate={{
            opacity: 1,
            y: isOpened ? 10 : 0,
            scale: stage === 'burst' ? 1.08 : 1,
          }}
          whileHover={isOpened || reducedMotion ? undefined : {y: -6, scale: 1.02}}
          whileTap={isOpened || reducedMotion ? undefined : {scale: 0.97}}
          transition={{duration: 0.6, ease: [0.22, 1, 0.36, 1]}}
          className={`envelope-stage group relative mx-auto mb-10 block h-48 w-[min(86vw,340px)] focus-visible:outline-offset-8 sm:mb-12 sm:h-56 sm:w-[370px] ${
            !isOpened ? 'animate-float-slow' : ''
          }`}
        >
          {/* Soft pedestal halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full blur-2xl transition-opacity duration-700"
            style={{
              background:
                'radial-gradient(circle, rgba(233,196,106,0.28) 0%, rgba(248,200,220,0.16) 50%, transparent 72%)',
              opacity: isOpened ? 1 : 0.65,
            }}
          />

          {/* Envelope base / inner pocket */}
          <div className="relative h-full w-full rounded-xl bg-gradient-to-b from-[#eedfd0] to-[#dfd0c2] shadow-[0_28px_70px_rgba(9,4,16,0.58)]">
            {/* Inner letter card rising out on open */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                y: isOpened ? -96 : 0,
                scale: stage === 'burst' ? 1.04 : 1,
                opacity: stage === 'burst' ? 1 : 0.98,
              }}
              transition={{
                duration: 0.78,
                delay: isOpened ? 0.18 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="paper-texture absolute inset-x-4 top-3 bottom-3 z-10 flex flex-col items-center justify-center rounded-lg border border-[#e9c46a]/45 px-5 shadow-[0_12px_30px_rgba(33,21,46,0.16)]"
            >
              <span className="font-script text-3xl text-[#9b6b7d] sm:text-4xl">
                Happy Birthday
              </span>
              <span className="mt-1 font-display text-sm tracking-[0.22em] text-[#2c1b3d]">
                {birthdayContent.recipient.name.toUpperCase()}
              </span>
              <div className="mt-3 h-px w-12 bg-[#e9c46a]/70" />
            </motion.div>

            {/* Front envelope lower pocket using SVG triangles for crisp edges */}
            <svg
              aria-hidden="true"
              viewBox="0 0 370 224"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-xl"
            >
              <defs>
                <linearGradient id="envLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fdf6ee" />
                  <stop offset="100%" stopColor="#efe2d4" />
                </linearGradient>
                <linearGradient id="envRight" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#faf0e5" />
                  <stop offset="100%" stopColor="#ead9c9" />
                </linearGradient>
                <linearGradient id="envBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#fff9f2" />
                  <stop offset="100%" stopColor="#f0e1d2" />
                </linearGradient>
              </defs>
              <polygon points="0,0 185,124 0,224" fill="url(#envLeft)" />
              <polygon points="370,0 185,124 370,224" fill="url(#envRight)" />
              <polygon points="0,224 185,112 370,224" fill="url(#envBottom)" />
              <line x1="0" y1="224" x2="185" y2="112" stroke="#dcc6b2" strokeWidth="1" />
              <line x1="370" y1="224" x2="185" y2="112" stroke="#dcc6b2" strokeWidth="1" />
            </svg>

            {/* Top flap */}
            <div
              aria-hidden="true"
              className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[56%] ${
                isOpened ? 'open z-0' : 'z-30'
              }`}
            >
              <svg
                viewBox="0 0 370 126"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(33,21,46,0.14)]"
              >
                <defs>
                  <linearGradient id="envFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#fffaf4" />
                    <stop offset="100%" stopColor="#f1e1d4" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 370,0 185,124" fill="url(#envFlap)" />
                <polyline
                  points="0,0 185,124 370,0"
                  fill="none"
                  stroke="#e9c46a"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Wax seal */}
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: isOpened ? 0 : 1,
                scale: isOpened ? 0.65 : 1,
              }}
              transition={{duration: 0.35}}
              className="absolute top-[52%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#f0cf7b] via-[#d9aa4d] to-[#b8862d] shadow-[0_6px_20px_rgba(33,21,46,0.34),inset_0_2px_4px_rgba(255,248,240,0.65)] ring-2 ring-[#fff8f0]/50 transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
            >
              <span className="font-script text-2xl leading-none text-[#21152e] sm:text-3xl">
                {birthdayContent.intro.envelopeSealInitial}
              </span>
            </motion.div>
          </div>

          {/* Radial light burst on reveal */}
          <AnimatePresence>
            {stage === 'burst' && (
              <motion.div
                aria-hidden="true"
                initial={{scale: 0.2, opacity: 0.95}}
                animate={{scale: 6.5, opacity: 0}}
                transition={{duration: 0.9, ease: [0.16, 1, 0.3, 1]}}
                className="pointer-events-none absolute top-1/2 left-1/2 z-50 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,248,240,0.95) 0%, rgba(233,196,106,0.65) 35%, rgba(248,200,220,0.28) 60%, transparent 78%)',
                }}
              />
            )}
          </AnimatePresence>
        </motion.button>

        {/* Primary interactive button */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 16}}
          animate={{opacity: isOpened ? 0 : 1, y: isOpened ? 12 : 0}}
          transition={{duration: 0.55, delay: isOpened ? 0 : 0.2}}
        >
          <button
            type="button"
            onClick={handleOpen}
            disabled={isOpened}
            className="group relative inline-flex min-h-[48px] items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#f8c8dc] via-[#fff2df] to-[#e9c46a] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#21152e] shadow-[0_14px_38px_rgba(233,196,106,0.28)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap sm:text-[15px]"
          >
            <span>{birthdayContent.intro.ctaLabel}</span>
            <Sparkles
              aria-hidden="true"
              className="h-4 w-4 text-[#21152e]/85 transition-transform duration-300 group-hover:rotate-12"
            />
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
}

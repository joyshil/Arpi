import {AnimatePresence, motion} from 'framer-motion';
import {RotateCcw, Sparkles} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {birthdayContent} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';
import {ParticleField} from './ParticleField';
import {VoiceReplayButton} from './VoiceReplayButton';

interface BirthdayCakeProps {
  resetSignal: number;
  onWishMade: () => void;
}

const CANDLE_POSITIONS = [
  {left: '26%', height: 48, smokeDrift: '-10px'},
  {left: '38%', height: 56, smokeDrift: '8px'},
  {left: '50%', height: 64, smokeDrift: '-6px'},
  {left: '62%', height: 56, smokeDrift: '12px'},
  {left: '74%', height: 48, smokeDrift: '-8px'},
];

export function BirthdayCake({resetSignal, onWishMade}: BirthdayCakeProps) {
  const {
    chapterLabel,
    heading,
    instruction,
    wishButtonLabel,
    relightButtonLabel,
    wishMessage,
    wishSubMessage,
  } = birthdayContent.cake;

  const [litMask, setLitMask] = useState<boolean[]>(() => CANDLE_POSITIONS.map(() => true));
  const [phase, setPhase] = useState<'lit' | 'blowing' | 'wished'>('lit');
  const [smokeKeys, setSmokeKeys] = useState<number[]>(() => CANDLE_POSITIONS.map(() => 0));
  const timersRef = useRef<number[]>([]);
  const reducedMotion = useReducedMotion();

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setLitMask(CANDLE_POSITIONS.map(() => true));
    setPhase('lit');
  }, [resetSignal]);

  useEffect(() => () => clearTimers(), []);

  const handleMakeWish = () => {
    if (phase !== 'lit') return;
    soundEngine.unlock();

    if (reducedMotion) {
      soundEngine.playCandleBlow();
      soundEngine.playWishGranted();
      setLitMask(CANDLE_POSITIONS.map(() => false));
      setPhase('wished');
      onWishMade();
      return;
    }

    setPhase('blowing');
    const order = [0, 4, 1, 3, 2];

    order.forEach((candleIdx, step) => {
      const id = window.setTimeout(() => {
        soundEngine.playCandleBlow();
        setLitMask((prev) => {
          const next = [...prev];
          next[candleIdx] = false;
          return next;
        });
        setSmokeKeys((prev) => {
          const next = [...prev];
          next[candleIdx] += 1;
          return next;
        });
      }, step * 115);
      timersRef.current.push(id);
    });

    const finalId = window.setTimeout(() => {
      soundEngine.playWishGranted();
      voiceNarrator.play('wish');
      setPhase('wished');
      onWishMade();
    }, order.length * 115 + 220);
    timersRef.current.push(finalId);
  };

  const handleRelight = () => {
    soundEngine.unlock();
    soundEngine.playCandleRelight();
    clearTimers();
    setLitMask(CANDLE_POSITIONS.map(() => true));
    setPhase('lit');
  };

  const anyLit = litMask.some(Boolean);

  return (
    <section
      id="wish"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1a0f26] via-[#21152e] to-[#281834] px-6 py-24 sm:py-32"
      aria-labelledby="wish-heading"
    >
      {/* Dynamic candlelight room glow */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: anyLit ? 1 : 0.35,
          scale: anyLit ? 1 : 0.85,
        }}
        transition={{duration: 1.1, ease: [0.22, 1, 0.36, 1]}}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[42rem] sm:w-[42rem]"
        style={{
          background:
            'radial-gradient(circle, rgba(233,196,106,0.24) 0%, rgba(248,200,220,0.12) 45%, transparent 74%)',
        }}
      />

      <ParticleField density={54} />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
          {chapterLabel}
        </p>
        <h2
          id="wish-heading"
          className="balance-text mt-3 font-display text-3xl font-medium tracking-tight text-[#fff8f0] sm:text-5xl"
        >
          {heading}
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#fff8f0]/74 sm:text-base">
          {instruction}
        </p>
        <div className="mt-2">
          <VoiceReplayButton sceneKey="cake" label="কথাটা শোনো" />
        </div>

        {/* Artisan tiered cake illustration */}
        <div className="relative mt-16 mb-10 flex w-full max-w-[320px] flex-col items-center sm:mt-20 sm:max-w-[360px]">
          {/* Candles stage positioned directly above the top tier */}
          <div className="relative z-20 -mb-[2px] h-[94px] w-[72%]">
            {CANDLE_POSITIONS.map((candle, index) => {
              const isLit = litMask[index];
              const smokeKey = smokeKeys[index];

              return (
                <div
                  key={index}
                  style={{left: candle.left, height: `${candle.height}px`}}
                  className="absolute bottom-0 w-3 -translate-x-1/2"
                >
                  {/* Animated candle glow */}
                  {isLit && (
                    <div
                      aria-hidden="true"
                      className="animate-flame-glow pointer-events-none absolute -top-9 left-1/2 h-14 w-14 rounded-full blur-lg"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255,220,130,0.85) 0%, rgba(233,196,106,0.3) 50%, transparent 75%)',
                      }}
                    />
                  )}

                  {/* Candle flame */}
                  <AnimatePresence>
                    {isLit && (
                      <motion.div
                        aria-hidden="true"
                        initial={{opacity: 0, scale: 0.4}}
                        animate={{opacity: 1, scale: 1}}
                        exit={{opacity: 0, scale: 0.15, y: -12}}
                        transition={{duration: 0.25}}
                        className="animate-flame pointer-events-none absolute -top-[27px] left-1/2 h-[24px] w-[12px]"
                      >
                        <div className="h-full w-full rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-[#e98e3a] via-[#f9d678] to-[#fffdf5] shadow-[0_0_16px_rgba(249,214,120,0.9)]" />
                        <div className="absolute bottom-[3px] left-1/2 h-[10px] w-[5px] -translate-x-1/2 rounded-full bg-[#fffaf0]" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Smoke wisp after blowing out */}
                  {!isLit && smokeKey > 0 && !reducedMotion && (
                    <span
                      key={smokeKey}
                      aria-hidden="true"
                      style={{'--drift-x': candle.smokeDrift} as React.CSSProperties}
                      className="animate-smoke pointer-events-none absolute -top-3 left-1/2 h-3.5 w-3.5 rounded-full bg-[#fff8f0]/45 blur-[4px]"
                    />
                  )}

                  {/* Wick */}
                  <div
                    aria-hidden="true"
                    className="mx-auto -mt-[4px] h-[6px] w-[1.5px] rounded-full bg-[#2a1c2e]"
                  />

                  {/* Ivory taper candle shaft with subtle diagonal gold stripe */}
                  <div
                    className="h-full w-full rounded-t-[3px] shadow-[inset_-2px_0_4px_rgba(120,86,60,0.2)]"
                    style={{
                      background:
                        'repeating-linear-gradient(135deg, #fffaf2 0px, #fffaf2 6px, #f6e0e8 6px, #f6e0e8 8.5px)',
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Two-tier patisserie SVG cake */}
          <svg
            viewBox="0 0 360 225"
            className="relative z-10 w-full drop-shadow-[0_28px_46px_rgba(7,2,14,0.55)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="topTierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#efe1d3" />
                <stop offset="28%" stopColor="#fffaf3" />
                <stop offset="72%" stopColor="#fff4ea" />
                <stop offset="100%" stopColor="#e8d4c4" />
              </linearGradient>
              <linearGradient id="bottomTierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e8c8d8" />
                <stop offset="30%" stopColor="#fbe3ee" />
                <stop offset="75%" stopColor="#f5d2e3" />
                <stop offset="100%" stopColor="#dcb4c9" />
              </linearGradient>
              <linearGradient id="goldGlaze" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f7e3a5" />
                <stop offset="50%" stopColor="#e9c46a" />
                <stop offset="100%" stopColor="#c99b3d" />
              </linearGradient>
              <linearGradient id="plateGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#dfd3c7" />
                <stop offset="50%" stopColor="#fffaf4" />
                <stop offset="100%" stopColor="#d8cabd" />
              </linearGradient>
            </defs>

            {/* Top tier */}
            <rect x="86" y="18" width="188" height="78" rx="12" fill="url(#topTierGrad)" />
            <ellipse cx="180" cy="18" rx="94" ry="12" fill="#fffaf4" />

            {/* Champagne gold drip on top tier */}
            <path
              d="M86 24 C98 24, 102 44, 110 44 C118 44, 120 28, 130 28 C140 28, 144 54, 152 54 C160 54, 162 32, 174 32 C186 32, 188 49, 198 49 C208 49, 210 30, 222 30 C234 30, 236 52, 245 52 C254 52, 256 28, 274 24 L274 18 C274 11, 232 6, 180 6 C128 6, 86 11, 86 18 Z"
              fill="url(#goldGlaze)"
              opacity="0.92"
            />

            {/* Delicate sugar pearls at top tier base */}
            {Array.from({length: 13}).map((_, i) => (
              <circle
                key={`tp-${i}`}
                cx={92 + i * 14.6}
                cy="95"
                r="4"
                fill="#fff9f1"
                stroke="#e9c46a"
                strokeWidth="0.6"
              />
            ))}

            {/* Bottom tier */}
            <rect x="44" y="96" width="272" height="86" rx="14" fill="url(#bottomTierGrad)" />
            <ellipse cx="180" cy="96" rx="136" ry="11" fill="#fff0f6" opacity="0.7" />

            {/* Subtle cream ribbon band */}
            <rect x="44" y="138" width="272" height="12" fill="#fff8f0" opacity="0.55" />
            <line x1="44" y1="138" x2="316" y2="138" stroke="#e9c46a" strokeOpacity="0.65" strokeWidth="1" />
            <line x1="44" y1="150" x2="316" y2="150" stroke="#e9c46a" strokeOpacity="0.65" strokeWidth="1" />

            {/* Tiny gold botanical dots around bottom ribbon */}
            {[92, 136, 180, 224, 268].map((cx) => (
              <circle key={`dot-${cx}`} cx={cx} cy="144" r="2.6" fill="#e9c46a" />
            ))}

            {/* Bottom pearl border */}
            {Array.from({length: 17}).map((_, i) => (
              <circle
                key={`bp-${i}`}
                cx={52 + i * 16}
                cy="181"
                r="4.4"
                fill="#fff8f0"
                stroke="#e9c46a"
                strokeWidth="0.6"
              />
            ))}

            {/* Ceramic cake stand */}
            <ellipse cx="180" cy="186" rx="166" ry="14" fill="url(#plateGrad)" />
            <ellipse cx="180" cy="184" rx="154" ry="9" fill="none" stroke="#e9c46a" strokeOpacity="0.45" strokeWidth="1" />
            <path d="M150 198 L210 198 L220 218 L140 218 Z" fill="url(#plateGrad)" opacity="0.92" />
            <ellipse cx="180" cy="218" rx="48" ry="5" fill="#d9c9b8" />
          </svg>
        </div>

        {/* Action button & wish reveal message */}
        <div className="min-h-[116px] w-full max-w-md">
          <AnimatePresence mode="wait">
            {phase !== 'wished' ? (
              <motion.div
                key="wish-button-wrap"
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -10}}
                transition={{duration: 0.3}}
                className="flex justify-center"
              >
                <button
                  type="button"
                  onClick={handleMakeWish}
                  disabled={phase === 'blowing'}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#f8c8dc] via-[#fff2df] to-[#e9c46a] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#21152e] shadow-[0_14px_38px_rgba(233,196,106,0.28)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] disabled:opacity-75 whitespace-nowrap sm:text-[15px]"
                >
                  <Sparkles aria-hidden="true" className="h-4 w-4 text-[#21152e]" />
                  <span>{wishButtonLabel}</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="wish-revealed"
                initial={reducedMotion ? {opacity: 0} : {opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -10}}
                transition={{duration: 0.7, ease: [0.22, 1, 0.36, 1]}}
                className="flex flex-col items-center"
              >
                <p className="balance-text font-editorial text-2xl italic text-[#f8c8dc] sm:text-3xl">
                  {wishMessage}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#fff8f0]/75">
                  {wishSubMessage}
                </p>
                <button
                  type="button"
                  onClick={handleRelight}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#e9c46a]/85 uppercase transition-colors hover:text-[#fff8f0]"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{relightButtonLabel}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

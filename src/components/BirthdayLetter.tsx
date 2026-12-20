import {AnimatePresence, motion} from 'framer-motion';
import {MailOpen} from 'lucide-react';
import {useEffect, useState} from 'react';
import {birthdayContent} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';
import {VoiceReplayButton} from './VoiceReplayButton';

interface BirthdayLetterProps {
  resetSignal: number;
}

export function BirthdayLetter({resetSignal}: BirthdayLetterProps) {
  const {chapterLabel, heading, openSealLabel, salutation, paragraphs, closing, signature} =
    birthdayContent.letter;
  const [isUnfolded, setIsUnfolded] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setIsUnfolded(false);
  }, [resetSignal]);

  return (
    <section
      id="letter"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#281834] via-[#21152e] to-[#190f24] px-5 py-24 sm:px-8 sm:py-32"
      aria-labelledby="letter-heading"
    >
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.7}}
          className="mb-12 text-center sm:mb-16"
        >
          <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
            {chapterLabel}
          </p>
          <h2
            id="letter-heading"
            className="balance-text mt-3 font-display text-3xl font-medium tracking-tight text-[#fff8f0] sm:text-5xl"
          >
            {heading}
          </h2>
        </motion.div>

        {/* Fine ivory stationery letter */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 28}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.8, ease: [0.22, 1, 0.36, 1]}}
          className="paper-texture relative mx-auto overflow-hidden rounded-2xl p-8 text-[#281a36] shadow-[0_32px_90px_rgba(7,2,14,0.52)] sm:rounded-3xl sm:p-14"
        >
          {/* Delicate inner stationery border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-[#b88f5b]/22 sm:inset-5 sm:rounded-2xl"
          />

          {/* Top subtle botanical ornament */}
          <div className="relative z-10 flex justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 20"
              className="h-5 w-28 text-[#b88f5b]/60"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <line x1="0" y1="10" x2="42" y2="10" />
              <path d="M60 3C60 8 56 10 52 10C56 10 60 12 60 17C60 12 64 10 68 10C64 10 60 8 60 3Z" />
              <line x1="78" y1="10" x2="120" y2="10" />
            </svg>
          </div>

          <AnimatePresence mode="wait">
            {!isUnfolded ? (
              <motion.div
                key="sealed-letter"
                initial={{opacity: 1}}
                exit={{opacity: 0, scale: 0.96}}
                transition={{duration: 0.32}}
                className="relative z-10 flex flex-col items-center py-12 text-center sm:py-16"
              >
                <p className="font-script text-4xl text-[#7a4f66] sm:text-5xl">
                  For {birthdayContent.recipient.name}
                </p>
                <p className="mt-3 max-w-xs font-editorial text-lg text-[#4c3756]/80">
                  A few quiet words saved just for today.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playLetterUnfold();
                    voiceNarrator.playOnce('letter');
                    setIsUnfolded(true);
                  }}
                  className="mt-9 inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#21152e] px-7 py-3 text-sm font-medium tracking-wide text-[#fff8f0] shadow-[0_12px_28px_rgba(33,21,46,0.22)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
                >
                  <MailOpen aria-hidden="true" className="h-4 w-4 text-[#e9c46a]" />
                  <span>{openSealLabel}</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="unfolded-letter"
                initial={reducedMotion ? {opacity: 1} : {opacity: 0}}
                animate={{opacity: 1}}
                transition={{duration: 0.5}}
                className="relative z-10 mt-8 sm:mt-10"
              >
                <motion.p
                  initial={reducedMotion ? false : {opacity: 0, y: 12}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.65, delay: 0.08}}
                  className="font-editorial text-2xl font-medium italic text-[#3a2548] sm:text-3xl"
                >
                  {salutation}
                </motion.p>

                <div className="mt-6 space-y-5 font-editorial text-[1.22rem] leading-[1.78] text-[#2e1e3a]/90 sm:text-[1.32rem]">
                  {paragraphs.map((paragraph, index) => (
                    <motion.p
                      key={index}
                      initial={reducedMotion ? false : {opacity: 0, y: 14}}
                      animate={{opacity: 1, y: 0}}
                      transition={{
                        duration: 0.72,
                        delay: reducedMotion ? 0 : 0.35 + index * 0.38,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {paragraph}
                    </motion.p>
                  ))}
                </div>

                <motion.div
                  initial={reducedMotion ? false : {opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  transition={{
                    duration: 0.75,
                    delay: reducedMotion ? 0 : 0.35 + paragraphs.length * 0.38,
                  }}
                  className="mt-10 pt-2"
                >
                  <p className="font-display text-xl font-medium text-[#281a36] sm:text-2xl">
                    {closing}
                  </p>
                  <p className="mt-3 font-script text-4xl text-[#7a4f66] sm:text-[2.65rem]">
                    {signature}
                  </p>
                  <div className="mt-6">
                    <VoiceReplayButton sceneKey="letter" label="চিঠিটা শোনো" variant="ivory" />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

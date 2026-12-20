import {AnimatePresence, motion} from 'framer-motion';

interface VoiceCaptionProps {
  warningMessage: string | null;
  warningKey: number;
}

/**
 * Displays ONLY the playful funny Bengali reminder toast when Arpita tries to
 * scroll before the current voice message finishes. No spoken subtitle text is
 * shown at the bottom of the screen.
 */
export function VoiceCaption({warningMessage, warningKey}: VoiceCaptionProps) {
  return (
    <div className="pointer-events-none fixed right-4 bottom-5 left-4 z-40 flex justify-center pb-safe sm:bottom-7">
      <AnimatePresence>
        {warningMessage && (
          <motion.div
            key={warningKey}
            initial={{opacity: 0, y: 14, scale: 0.94}}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              x: [0, -6, 6, -4, 4, 0],
            }}
            exit={{opacity: 0, y: 8, scale: 0.95}}
            transition={{
              opacity: {duration: 0.22},
              y: {duration: 0.28},
              scale: {duration: 0.28},
              x: {duration: 0.42},
            }}
            role="alert"
            style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
            className="max-w-md rounded-full border border-[#e9c46a]/55 bg-[#2a173b]/95 px-5 py-2.5 text-center text-sm font-medium text-[#fff8f0] shadow-[0_14px_40px_rgba(7,2,14,0.65)] backdrop-blur-xl"
          >
            {warningMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

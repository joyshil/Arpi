import {Volume2} from 'lucide-react';
import type {VoiceSceneKey} from '../config/voiceScript';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';

interface VoiceReplayButtonProps {
  sceneKey: VoiceSceneKey;
  label?: string;
  variant?: 'dark' | 'ivory';
  className?: string;
}

export function VoiceReplayButton({
  sceneKey,
  label = 'শোনো',
  variant = 'dark',
  className = '',
}: VoiceReplayButtonProps) {
  const isIvory = variant === 'ivory';

  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.unlock();
        soundEngine.setEnabled(true);
        voiceNarrator.play(sceneKey);
      }}
      aria-label={`Play Bengali birthday message for ${sceneKey}`}
      className={`inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium tracking-wide transition-colors ${
        isIvory
          ? 'text-[#7a4f66] hover:text-[#21152e]'
          : 'text-[#e9c46a]/85 hover:text-[#fff8f0]'
      } ${className}`}
      style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
    >
      <Volume2 aria-hidden="true" className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

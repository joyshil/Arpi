import {AnimatePresence, motion} from 'framer-motion';
import {Film, ImagePlus, Music, RotateCcw, X} from 'lucide-react';
import {useEffect} from 'react';
import {birthdayContent} from '../config/birthdayContent';

export interface MediaOverrides {
  photos: Record<string, string>;
  videos: Record<string, string>;
  music: string | null;
}

interface AssetPreviewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  overrides: MediaOverrides;
  onUploadPhoto: (photoId: string, file: File) => void;
  onUploadVideo: (timelineId: string, file: File) => void;
  onUploadMusic: (file: File) => void;
  onResetAll: () => void;
}

export function AssetPreviewDrawer({
  isOpen,
  onClose,
  overrides,
  onUploadPhoto,
  onUploadVideo,
  onUploadMusic,
  onResetAll,
}: AssetPreviewDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const videoItems = birthdayContent.timeline.items.filter((item) => item.type === 'video');
  const hasAnyOverrides =
    Object.keys(overrides.photos).length > 0 ||
    Object.keys(overrides.videos).length > 0 ||
    Boolean(overrides.music);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customizer-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={onClose}
            className="absolute inset-0 bg-[#0d0615]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{x: '100%'}}
            animate={{x: 0}}
            exit={{x: '100%'}}
            transition={{duration: 0.36, ease: [0.22, 1, 0.36, 1]}}
            className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[#fff8f0]/12 bg-[#1c1228] text-[#fff8f0] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#fff8f0]/10 px-6 py-5">
              <div>
                <h2 id="customizer-title" className="font-display text-xl font-medium">
                  Personalize Media
                </h2>
                <p className="mt-1 text-xs text-[#fff8f0]/60">
                  Preview authentic photos, clips, or music directly in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close personalization drawer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#fff8f0]/15 text-[#fff8f0]/80 transition-colors hover:bg-[#fff8f0]/10 hover:text-[#fff8f0]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
              {/* Info banner */}
              <div className="rounded-xl bg-[#fff8f0]/5 p-4 text-xs leading-relaxed text-[#fff8f0]/74">
                Files selected here preview immediately in this browser session. To save them
                permanently, copy them into <code className="text-[#e9c46a]">/public/assets/</code>{' '}
                and update captions inside{' '}
                <code className="text-[#e9c46a]">src/config/birthdayContent.ts</code>.
              </div>

              {/* Photos */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#e9c46a] uppercase">
                  <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Photographs</span>
                </div>
                <div className="space-y-2.5">
                  {birthdayContent.gallery.photos.map((photo, index) => {
                    const isLoaded = Boolean(overrides.photos[photo.id]);
                    return (
                      <label
                        key={photo.id}
                        className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#fff8f0]/10 bg-[#fff8f0]/[0.03] px-4 py-2.5 transition-colors hover:border-[#e9c46a]/45 hover:bg-[#fff8f0]/[0.06]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#fff8f0]">
                            Portrait 0{index + 1}
                          </p>
                          <p className="truncate text-[11px] text-[#fff8f0]/50">
                            {isLoaded ? 'Custom photo active' : photo.src.split('/').pop()}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#f8c8dc]">
                          {isLoaded ? 'Replace' : 'Choose'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadPhoto(photo.id, file);
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Videos */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#e9c46a] uppercase">
                  <Film aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Video Clips</span>
                </div>
                <div className="space-y-2.5">
                  {videoItems.map((item) => {
                    const isLoaded = Boolean(overrides.videos[item.id]);
                    return (
                      <label
                        key={item.id}
                        className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#fff8f0]/10 bg-[#fff8f0]/[0.03] px-4 py-2.5 transition-colors hover:border-[#e9c46a]/45 hover:bg-[#fff8f0]/[0.06]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#fff8f0]">{item.title}</p>
                          <p className="truncate text-[11px] text-[#fff8f0]/50">
                            {isLoaded ? 'Custom clip active' : item.src.split('/').pop()}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#f8c8dc]">
                          {isLoaded ? 'Replace' : 'Choose'}
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadVideo(item.id, file);
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Music */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#e9c46a] uppercase">
                  <Music aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Background Music</span>
                </div>
                <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#fff8f0]/10 bg-[#fff8f0]/[0.03] px-4 py-2.5 transition-colors hover:border-[#e9c46a]/45 hover:bg-[#fff8f0]/[0.06]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#fff8f0]">
                      Instrumental MP3 Track
                    </p>
                    <p className="truncate text-[11px] text-[#fff8f0]/50">
                      {overrides.music ? 'Custom audio active' : 'background-music.mp3'}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-[#f8c8dc]">
                    {overrides.music ? 'Replace' : 'Choose'}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadMusic(file);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#fff8f0]/10 px-6 py-4 pb-safe">
              <button
                type="button"
                disabled={!hasAnyOverrides}
                onClick={onResetAll}
                className="inline-flex min-h-[40px] items-center gap-2 text-xs text-[#fff8f0]/65 transition-colors hover:text-[#fff8f0] disabled:opacity-35"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Clear previews</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full bg-[#e9c46a] px-5 text-xs font-semibold text-[#21152e] transition-transform active:scale-95"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

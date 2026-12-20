import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Pause, Play, Volume2, VolumeX} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {birthdayContent, type TimelineItem} from '../config/birthdayContent';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {MediaFrame} from './MediaFrame';
import {VoiceReplayButton} from './VoiceReplayButton';

gsap.registerPlugin(ScrollTrigger);

interface MemoryTimelineProps {
  resolveTimelineSrc: (item: TimelineItem) => string;
  resolvePosterSrc: (item: TimelineItem) => string;
}

/**
 * Dreamy ambient motion clip rendered with smooth CSS Ken Burns animation
 * and drifting golden canvas bokeh whenever a custom MP4 hasn't been added yet.
 * Seamlessly hands over to real HTML5 <video> as soon as an MP4 is supplied.
 */
function AmbientMotionClip({
  poster,
  title,
  alt,
  variant = 0,
  objectPositionClass = 'object-[50%_30%]',
}: {
  poster: string;
  title: string;
  alt: string;
  variant?: number;
  objectPositionClass?: string;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width || 400;
    const height = rect.height || 300;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const orbs = Array.from({length: 22}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 8 + 2.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.45 + 0.12),
      alpha: Math.random() * 0.38 + 0.12,
      color: Math.random() > 0.45 ? '#f5df9c' : '#f8c8dc',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -20) orb.y = height + 20;
        if (orb.x < -20) orb.x = width + 20;
        if (orb.x > width + 20) orb.x = -20;

        ctx.globalAlpha = orb.alpha;
        ctx.fillStyle = orb.color;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, reducedMotion]);

  const togglePlay = () => {
    soundEngine.unlock();
    const next = !isPlaying;
    setIsPlaying(next);
    soundEngine.playVideoToggle(next);
  };

  return (
    <div
      onClick={togglePlay}
      className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#12091c] shadow-[0_24px_60px_rgba(8,3,15,0.44)] ring-1 ring-[#fff8f0]/12 sm:aspect-[16/11]"
    >
      <div
        className="h-full w-full transition-transform duration-[9000ms] ease-in-out"
        style={{
          transform: isPlaying && !reducedMotion
            ? variant % 2 === 0
              ? 'scale(1.16) translate3d(-2%, -2%, 0)'
              : 'scale(1.14) translate3d(2%, -1.5%, 0)'
            : 'scale(1) translate3d(0, 0, 0)',
        }}
      >
        <MediaFrame src={poster} alt={alt} frameLabel={title} imgClassName={objectPositionClass} />
      </div>

      {/* Golden floating bokeh overlay when playing */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
          isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Contrast scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#150c20]/68 via-transparent to-transparent transition-opacity duration-300 ${
          isPlaying ? 'opacity-45 group-hover:opacity-80' : 'opacity-82'
        }`}
      />

      {/* Center Play/Pause trigger */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
        aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
        className={`absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#fff8f0]/30 bg-[#150c20]/55 text-[#fff8f0] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-[#150c20]/75 ${
          isPlaying ? 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100' : 'opacity-100'
        }`}
      >
        {isPlaying ? (
          <Pause aria-hidden="true" className="h-5 w-5" />
        ) : (
          <Play aria-hidden="true" className="ml-0.5 h-5 w-5" />
        )}
      </button>

      {/* Bottom status label */}
      <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#fff8f0]/90">
          {isPlaying ? 'Playing motion clip' : 'Motion clip'}
        </span>
      </div>
    </div>
  );
}

function TimelineVideo({
  src,
  poster,
  title,
  alt,
  variant,
  objectPositionClass,
}: {
  src: string;
  poster: string;
  title: string;
  alt: string;
  variant: number;
  objectPositionClass?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    setIsPlaying(false);
  }, [src]);

  const togglePlay = () => {
    soundEngine.unlock();
    const video = videoRef.current;
    if (!video || hasError) return;
    if (video.paused) {
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          soundEngine.playVideoToggle(true);
        })
        .catch(() => setHasError(true));
    } else {
      video.pause();
      setIsPlaying(false);
      soundEngine.playVideoToggle(false);
    }
  };

  const toggleMute = (event: React.MouseEvent) => {
    event.stopPropagation();
    soundEngine.unlock();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    soundEngine.playButtonTap();
  };

  if (!src || hasError) {
    return (
      <AmbientMotionClip
        poster={poster}
        title={title}
        alt={alt}
        variant={variant}
        objectPositionClass={objectPositionClass}
      />
    );
  }

  return (
    <div
      onClick={togglePlay}
      className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#12091c] shadow-[0_24px_60px_rgba(8,3,15,0.44)] ring-1 ring-[#fff8f0]/12 sm:aspect-[16/11]"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        muted={isMuted}
        playsInline
        preload="metadata"
        onEnded={() => setIsPlaying(false)}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover"
      />

      {/* Contrast scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#150c20]/70 via-transparent to-transparent transition-opacity duration-300 ${
          isPlaying ? 'opacity-45 group-hover:opacity-85' : 'opacity-80'
        }`}
      />

      {/* Custom play / pause center button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
        aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
        className={`absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#fff8f0]/30 bg-[#150c20]/55 text-[#fff8f0] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-[#150c20]/75 ${
          isPlaying ? 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100' : 'opacity-100'
        }`}
      >
        {isPlaying ? (
          <Pause aria-hidden="true" className="h-5 w-5" />
        ) : (
          <Play aria-hidden="true" className="ml-0.5 h-5 w-5" />
        )}
      </button>

      {/* Bottom control bar */}
      <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#fff8f0]/88">
          {isPlaying ? 'Playing' : 'Video clip'}
        </span>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#fff8f0]/20 bg-[#150c20]/60 text-[#fff8f0] backdrop-blur-md transition-colors hover:bg-[#150c20]/85"
        >
          {isMuted ? (
            <VolumeX aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Volume2 aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export function MemoryTimeline({resolveTimelineSrc, resolvePosterSrc}: MemoryTimelineProps) {
  const {chapterLabel, heading, subheading, items} = birthdayContent.timeline;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const nodes = gsap.utils.toArray<HTMLElement>('.timeline-entry');
      nodes.forEach((node, idx) => {
        gsap.fromTo(
          node,
          {opacity: 0, x: idx % 2 === 0 ? -42 : 42, y: 24},
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="memories"
      ref={containerRef}
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#190f24] via-[#21152e] to-[#1a0f26] px-5 py-24 sm:px-8 sm:py-32"
      aria-labelledby="timeline-heading"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-16 max-w-xl sm:mb-24 md:mx-auto md:text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
            {chapterLabel}
          </p>
          <h2
            id="timeline-heading"
            className="balance-text mt-3 font-display text-3xl font-medium tracking-tight text-[#fff8f0] sm:text-5xl"
          >
            {heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#fff8f0]/70 sm:text-base">
            {subheading}
          </p>
          <div className="mt-4 flex md:justify-center">
            <VoiceReplayButton sceneKey="memories" label="কথাটা শোনো" />
          </div>
        </div>

        <div className="relative">
          {/* Vertical hairline track */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 left-[11px] w-px bg-gradient-to-b from-transparent via-[#e9c46a]/38 to-transparent md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-16 sm:space-y-24">
            {items.map((item, index) => {
              const isEven = index % 2 === 0;
              const src = resolveTimelineSrc(item);
              const poster = resolvePosterSrc(item);

              return (
                <article
                  key={item.id}
                  className="timeline-entry relative grid grid-cols-1 gap-6 pl-10 md:grid-cols-2 md:items-center md:gap-14 md:pl-0"
                >
                  {/* Timeline ornament diamond */}
                  <div
                    aria-hidden="true"
                    className="absolute top-3 left-[6px] h-[11px] w-[11px] rotate-45 border border-[#e9c46a] bg-[#21152e] shadow-[0_0_12px_rgba(233,196,106,0.45)] md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                  />

                  {/* Media column */}
                  <div className={isEven ? 'md:order-1 md:pr-4' : 'md:order-2 md:pl-4'}>
                    {item.type === 'video' ? (
                      <TimelineVideo
                        src={src}
                        poster={poster}
                        title={item.title}
                        alt={item.alt}
                        variant={index}
                        objectPositionClass={item.objectPositionClass ?? 'object-[50%_30%]'}
                      />
                    ) : (
                      <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(8,3,15,0.44)] ring-1 ring-[#fff8f0]/12 sm:aspect-[4/3]">
                        <MediaFrame
                          src={src}
                          alt={item.alt}
                          frameLabel={item.title}
                          note={`Frame 0${index + 1}`}
                          imgClassName={item.objectPositionClass ?? 'object-[50%_30%]'}
                        />
                      </div>
                    )}
                  </div>

                  {/* Story copy column */}
                  <div
                    className={`flex flex-col ${
                      isEven
                        ? 'md:order-2 md:items-start md:pl-4 md:text-left'
                        : 'md:order-1 md:items-end md:pr-4 md:text-right'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-[#e9c46a]/80">
                      <span className="tabular-nums">0{index + 1}</span>
                      {item.date && item.date.trim().length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                        </>
                      )}
                    </div>
                    <h3 className="balance-text mt-3 font-display text-2xl font-medium text-[#fff8f0] sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#fff8f0]/72 sm:text-base">
                      {item.caption}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

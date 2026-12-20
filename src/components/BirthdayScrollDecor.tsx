import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Dreamy, editorial four-sided birthday scroll choreography.
 *
 * Floating translucent blush/lavender/gold balloons rise from the bottom,
 * silk streamers & celestial stars glide in from left and right margins,
 * bunting peeks from the top corners, and a sleek golden progress ribbon
 * fills across the very top as Arpita scrolls through her birthday story.
 */
export function BirthdayScrollDecor() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // Top golden-blush scroll progress bar
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }

      // Balloons rising smoothly from bottom corners
      gsap.to('.bday-balloon-left', {
        yPercent: -115,
        rotation: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

      gsap.to('.bday-balloon-right', {
        yPercent: -135,
        rotation: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
        },
      });

      gsap.to('.bday-balloon-mid', {
        yPercent: -165,
        rotation: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
        },
      });

      // Left & right silk confetti streamers gliding gently inward & rotating
      gsap.fromTo(
        '.bday-ribbon-left',
        {x: -36, rotation: -18, y: 0},
        {
          x: 18,
          rotation: 24,
          y: 120,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.bday-ribbon-right',
        {x: 36, rotation: 16, y: 0},
        {
          x: -18,
          rotation: -26,
          y: 140,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.75,
          },
        }
      );

      // Four-point golden star sparkles drifting diagonally
      gsap.to('.bday-star-a', {
        y: -140,
        x: 24,
        rotation: 180,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });

      gsap.to('.bday-star-b', {
        y: 160,
        x: -28,
        rotation: -160,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });

      // Floating rose petals sweeping gently across margins
      gsap.to('.bday-petal-1', {
        y: 260,
        x: 42,
        rotation: 210,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.85,
        },
      });

      gsap.to('.bday-petal-2', {
        y: 290,
        x: -44,
        rotation: -190,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Top golden-blush scroll progress ribbon */}
      <div className="fixed top-0 right-0 left-0 h-[3px] bg-[#fff8f0]/5">
        <div
          ref={progressRef}
          style={{transformOrigin: 'left center', transform: 'scaleX(0)'}}
          className="h-full w-full bg-gradient-to-r from-[#f8c8dc] via-[#e9c46a] to-[#c8b6ff]"
        />
      </div>

      {/* Top-left delicate golden birthday bunting arc */}
      <svg
        viewBox="0 0 220 90"
        className="absolute -top-2 -left-4 hidden h-20 w-48 opacity-45 sm:block"
        fill="none"
      >
        <path
          d="M-10 8 Q 95 72 215 10"
          stroke="#e9c46a"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <polygon points="18,22 36,30 22,52" fill="#f8c8dc" fillOpacity="0.45" />
        <polygon points="56,37 78,41 64,66" fill="#e9c46a" fillOpacity="0.42" />
        <polygon points="100,44 122,42 112,68" fill="#c8b6ff" fillOpacity="0.42" />
        <polygon points="145,38 166,31 160,57" fill="#fff8f0" fillOpacity="0.32" />
        <polygon points="184,25 202,16 200,42" fill="#f8c8dc" fillOpacity="0.4" />
      </svg>

      {/* Top-right delicate lavender/gold bunting accent */}
      <svg
        viewBox="0 0 220 90"
        className="absolute -top-2 -right-4 hidden h-20 w-48 -scale-x-100 opacity-38 sm:block"
        fill="none"
      >
        <path
          d="M-10 8 Q 95 72 215 10"
          stroke="#e9c46a"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
        <polygon points="18,22 36,30 22,52" fill="#c8b6ff" fillOpacity="0.4" />
        <polygon points="56,37 78,41 64,66" fill="#f8c8dc" fillOpacity="0.42" />
        <polygon points="100,44 122,42 112,68" fill="#e9c46a" fillOpacity="0.42" />
        <polygon points="145,38 166,31 160,57" fill="#f8c8dc" fillOpacity="0.38" />
      </svg>

      {/* Left-edge flowing silk confetti streamer */}
      <svg
        viewBox="0 0 48 160"
        className="bday-ribbon-left absolute top-[26%] -left-1 h-28 w-10 opacity-55 sm:left-3 sm:h-36 sm:w-12"
        fill="none"
      >
        <path
          d="M20 4 C 42 26, 2 52, 26 78 C 46 100, 10 128, 28 156"
          stroke="url(#ribbonGoldL)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="ribbonGoldL" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8c8dc" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#e9c46a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#c8b6ff" stopOpacity="0.6" />
          </linearGradient>
        </defs>
      </svg>

      {/* Right-edge flowing silk confetti streamer */}
      <svg
        viewBox="0 0 48 160"
        className="bday-ribbon-right absolute top-[38%] -right-1 h-28 w-10 opacity-55 sm:right-3 sm:h-36 sm:w-12"
        fill="none"
      >
        <path
          d="M28 4 C 6 26, 44 52, 20 78 C 2 102, 38 128, 18 156"
          stroke="url(#ribbonGoldR)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="ribbonGoldR" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8b6ff" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#f8c8dc" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#e9c46a" stopOpacity="0.9" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating four-point stars on both margins */}
      <svg
        viewBox="0 0 40 40"
        className="bday-star-a absolute top-[58%] left-3 h-7 w-7 text-[#e9c46a]/65 sm:left-8 sm:h-9 sm:w-9"
        fill="currentColor"
      >
        <path d="M20 2 C20 12 28 20 38 20 C28 20 20 28 20 38 C20 28 12 20 2 20 C12 20 20 12 20 2 Z" />
      </svg>

      <svg
        viewBox="0 0 40 40"
        className="bday-star-b absolute top-[20%] right-4 h-6 w-6 text-[#f8c8dc]/65 sm:right-10 sm:h-8 sm:w-8"
        fill="currentColor"
      >
        <path d="M20 2 C20 12 28 20 38 20 C28 20 20 28 20 38 C20 28 12 20 2 20 C12 20 20 12 20 2 Z" />
      </svg>

      {/* Drifting delicate blush petals */}
      <svg
        viewBox="0 0 28 28"
        className="bday-petal-1 absolute top-[12%] left-[8%] h-5 w-5 opacity-55"
        fill="#f8c8dc"
      >
        <path d="M14 2 C22 8, 24 20, 14 26 C4 20, 6 8, 14 2 Z" />
      </svg>

      <svg
        viewBox="0 0 28 28"
        className="bday-petal-2 absolute top-[16%] right-[10%] h-4 w-4 opacity-50"
        fill="#e9c46a"
      >
        <path d="M14 2 C22 8, 24 20, 14 26 C4 20, 6 8, 14 2 Z" />
      </svg>

      {/* Translucent celebration balloons rising softly from the bottom corners */}
      <svg
        viewBox="0 0 70 150"
        className="bday-balloon-left absolute -bottom-16 -left-3 h-36 w-16 opacity-50 sm:left-4 sm:h-48 sm:w-22"
        fill="none"
      >
        <defs>
          <radialGradient id="balBlush" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fff8f0" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#f8c8dc" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#c88ca8" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <ellipse cx="35" cy="40" rx="28" ry="34" fill="url(#balBlush)" />
        <polygon points="31,73 39,73 35,79" fill="#f8c8dc" fillOpacity="0.7" />
        <path d="M35 79 Q 24 108 38 148" stroke="#e9c46a" strokeOpacity="0.45" strokeWidth="1" />
      </svg>

      <svg
        viewBox="0 0 70 150"
        className="bday-balloon-right absolute -bottom-24 -right-3 h-40 w-18 opacity-48 sm:right-5 sm:h-52 sm:w-24"
        fill="none"
      >
        <defs>
          <radialGradient id="balGold" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fffdf5" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#e9c46a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#b88d3a" stopOpacity="0.4" />
          </radialGradient>
        </defs>
        <ellipse cx="35" cy="40" rx="28" ry="34" fill="url(#balGold)" />
        <polygon points="31,73 39,73 35,79" fill="#e9c46a" fillOpacity="0.7" />
        <path d="M35 79 Q 46 112 32 148" stroke="#fff8f0" strokeOpacity="0.4" strokeWidth="1" />
      </svg>

      <svg
        viewBox="0 0 60 130"
        className="bday-balloon-mid absolute -bottom-32 left-[12%] hidden h-36 w-16 opacity-38 md:block"
        fill="none"
      >
        <defs>
          <radialGradient id="balLav" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fff8f0" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#c8b6ff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8a74c9" stopOpacity="0.4" />
          </radialGradient>
        </defs>
        <ellipse cx="30" cy="34" rx="24" ry="29" fill="url(#balLav)" />
        <polygon points="26,62 34,62 30,67" fill="#c8b6ff" fillOpacity="0.7" />
        <path d="M30 67 Q 22 96 34 128" stroke="#f8c8dc" strokeOpacity="0.4" strokeWidth="1" />
      </svg>
    </div>
  );
}

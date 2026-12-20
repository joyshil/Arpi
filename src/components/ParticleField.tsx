import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  driftX: number;
  driftY: number;
  color: string;
}

interface ParticleFieldProps {
  density?: number;
  className?: string;
}

const STAR_COLORS = ['#fff8f0', '#f8c8dc', '#e9c46a', '#c8b6ff'];

export function ParticleField({density = 56, className = ''}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let stars: StarParticle[] = [];

    const createStars = () => {
      const isCompact = window.innerWidth < 640;
      const count = isCompact ? Math.round(density * 0.65) : density;
      stars = Array.from({length: count}, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.65 + 0.45,
        baseAlpha: Math.random() * 0.55 + 0.18,
        twinkleSpeed: Math.random() * 0.015 + 0.005,
        twinkleOffset: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.14,
        driftY: -(Math.random() * 0.18 + 0.04),
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    };

    resize();

    let time = 0;
    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (!reducedMotion) {
          s.x += s.driftX;
          s.y += s.driftY;
          if (s.y < -6) s.y = height + 6;
          if (s.x < -6) s.x = width + 6;
          if (s.x > width + 6) s.x = -6;
        }

        const twinkle = reducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(time * s.twinkleSpeed + s.twinkleOffset);
        const alpha = Math.max(0.05, Math.min(0.95, s.baseAlpha * twinkle));

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.radius > 1.35) {
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    const handleResize = () => {
      resize();
      if (reducedMotion) render();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [density, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

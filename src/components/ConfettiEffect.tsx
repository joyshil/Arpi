import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: 'ribbon' | 'circle' | 'diamond';
  wobble: number;
  wobbleSpeed: number;
  life: number;
  maxLife: number;
}

interface ConfettiEffectProps {
  /** Increment this number to trigger a celebratory confetti burst. */
  triggerKey: number;
  intensity?: 'gentle' | 'celebration';
  originY?: number;
}

const PALETTE = ['#e9c46a', '#f8c8dc', '#c8b6ff', '#fff8f0', '#f5df9c', '#e6a4c4'];

export function ConfettiEffect({
  triggerKey,
  intensity = 'celebration',
  originY = 0.42,
}: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const rafRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (triggerKey === 0 || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = width < 640;
    const baseCount = intensity === 'celebration' ? (isMobile ? 65 : 105) : isMobile ? 38 : 60;
    const origins = [
      {x: width * 0.5, y: height * originY},
      {x: width * 0.25, y: height * (originY + 0.08)},
      {x: width * 0.75, y: height * (originY + 0.08)},
    ];

    for (let i = 0; i < baseCount; i++) {
      const origin = origins[i % origins.length];
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = (Math.random() * 8.5 + 4.5) * (isMobile ? 0.85 : 1.05);
      const shapes: ConfettiPiece['shape'][] = ['ribbon', 'ribbon', 'circle', 'diamond'];
      piecesRef.current.push({
        x: origin.x + (Math.random() - 0.5) * 60,
        y: origin.y + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        size: Math.random() * 6 + 4,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        opacity: 1,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.12 + 0.04,
        life: 0,
        maxLife: Math.random() * 110 + 135,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const nextPieces: ConfettiPiece[] = [];

      for (const p of piecesRef.current) {
        p.life += 1;
        p.wobble += p.wobbleSpeed;
        p.vx *= 0.985;
        p.vy = p.vy * 0.992 + 0.16;
        p.x += p.vx + Math.sin(p.wobble) * 0.7;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        const fadeStart = p.maxLife * 0.65;
        if (p.life > fadeStart) {
          p.opacity = Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart));
        }

        if (p.life < p.maxLife && p.y < height + 40 && p.opacity > 0.01) {
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'ribbon') {
            ctx.fillRect(-p.size, -p.size * 0.36, p.size * 2, p.size * 0.72);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.52, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.8);
            ctx.lineTo(p.size * 0.6, 0);
            ctx.lineTo(0, p.size * 0.8);
            ctx.lineTo(-p.size * 0.6, 0);
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();
          nextPieces.push(p);
        }
      }

      piecesRef.current = nextPieces;
      if (nextPieces.length > 0) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafRef.current !== null && piecesRef.current.length === 0) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [triggerKey, intensity, originY, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

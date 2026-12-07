import { useEffect, useRef } from 'react';
import type { AnimationMode, EffectBurstPayload } from '../shared/types.ts';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  shape: 'rect' | 'ribbon' | 'heart' | 'sparkle';
  alpha: number;
  life: number;
  maxLife: number;
  swayOffset: number;
}

const CONFETTI_COLORS = [
  '#F97316',
  '#FB923C',
  '#FACC15',
  '#FB7185',
  '#14B8A6',
  '#F43F5E',
  '#3B82F6',
];

const HEART_COLORS = [
  '#F43F5E',
  '#FB7185',
  '#EA580C',
  '#EC4899',
  '#F97316',
];

const SPARKLE_COLORS = ['#F59E0B', '#F97316', '#FBBF24', '#FDE047'];

interface CelebrationCanvasProps {
  mode: AnimationMode;
  burst: EffectBurstPayload | null;
}

export function CelebrationCanvas({ mode, burst }: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const modeRef = useRef<AnimationMode>(mode);
  modeRef.current = mode;

  // Handle synchronized bursts from any collaborator
  useEffect(() => {
    if (!burst) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    const width = canvas ? canvas.width / (window.devicePixelRatio || 1) : window.innerWidth;
    const height = canvas ? canvas.height / (window.devicePixelRatio || 1) : window.innerHeight;
    const originX = ((burst.x ?? 50) / 100) * width;
    const originY = ((burst.y ?? 55) / 100) * height;

    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 3 + Math.random() * 7;
      const chooseHeart =
        burst.kind === 'hearts' ||
        (burst.kind === 'confetti-hearts' && i % 2 === 0);
      const chooseSparkle = burst.kind === 'sparkles';

      const shape: Particle['shape'] = chooseSparkle
        ? 'sparkle'
        : chooseHeart
        ? 'heart'
        : i % 3 === 0
        ? 'ribbon'
        : 'rect';

      const palette = chooseHeart
        ? HEART_COLORS
        : chooseSparkle
        ? SPARKLE_COLORS
        : CONFETTI_COLORS;

      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: shape === 'heart' ? 10 + Math.random() * 8 : 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.14,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape,
        alpha: 1,
        life: 0,
        maxLife: 110 + Math.random() * 50,
        swayOffset: Math.random() * Math.PI * 2,
      });
    }
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let frame = 0;
    let rafId = 0;

    const spawnAmbient = () => {
      const activeMode = modeRef.current;
      if (activeMode === 'none') return;
      if (particlesRef.current.length > 75) return;

      const isMobile = width < 640;
      const interval = isMobile ? 16 : 11;
      if (frame % interval !== 0) return;

      const pickHeart =
        activeMode === 'hearts' ||
        (activeMode === 'confetti-hearts' && Math.random() > 0.45);
      const pickSparkle = activeMode === 'sparkles';

      if (pickHeart) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: height + 20,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(1.1 + Math.random() * 1.4),
          size: 9 + Math.random() * 8,
          rotation: (Math.random() - 0.5) * 0.4,
          vr: (Math.random() - 0.5) * 0.02,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          shape: 'heart',
          alpha: 0.78,
          life: 0,
          maxLife: 240 + Math.random() * 80,
          swayOffset: Math.random() * Math.PI * 2,
        });
      } else if (pickSparkle) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -(0.3 + Math.random() * 0.5),
          size: 5 + Math.random() * 6,
          rotation: 0,
          vr: 0.03,
          color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
          shape: 'sparkle',
          alpha: 0.85,
          life: 0,
          maxLife: 110 + Math.random() * 60,
          swayOffset: Math.random() * Math.PI * 2,
        });
      } else {
        particlesRef.current.push({
          x: Math.random() * width,
          y: -16,
          vx: (Math.random() - 0.5) * 1.1,
          vy: 1.4 + Math.random() * 1.6,
          size: 6 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.08,
          color:
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          shape: Math.random() > 0.4 ? 'ribbon' : 'rect',
          alpha: 0.82,
          life: 0,
          maxLife: 260 + Math.random() * 90,
          swayOffset: Math.random() * Math.PI * 2,
        });
      }
    };

    const drawHeart = (size: number) => {
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.6, s * 0.5, 0, s * 1.5);
      ctx.bezierCurveTo(s * 1.6, s * 0.5, s, -s * 0.5, 0, s * 0.4);
      ctx.fill();
    };

    const drawSparkle = (size: number) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * (size * 0.3),
          Math.sin(angle + Math.PI / 4) * (size * 0.3)
        );
      }
      ctx.closePath();
      ctx.fill();
    };

    const loop = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);
      spawnAmbient();

      const nextList: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;

        // Physics by particle type
        if (p.shape === 'heart') {
          p.x += p.vx + Math.sin(frame * 0.03 + p.swayOffset) * 0.5;
          p.y += p.vy;
          p.vy *= 0.995;
        } else if (p.shape === 'sparkle') {
          p.x += p.vx;
          p.y += p.vy;
        } else {
          // Confetti flutter & gentle gravity
          p.vy = Math.min(3.5, p.vy + 0.045);
          p.vx *= 0.988;
          p.x += p.vx + Math.sin(frame * 0.04 + p.swayOffset) * 0.55;
          p.y += p.vy;
        }
        p.rotation += p.vr;

        if (p.y > height + 40 && p.vy > 0) continue;
        if (p.y < -45 && p.vy < 0) continue;

        const lifeProgress = p.life / p.maxLife;
        const fade =
          lifeProgress < 0.15
            ? lifeProgress / 0.15
            : lifeProgress > 0.75
            ? (1 - lifeProgress) / 0.25
            : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * fade));
        ctx.fillStyle = p.color;

        if (p.shape === 'heart') {
          drawHeart(p.size);
        } else if (p.shape === 'sparkle') {
          drawSparkle(p.size * (0.7 + 0.3 * Math.sin(frame * 0.15 + p.swayOffset)));
        } else if (p.shape === 'ribbon') {
          const flutter = Math.cos(frame * 0.12 + p.swayOffset);
          ctx.fillRect(-p.size / 2, (-p.size * flutter) / 4, p.size, p.size * 0.45);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size * 0.75, p.size * 0.75);
        }

        ctx.restore();
        nextList.push(p);
      }

      particlesRef.current = nextList;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-30 pointer-events-none"
      aria-hidden="true"
    />
  );
}

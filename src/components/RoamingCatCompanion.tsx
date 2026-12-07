import { useEffect, useRef, useState } from 'react';
import {
  playCatReactionSound,
  type CatBehaviorKind,
} from '../utils/meowAudio.ts';

const ALL_BEHAVIORS: CatBehaviorKind[] = [
  'highfive',
  'lick-screen',
  'jump',
  'attack',
  'tail-swing',
  'belly-roll',
  'zoomies',
  'nuzzle',
];

const BEHAVIOR_LABELS: Record<CatBehaviorKind, string> = {
  highfive: 'High Five! ✋',
  'lick-screen': 'Mlem! *Lick screen*',
  jump: 'Super Jump! ★',
  attack: 'Rawr! Playful Pounce!',
  'tail-swing': 'Swish swish~',
  'belly-roll': 'Purr~ Belly Rub!',
  zoomies: 'Cat Zoomies!!',
  nuzzle: 'Mrrp~ ♥',
};

interface PawPrint {
  id: number;
  x: number;
  y: number;
  flip: boolean;
}

interface RoamingCatCompanionProps {
  visible?: boolean;
  onCatBurst?: (kind: 'confetti' | 'hearts' | 'sparkles', xPct: number, yPct: number) => void;
}

export function RoamingCatCompanion({
  visible = true,
  onCatBurst,
}: RoamingCatCompanionProps) {
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 40, y: 420 };
    return {
      x: Math.max(24, Math.min(window.innerWidth - 110, 64)),
      y: Math.max(120, window.innerHeight - 165),
    };
  });
  const [facingRight, setFacingRight] = useState(true);
  const [isWalking, setIsWalking] = useState(true);
  const [activeBehavior, setActiveBehavior] = useState<CatBehaviorKind | null>(null);
  const [speech, setSpeech] = useState<string | null>('Tap me! ♥');
  const [paws, setPaws] = useState<PawPrint[]>([]);

  const posRef = useRef(pos);
  posRef.current = pos;
  const targetRef = useRef<{ x: number; y: number }>({
    x: 260,
    y: typeof window !== 'undefined' ? Math.max(140, window.innerHeight - 165) : 420,
  });
  const behaviorQueueRef = useRef<CatBehaviorKind[]>([...ALL_BEHAVIORS]);
  const pausedUntilRef = useRef<number>(0);
  const lastPawAtRef = useRef<number>(0);
  const behaviorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fade initial welcome hint
  useEffect(() => {
    const t = setTimeout(() => {
      setSpeech((cur) => (cur === 'Tap me! ♥' ? null : cur));
    }, 4000);
    return () => clearTimeout(t);
  }, []);

  // Autonomous roaming loop
  useEffect(() => {
    if (!visible) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsWalking(false);
      return undefined;
    }

    const pickNewWaypoint = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
      const minX = 24;
      const maxX = Math.max(80, vw - 108);
      const minY = Math.max(96, Math.round(vh * 0.24));
      const maxY = Math.max(minY + 40, vh - 145);

      // Prefer strolling along the lower half & side margins so center typing stays unobstructed
      const edgeRoll = Math.random();
      let nx: number;
      let ny: number;
      if (edgeRoll < 0.58) {
        nx = minX + Math.random() * (maxX - minX);
        ny = Math.max(minY, maxY - Math.random() * Math.min(120, vh * 0.16));
      } else if (edgeRoll < 0.79) {
        nx = minX + Math.random() * Math.min(90, vw * 0.12);
        ny = minY + Math.random() * (maxY - minY);
      } else {
        nx = Math.max(minX, maxX - Math.random() * Math.min(90, vw * 0.12));
        ny = minY + Math.random() * (maxY - minY);
      }
      targetRef.current = { x: nx, y: ny };
    };

    pickNewWaypoint();

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (now < pausedUntilRef.current) {
        setIsWalking(false);
        rafId = requestAnimationFrame(tick);
        return;
      }

      const cur = posRef.current;
      const tgt = targetRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        // Pause occasionally & wag tail, then pick next destination
        pausedUntilRef.current = now + 1500 + Math.random() * 2000;
        setIsWalking(false);
        pickNewWaypoint();
      } else {
        setIsWalking(true);
        const speed = 58; // gentle px/sec stroll
        const step = Math.min(dist, speed * dt);
        const nx = cur.x + (dx / dist) * step;
        const ny = cur.y + (dy / dist) * step;
        if (Math.abs(dx) > 1.5) {
          setFacingRight(dx > 0);
        }
        setPos({ x: nx, y: ny });

        if (now - lastPawAtRef.current > 460) {
          lastPawAtRef.current = now;
          const pawId = Date.now() + Math.random();
          setPaws((prev) => [
            ...prev.slice(-6),
            { id: pawId, x: nx + 34, y: ny + 66, flip: dx < 0 },
          ]);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  if (!visible) return null;

  const triggerReaction = () => {
    if (behaviorQueueRef.current.length === 0) {
      const reshuffled = [...ALL_BEHAVIORS].sort(() => Math.random() - 0.5);
      behaviorQueueRef.current = reshuffled;
    }
    const nextBehavior = behaviorQueueRef.current.shift() ?? 'highfive';

    if (behaviorTimerRef.current) {
      clearTimeout(behaviorTimerRef.current);
    }

    pausedUntilRef.current = performance.now() + 1450;
    setIsWalking(false);
    setActiveBehavior(nextBehavior);
    setSpeech(BEHAVIOR_LABELS[nextBehavior]);
    playCatReactionSound(nextBehavior);

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const xPct = Math.min(95, Math.max(5, ((posRef.current.x + 42) / vw) * 100));
    const yPct = Math.min(95, Math.max(5, ((posRef.current.y + 32) / vh) * 100));

    if (nextBehavior === 'highfive') {
      onCatBurst?.('sparkles', xPct, yPct);
    } else if (nextBehavior === 'nuzzle' || nextBehavior === 'lick-screen') {
      onCatBurst?.('hearts', xPct, yPct);
    } else if (nextBehavior === 'zoomies') {
      onCatBurst?.('confetti', xPct, yPct);
      const maxX = Math.max(80, vw - 110);
      const minY = Math.max(110, Math.round(vh * 0.25));
      const maxY = Math.max(minY + 30, vh - 145);
      const dashX = 24 + Math.random() * (maxX - 24);
      const dashY = minY + Math.random() * (maxY - minY);
      setFacingRight(dashX > posRef.current.x);
      setPos({ x: dashX, y: dashY });
      targetRef.current = { x: dashX, y: dashY };
    }

    behaviorTimerRef.current = setTimeout(() => {
      setActiveBehavior(null);
      setSpeech(null);
    }, 1350);
  };

  const behaviorClass =
    activeBehavior === 'highfive'
      ? 'animate-cat-highfive'
      : activeBehavior === 'jump'
      ? 'animate-cat-jump'
      : activeBehavior === 'lick-screen'
      ? 'animate-cat-lick'
      : activeBehavior === 'attack'
      ? 'animate-cat-attack'
      : activeBehavior === 'belly-roll'
      ? 'animate-cat-roll'
      : activeBehavior === 'zoomies'
      ? 'animate-cat-zoomies'
      : isWalking
      ? 'animate-cat-bob'
      : '';

  const isTailWhip =
    activeBehavior === 'tail-swing' ||
    activeBehavior === 'attack' ||
    activeBehavior === 'zoomies';
  const isHappySquint =
    activeBehavior === 'nuzzle' ||
    activeBehavior === 'belly-roll' ||
    activeBehavior === 'highfive';
  const isFierceEyes = activeBehavior === 'attack';
  const isLicking = activeBehavior === 'lick-screen';
  const isHighFive = activeBehavior === 'highfive';

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
      aria-live="polite"
    >
      {/* Fading Walking Pawprints */}
      {paws.map((p) => (
        <svg
          key={p.id}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="absolute animate-paw-fade"
          style={{
            left: p.x,
            top: p.y,
            transform: p.flip ? 'scaleX(-1)' : undefined,
          }}
          aria-hidden="true"
        >
          <ellipse cx="12" cy="15" rx="4.5" ry="3.5" fill="#F97316" fillOpacity="0.45" />
          <circle cx="7" cy="9" r="2" fill="#F97316" fillOpacity="0.45" />
          <circle cx="12" cy="7.5" r="2" fill="#F97316" fillOpacity="0.45" />
          <circle cx="17" cy="9" r="2" fill="#F97316" fillOpacity="0.45" />
        </svg>
      ))}

      {/* Roaming Interactive Cat Character */}
      <div
        className="absolute pointer-events-auto"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          transition: activeBehavior === 'zoomies' ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
        }}
      >
        {/* Speech Reaction Bubble */}
        {speech && (
          <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-stone-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
            {speech}
          </div>
        )}

        {/* High-Five / Attack / Lick Special Effect Overlays */}
        {isHighFive && (
          <div className="absolute -top-6 -right-4 pointer-events-none text-amber-500 font-bold text-xs animate-bounce">
            ✋✨
          </div>
        )}
        {activeBehavior === 'attack' && (
          <svg
            width="52"
            height="42"
            viewBox="0 0 52 42"
            className="absolute -top-2 -right-6 pointer-events-none"
            aria-hidden="true"
          >
            <path d="M6 34 Q24 12 44 6" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M12 38 Q30 18 48 14" stroke="#F97316" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M2 26 Q18 8 36 3" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        )}

        <button
          type="button"
          onClick={triggerReaction}
          aria-label="Interact with roaming potpot cat"
          title="Tap Potpot the cat!"
          className="relative p-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 cursor-pointer active:scale-95"
        >
          <div
            className={behaviorClass}
            style={{
              transform: facingRight ? undefined : 'scaleX(-1)',
            }}
          >
            <svg
              width="86"
              height="74"
              viewBox="0 0 112 86"
              fill="none"
              className="drop-shadow-md overflow-visible"
              aria-hidden="true"
            >
              {/* Tail */}
              <path
                d="M22 50 C8 46 4 28 14 20 C19 16 24 20 22 25 C18 32 22 40 30 44"
                stroke="#EA580C"
                strokeWidth="9"
                strokeLinecap="round"
                className={isTailWhip ? 'animate-tail-whip' : 'animate-cat-tail'}
              />
              <path
                d="M14 20 C17 17 21 19 21 23"
                stroke="#FFF7ED"
                strokeWidth="4"
                strokeLinecap="round"
                className={isTailWhip ? 'animate-tail-whip' : 'animate-cat-tail'}
              />

              {/* Back & Front Legs */}
              <rect
                x="30"
                y="54"
                width="9"
                height="20"
                rx="4.5"
                fill="#C2410C"
                className={isWalking ? 'animate-cat-leg-back' : ''}
              />
              <rect
                x="62"
                y={isHighFive ? '34' : '54'}
                width="9"
                height="20"
                rx="4.5"
                fill="#C2410C"
                transform={isHighFive ? 'rotate(-35 66 44)' : undefined}
                className={isWalking ? 'animate-cat-leg-back' : ''}
              />

              {/* Body */}
              <ellipse
                cx="50"
                cy="49"
                rx="25"
                ry="16"
                fill="#F97316"
                stroke="#9A3412"
                strokeWidth="2.5"
              />
              <ellipse cx="52" cy="54" rx="15" ry="9" fill="#FFF7ED" />

              {/* Front Paws (Raised on Highfive!) */}
              <rect
                x="39"
                y={isHighFive ? '30' : '56'}
                width="9.5"
                height="21"
                rx="4.75"
                fill="#FB923C"
                stroke="#9A3412"
                strokeWidth="2"
                transform={isHighFive ? 'rotate(24 44 40)' : undefined}
                className={isWalking ? 'animate-cat-leg-front' : ''}
              />
              <rect
                x="69"
                y={isHighFive ? '22' : '56'}
                width="9.5"
                height="21"
                rx="4.75"
                fill="#FB923C"
                stroke="#9A3412"
                strokeWidth="2"
                transform={isHighFive ? 'rotate(-28 73 32)' : undefined}
                className={isWalking ? 'animate-cat-leg-front' : ''}
              />

              {/* Head */}
              <circle
                cx="79"
                cy="33"
                r="20"
                fill="#FB923C"
                stroke="#9A3412"
                strokeWidth="2.5"
              />
              {/* Ears */}
              <path
                d="M64 21 L65 5 L76 15 Z"
                fill="#F97316"
                stroke="#9A3412"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M83 15 L93 5 L94 21 Z"
                fill="#F97316"
                stroke="#9A3412"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M67 17 L68 9 L74 15 Z" fill="#FDBA74" />
              <path d="M85 15 L90 9 L91 17 Z" fill="#FDBA74" />

              {/* Forehead Tabby Stripes */}
              <path d="M79 16 L79 21" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M74 17 L75 21" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
              <path d="M84 17 L83 21" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />

              {/* Eyes (switch expression per behavior!) */}
              {isHappySquint ? (
                <>
                  <path d="M69 32 Q72 28 75 32" stroke="#431407" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  <path d="M84 32 Q87 28 90 32" stroke="#431407" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                </>
              ) : isFierceEyes ? (
                <>
                  <circle cx="72" cy="32" r="3.4" fill="#431407" />
                  <circle cx="87" cy="32" r="3.4" fill="#431407" />
                  <line x1="68" y1="26" x2="75" y2="29" stroke="#431407" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="91" y1="26" x2="84" y2="29" stroke="#431407" strokeWidth="2.2" strokeLinecap="round" />
                </>
              ) : (
                <g className="animate-cat-blink">
                  <circle cx="72" cy="32" r="2.8" fill="#431407" />
                  <circle cx="87" cy="32" r="2.8" fill="#431407" />
                  <circle cx="73" cy="31" r="1" fill="#FFFFFF" />
                  <circle cx="88" cy="31" r="1" fill="#FFFFFF" />
                </g>
              )}

              {/* Cheeks & Nose */}
              <ellipse cx="66" cy="38" rx="3.4" ry="2.2" fill="#FB7185" opacity="0.65" />
              <ellipse cx="93" cy="38" rx="3.4" ry="2.2" fill="#FB7185" opacity="0.65" />
              <path d="M78 36 L82 36 L80 39 Z" fill="#E11D48" />
              <path
                d="M75 41 Q77.5 44 80 40.5 Q82.5 44 85 41"
                stroke="#431407"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />

              {/* Pink Tongue Poking Out when Licking the Screen! */}
              {isLicking && (
                <path
                  d="M77 41 C77 41 75 51 80 51 C85 51 83 41 83 41 Z"
                  fill="#FB7185"
                  stroke="#9F1239"
                  strokeWidth="1.4"
                  className="animate-cat-tongue"
                />
              )}

              {/* Cute Orange Collar */}
              <path d="M65 44 Q79 49 91 44" stroke="#E11D48" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="79" cy="48" r="3" fill="#FACC15" stroke="#B45309" strokeWidth="1.2" />
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
}

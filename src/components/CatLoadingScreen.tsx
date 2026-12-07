import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playMeowSound } from '../utils/meowAudio.ts';

interface CatLoadingScreenProps {
  isReady: boolean;
  onFinish: () => void;
}

/**
 * Computes (x%, y%, angleDeg, flipX) for a point moving completely around
 * a stadium/pill-shaped loading bar track:
 * - 0.00 -> 0.40: top edge, left to right
 * - 0.40 -> 0.50: right semicircular curve (top to bottom)
 * - 0.50 -> 0.90: bottom edge, right to left
 * - 0.90 -> 1.00: left semicircular curve (bottom to top)
 */
function getTrackOrbitPosition(t: number): {
  xPct: number;
  yPx: number;
  rotateDeg: number;
  facingLeft: boolean;
} {
  const clamped = ((t % 1) + 1) % 1;
  const rx = 6; // % horizontal curve span
  const ry = 26; // px vertical radius around bar center

  if (clamped < 0.4) {
    const p = clamped / 0.4;
    return {
      xPct: 8 + p * 84,
      yPx: -ry,
      rotateDeg: 0,
      facingLeft: false,
    };
  }
  if (clamped < 0.5) {
    const p = (clamped - 0.4) / 0.1;
    const angle = -Math.PI / 2 + p * Math.PI;
    return {
      xPct: 92 + Math.cos(angle) * rx,
      yPx: Math.sin(angle) * ry,
      rotateDeg: p * 180,
      facingLeft: false,
    };
  }
  if (clamped < 0.9) {
    const p = (clamped - 0.5) / 0.4;
    return {
      xPct: 92 - p * 84,
      yPx: ry,
      rotateDeg: 180,
      facingLeft: false,
    };
  }
  const p = (clamped - 0.9) / 0.1;
  const angle = Math.PI / 2 + p * Math.PI;
  return {
    xPct: 8 + Math.cos(angle) * rx,
    yPx: Math.sin(angle) * ry,
    rotateDeg: 180 + p * 180,
    facingLeft: false,
  };
}

export function CatLoadingScreen({ isReady, onFinish }: CatLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [orbitT, setOrbitT] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [meowBubble, setMeowBubble] = useState<string>('Meow~!');
  const [meowCount, setMeowCount] = useState(0);
  const autoMeowPlayedRef = useRef(false);

  const triggerCuteMeow = useCallback(
    (variant: 'sweet' | 'happy' | 'chirp' = 'sweet') => {
      playMeowSound(variant);
      const phrases = ['Meow~!', 'Purr~ ♥', 'Mrrp!', 'Meow! ♥'];
      setMeowBubble(phrases[Math.floor(Math.random() * phrases.length)]);
      setMeowCount((c) => c + 1);
    },
    []
  );

  // Attempt soft intro meow on mount (and again at 100% if browser allows audio)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!autoMeowPlayedRef.current) {
        const played = playMeowSound('chirp');
        if (played) autoMeowPlayedRef.current = true;
      }
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const start = performance.now();
    const minDuration = 2900;
    let rafId = 0;
    let completed = false;

    const tick = (now: number) => {
      const elapsed = now - start;
      const timeRatio = Math.min(1, elapsed / minDuration);
      const maxCap = isReady ? 100 : 94;
      const eased = 1 - Math.pow(1 - timeRatio, 1.85);
      const next = Math.min(maxCap, Math.round(eased * maxCap));

      setProgress(next);
      // Cat makes one full lap around the loading bar during 0..100%
      setOrbitT(timeRatio);

      if (next >= 100 && isReady && !completed) {
        completed = true;
        playMeowSound('happy');
        setMeowBubble('Meow! Ready ♥');
        setTimeout(() => {
          setFadingOut(true);
          setTimeout(onFinish, 360);
        }, 380);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isReady, onFinish]);

  const pos = getTrackOrbitPosition(orbitT);

  return (
    <div
      onClick={() => {
        if (!autoMeowPlayedRef.current) {
          autoMeowPlayedRef.current = true;
          triggerCuteMeow('sweet');
        }
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 35%, #FFF7ED 0%, #FFEDD5 55%, #FDBA74 100%)',
      }}
      role="status"
      aria-live="polite"
      aria-label="Loading potpot"
    >
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Brand Title */}
        <div className="mb-6 text-center">
          <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#431407]">
            potpot
          </h1>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#9A3412]">
            Preparing confetti, warm letters, and purrs
          </p>
        </div>

        {/* Interactive Orbit Track Stage */}
        <div className="relative w-full py-20 px-4">
          {/* Cute Meow Speech Bubble */}
          <div
            key={meowCount}
            className="absolute left-1/2 -translate-x-1/2 top-1 px-3 py-1 rounded-full bg-white border border-orange-300 text-xs font-bold text-orange-700 shadow-sm pointer-events-none"
          >
            {meowBubble}
          </div>

          {/* Capsule Loading Track */}
          <div className="relative h-8 w-full rounded-full bg-white/95 p-1.5 shadow-md border-2 border-[#FB923C]">
            <div
              className="h-full rounded-full transition-all duration-100 ease-out relative overflow-hidden"
              style={{
                width: `${Math.max(8, progress)}%`,
                background:
                  'linear-gradient(90deg, #FDBA74 0%, #FB923C 35%, #F97316 70%, #EA580C 100%)',
              }}
            >
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, transparent, transparent 8px, rgba(255,255,255,0.65) 8px, rgba(255,255,255,0.65) 16px)',
                }}
              />
            </div>

            {/* Tiny paw dots inside track */}
            <div
              className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-30"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5].map((dot) => (
                <span
                  key={dot}
                  className="w-1.5 h-1.5 rounded-full bg-orange-900"
                />
              ))}
            </div>

            {/* Yarn Ball Goal */}
            <div
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#EA580C] border-2 border-[#FFF7ED] flex items-center justify-center shadow-xs"
              aria-hidden="true"
            >
              <div className="w-2.5 h-0.5 bg-[#FED7AA] rotate-45 rounded-full" />
            </div>

            {/* Cat Moving All Around the Loading Bar */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerCuteMeow('happy');
              }}
              aria-label="Pet the orange cat to hear a meow"
              className="absolute top-1/2 left-0 z-20 focus:outline-none cursor-pointer"
              style={{
                left: `${pos.xPct}%`,
                transform: `translate(-50%, calc(-50% + ${pos.yPx}px)) rotate(${pos.rotateDeg}deg)`,
              }}
            >
              <div className="animate-cat-bob -translate-y-4">
                <svg
                  width="68"
                  height="60"
                  viewBox="0 0 76 68"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Wagging Striped Tail */}
                  <g className="animate-cat-tail">
                    <path
                      d="M18 44 C8 40, 4 28, 12 22 C15 20, 18 22, 16 26 C12 31, 14 37, 21 40"
                      stroke="#EA580C"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M11 31 L15 30 M11 37 L16 36"
                      stroke="#9A3412"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Back Legs */}
                  <g className="animate-cat-leg-back">
                    <rect x="22" y="47" width="7" height="15" rx="3.5" fill="#EA580C" />
                    <ellipse cx="26.5" cy="61.5" rx="4.5" ry="2.5" fill="#FFF7ED" />
                  </g>
                  <g className="animate-cat-leg-front">
                    <rect x="43" y="47" width="7" height="15" rx="3.5" fill="#EA580C" />
                    <ellipse cx="47.5" cy="61.5" rx="4.5" ry="2.5" fill="#FFF7ED" />
                  </g>

                  {/* Plump Cat Body */}
                  <ellipse cx="34" cy="42" rx="18" ry="12" fill="#F97316" />
                  <ellipse cx="36" cy="46" rx="11" ry="6.5" fill="#FFF7ED" />
                  <path
                    d="M26 31 Q28 35 26 38 M32 30 Q34 34 32 37 M38 31 Q40 35 38 38"
                    stroke="#C2410C"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />

                  {/* Front Legs */}
                  <g className="animate-cat-leg-front">
                    <rect x="27" y="48" width="7" height="14" rx="3.5" fill="#FB923C" />
                    <ellipse cx="31.5" cy="61.5" rx="4" ry="2.5" fill="#FFF7ED" />
                  </g>
                  <g className="animate-cat-leg-back">
                    <rect x="47" y="48" width="7" height="14" rx="3.5" fill="#FB923C" />
                    <ellipse cx="51.5" cy="61.5" rx="4" ry="2.5" fill="#FFF7ED" />
                  </g>

                  {/* Collar & Gold Bell */}
                  <path
                    d="M42 32 Q50 37 54 32"
                    stroke="#9F1239"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="51.5" cy="36.5" r="3" fill="#FACC15" stroke="#B45309" strokeWidth="1" />

                  {/* Cat Head */}
                  <circle cx="53" cy="24" r="14" fill="#FB923C" />
                  <path d="M41 16 L43 4 L51 12 Z" fill="#F97316" />
                  <path d="M43 14 L44.2 7.5 L49 12.5 Z" fill="#FDBA74" />
                  <path d="M55 12 L63 4 L65 16 Z" fill="#F97316" />
                  <path d="M56.5 12.5 L61.8 7.5 L63 14 Z" fill="#FDBA74" />
                  <path
                    d="M50 12 L50 15 M53 11 L53 15 M56 12 L56 15"
                    stroke="#C2410C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Expressive Blinking Eyes */}
                  <g className="animate-cat-blink">
                    <circle cx="49" cy="23" r="2.3" fill="#431407" />
                    <circle cx="49.7" cy="22.2" r="0.8" fill="#FFFFFF" />
                    <circle cx="59" cy="23" r="2.3" fill="#431407" />
                    <circle cx="59.7" cy="22.2" r="0.8" fill="#FFFFFF" />
                  </g>

                  {/* Rosy Cheeks */}
                  <ellipse cx="44.5" cy="27" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.7" />
                  <ellipse cx="62.5" cy="27" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.7" />

                  {/* Nose & Smile */}
                  <path d="M53 26 L55.5 26 L54.2 27.6 Z" fill="#E11D48" />
                  <path
                    d="M51.5 28.5 Q53 30 54.2 28.3 Q55.5 30 57 28.5"
                    stroke="#431407"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* Whiskers */}
                  <path
                    d="M42 25 L36 24 M42 27.5 L36 28.5 M64 25 L70 24 M64 27.5 L70 28.5"
                    stroke="#9A3412"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </button>
          </div>

          <div className="mt-10 flex items-center justify-between text-xs font-medium text-[#9A3412] px-1">
            <span>
              {progress < 45
                ? 'Cat is trotting across the bar...'
                : progress < 85
                ? 'Looping around with warm wishes...'
                : 'Ready to celebrate!'}
            </span>
            <span className="tabular-nums font-bold text-[#C2410C]">
              {progress}%
            </span>
          </div>
        </div>

        {/* Interactive Meow & Skip Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerCuteMeow('happy');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Pet Cat (Meow!)</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playMeowSound('chirp');
              setFadingOut(true);
              setTimeout(onFinish, 200);
            }}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#9A3412] hover:text-[#431407] underline underline-offset-4 transition-colors whitespace-nowrap rounded-lg"
          >
            Enter studio now
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { PhotoFrameStyle, PhotoPresetId } from '../shared/types.ts';

export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface CardPhotoArtProps {
  preset: PhotoPresetId;
  photoUrl: string;
  caption: string;
  frame: PhotoFrameStyle;
  accentColor: string;
  borderColor: string;
  mutedColor: string;
  inkColor: string;
}

const WASHI_TAPE_STYLES = [
  {
    name: 'Tangerine Gingham',
    style: {
      backgroundColor: '#FDBA74',
      backgroundImage:
        'repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0 6px, transparent 6px 12px)',
    },
  },
  {
    name: 'Rose Polka',
    style: {
      backgroundColor: '#FDA4AF',
      backgroundImage:
        'radial-gradient(rgba(255,255,255,0.75) 2px, transparent 2px)',
      backgroundSize: '10px 10px',
    },
  },
  {
    name: 'Sky Stripes',
    style: {
      backgroundColor: '#7DD3FC',
      backgroundImage:
        'repeating-linear-gradient(-45deg, rgba(255,255,255,0.5) 0 5px, transparent 5px 10px)',
    },
  },
  {
    name: 'Mint Plaid',
    style: {
      backgroundColor: '#6EE7B7',
      backgroundImage:
        'linear-gradient(90deg, rgba(255,255,255,0.4) 50%, transparent 50%), linear-gradient(rgba(255,255,255,0.4) 50%, transparent 50%)',
      backgroundSize: '10px 10px',
    },
  },
  {
    name: 'Starry Lilac',
    style: {
      backgroundColor: '#C4B5FD',
      backgroundImage:
        'radial-gradient(rgba(255,255,255,0.85) 1.5px, transparent 1.5px)',
      backgroundSize: '12px 12px',
    },
  },
];

export function CardPhotoArt({
  preset,
  photoUrl,
  caption,
  frame,
  accentColor,
  borderColor,
  mutedColor,
  inkColor,
}: CardPhotoArtProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [tapeIdx, setTapeIdx] = useState(0);

  if (preset === 'none') return null;

  const validUrl = preset === 'url' && isSafeHttpUrl(photoUrl);
  const activeTape = WASHI_TAPE_STYLES[tapeIdx % WASHI_TAPE_STYLES.length];

  const frameRadius =
    frame === 'arched'
      ? 'rounded-t-[7rem] rounded-b-2xl'
      : frame === 'polaroid'
      ? 'rounded-xl p-2.5 pb-4 bg-white shadow-md -rotate-[0.6deg]'
      : 'rounded-2xl shadow-sm';

  const innerRadius =
    frame === 'arched'
      ? 'rounded-t-[6.5rem] rounded-b-xl'
      : frame === 'polaroid'
      ? 'rounded-lg'
      : 'rounded-2xl';

  const renderArtwork = () => {
    if (validUrl && !imgFailed) {
      return (
        <img
          src={photoUrl.trim()}
          alt={caption || 'Attached greeting card photo'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-48 sm:h-56 object-cover ${innerRadius}`}
        />
      );
    }

    if (preset === 'url') {
      return (
        <div
          className={`w-full h-44 sm:h-52 flex flex-col items-center justify-center gap-2 text-center px-4 ${innerRadius}`}
          style={{
            background: `linear-gradient(135deg, ${accentColor}18, ${borderColor}40)`,
          }}
        >
          <ImageOff className="w-7 h-7 opacity-60" style={{ color: mutedColor }} />
          <p className="text-xs font-medium" style={{ color: mutedColor }}>
            {imgFailed
              ? 'Photo link could not be loaded—check URL or pick an illustration'
              : 'Paste an https:// photo link in the Media tab'}
          </p>
        </div>
      );
    }

    switch (preset) {
      case 'cake-art':
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Birthday cake illustration"
          >
            <defs>
              <linearGradient id="cakeBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF7ED" />
                <stop offset="100%" stopColor="#FED7AA" />
              </linearGradient>
            </defs>
            <rect width="400" height="210" fill="url(#cakeBg)" />
            <circle cx="65" cy="48" r="18" fill="#FB7185" opacity="0.25" />
            <circle cx="340" cy="60" r="24" fill="#F97316" opacity="0.2" />
            <circle cx="310" cy="175" r="14" fill="#FACC15" opacity="0.35" />
            {/* Cake Plate */}
            <ellipse cx="200" cy="176" rx="108" ry="12" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.5" />
            {/* Bottom Tier */}
            <rect x="115" y="122" width="170" height="50" rx="12" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
            <path d="M115 135 Q136 148 157 135 Q178 148 200 135 Q222 148 243 135 Q264 148 285 135 L285 122 L115 122 Z" fill="#FFF7ED" />
            {/* Top Tier */}
            <rect x="145" y="82" width="110" height="42" rx="10" fill="#FDA4AF" stroke="#9F1239" strokeWidth="2.5" />
            <path d="M145 94 Q163 105 181 94 Q200 105 219 94 Q237 105 255 94 L255 82 L145 82 Z" fill="#FFF1F2" />
            {/* Candles */}
            <rect x="171" y="52" width="8" height="30" rx="3" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
            <rect x="196" y="46" width="8" height="36" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
            <rect x="221" y="52" width="8" height="30" rx="3" fill="#FB7185" stroke="#9F1239" strokeWidth="1.5" />
            <path d="M175 34 C180 41 180 48 175 50 C170 48 170 41 175 34 Z" fill="#F97316" />
            <path d="M200 28 C205 35 205 42 200 44 C195 42 195 35 200 28 Z" fill="#F97316" />
            <path d="M225 34 C230 41 230 48 225 50 C220 48 220 41 225 34 Z" fill="#F97316" />
          </svg>
        );
      case 'roses-art':
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Rose bouquet illustration"
          >
            <defs>
              <linearGradient id="roseBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF1F2" />
                <stop offset="100%" stopColor="#FECDD3" />
              </linearGradient>
            </defs>
            <rect width="400" height="210" fill="url(#roseBg)" />
            {/* Leaves */}
            <ellipse cx="145" cy="110" rx="32" ry="15" transform="rotate(-35 145 110)" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
            <ellipse cx="255" cy="110" rx="32" ry="15" transform="rotate(35 255 110)" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
            {/* Paper Wrap */}
            <path d="M150 112 L250 112 L218 192 L182 192 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
            <path d="M178 145 Q200 155 222 145" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Roses */}
            <circle cx="170" cy="86" r="24" fill="#FB7185" stroke="#9F1239" strokeWidth="2.2" />
            <circle cx="230" cy="86" r="24" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.2" />
            <circle cx="200" cy="68" r="28" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
            <path d="M190 66 Q200 55 210 66 Q205 78 195 75" stroke="#FFE4E6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <circle cx="90" cy="56" r="6" fill="#F43F5E" opacity="0.4" />
            <circle cx="315" cy="64" r="8" fill="#FB7185" opacity="0.45" />
          </svg>
        );
      case 'cat-party':
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Potpot orange cat celebration"
          >
            <defs>
              <linearGradient id="catBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFEDD5" />
                <stop offset="100%" stopColor="#FDBA74" />
              </linearGradient>
            </defs>
            <rect width="400" height="210" fill="url(#catBg)" />
            {/* Bunting Flags */}
            <path d="M0 30 Q200 58 400 30" stroke="#EA580C" strokeWidth="2.5" fill="none" />
            <polygon points="45,35 72,39 58,64" fill="#F43F5E" />
            <polygon points="110,42 138,44 123,69" fill="#FACC15" />
            <polygon points="262,44 290,42 277,69" fill="#38BDF8" />
            <polygon points="328,39 355,35 342,64" fill="#10B981" />
            {/* Party Hat */}
            <polygon points="180,68 200,22 220,68" fill="#E11D48" stroke="#881337" strokeWidth="2" />
            <circle cx="200" cy="20" r="6" fill="#FACC15" />
            {/* Cute Cat */}
            <ellipse cx="200" cy="155" rx="46" ry="34" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
            <ellipse cx="200" cy="164" rx="26" ry="20" fill="#FFF7ED" />
            <circle cx="200" cy="105" r="38" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
            <path d="M167 82 L172 52 L192 72 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            <path d="M208 72 L228 52 L233 82 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            <circle cx="186" cy="104" r="4.5" fill="#431407" />
            <circle cx="214" cy="104" r="4.5" fill="#431407" />
            <ellipse cx="176" cy="114" rx="6" ry="3.5" fill="#FB7185" opacity="0.7" />
            <ellipse cx="224" cy="114" rx="6" ry="3.5" fill="#FB7185" opacity="0.7" />
            <path d="M196 111 L204 111 L200 116 Z" fill="#E11D48" />
            <path d="M192 119 Q196 123 200 118 Q204 123 208 119" stroke="#431407" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'balloons-art':
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Sunny celebration balloons"
          >
            <defs>
              <linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>
            <rect width="400" height="210" fill="url(#skyBg)" />
            <path d="M145 128 Q155 165 180 198" stroke="#64748B" strokeWidth="2" fill="none" />
            <path d="M200 115 Q195 160 200 198" stroke="#64748B" strokeWidth="2" fill="none" />
            <path d="M255 128 Q242 165 220 198" stroke="#64748B" strokeWidth="2" fill="none" />
            <ellipse cx="145" cy="86" rx="34" ry="42" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
            <ellipse cx="255" cy="88" rx="34" ry="42" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" />
            <ellipse cx="200" cy="70" rx="38" ry="46" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.5" />
            <path d="M182 48 C184 38 192 34 198 34" stroke="#FFE4E6" strokeWidth="3" strokeLinecap="round" fill="none" />
          </svg>
        );
      case 'starry-toast':
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Starry night celebration toast"
          >
            <defs>
              <linearGradient id="nightBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="100%" stopColor="#312E81" />
              </linearGradient>
            </defs>
            <rect width="400" height="210" fill="url(#nightBg)" />
            <circle cx="70" cy="45" r="3" fill="#FDE047" />
            <circle cx="130" cy="85" r="2" fill="#FDE047" />
            <circle cx="320" cy="52" r="3.5" fill="#FDE047" />
            <circle cx="285" cy="115" r="2.5" fill="#FDBA74" />
            <path d="M200 32 L207 52 L227 59 L207 66 L200 86 L193 66 L173 59 L193 52 Z" fill="#FBBF24" />
            <path d="M150 96 L172 96 L168 134 C166 146 154 146 152 134 Z" fill="#FDBA74" stroke="#FDE68A" strokeWidth="2" transform="rotate(-14 161 120)" />
            <line x1="165" y1="142" x2="172" y2="175" stroke="#FDE68A" strokeWidth="3" />
            <path d="M228 96 L250 96 L246 134 C244 146 232 146 230 134 Z" fill="#FDBA74" stroke="#FDE68A" strokeWidth="2" transform="rotate(14 239 120)" />
            <line x1="235" y1="142" x2="228" y2="175" stroke="#FDE68A" strokeWidth="3" />
          </svg>
        );
      case 'coffee-note':
      default:
        return (
          <svg
            viewBox="0 0 400 210"
            className={`w-full h-44 sm:h-52 ${innerRadius}`}
            preserveAspectRatio="xMidYMid slice"
            aria-label="Cozy coffee and handwritten note"
          >
            <rect width="400" height="210" fill="#FEF3C7" />
            <rect x="65" y="42" width="160" height="124" rx="10" transform="rotate(-5 145 104)" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
            <line x1="88" y1="80" x2="195" y2="72" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" />
            <line x1="90" y1="104" x2="185" y2="97" stroke="#FED7AA" strokeWidth="3" strokeLinecap="round" />
            <line x1="92" y1="128" x2="165" y2="122" stroke="#FED7AA" strokeWidth="3" strokeLinecap="round" />
            <circle cx="285" cy="116" r="46" fill="#FFFFFF" stroke="#9A3412" strokeWidth="2.5" />
            <circle cx="285" cy="116" r="35" fill="#92400E" />
            <path d="M277 110 C277 104 285 104 285 110 C285 104 293 104 293 110 C293 118 285 124 285 124 C285 124 277 118 277 110 Z" fill="#FFF7ED" />
            <rect x="328" y="109" width="18" height="14" rx="7" fill="none" stroke="#9A3412" strokeWidth="3" />
          </svg>
        );
    }
  };

  return (
    <div className="my-6 flex flex-col items-center">
      <div className="relative w-full max-w-md pt-2">
        {/* Interactive Angled Scrapbook Washi Tape */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTapeIdx((i) => i + 1);
          }}
          aria-label={`Change washi tape (${activeTape.name})`}
          title={`Tap to switch washi tape (${activeTape.name})`}
          className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-10 w-24 h-5 -rotate-2 opacity-90 shadow-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          style={activeTape.style}
        />

        <div
          className={`relative w-full overflow-hidden border transition-transform hover:rotate-0 ${frameRadius}`}
          style={{
            borderColor,
          }}
        >
          {/* Scrapbook Photo Corner Mounts for Polaroid & Rounded Frames */}
          {frame !== 'arched' && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-1.5 z-10 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-xs opacity-70"
                style={{ borderColor: accentColor }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 right-1.5 z-10 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-xs opacity-70"
                style={{ borderColor: accentColor }}
              />
            </>
          )}

          {renderArtwork()}
          {caption && (
            <p
              className="text-xs sm:text-sm font-medium text-center pt-2.5 px-2"
              style={{
                color: frame === 'polaroid' ? '#57534E' : inkColor,
                fontFamily: "'Caveat', cursive",
                fontSize: '1.15rem',
              }}
            >
              {caption}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

import type { StickerKind } from '../shared/types.ts';

interface StickerArtProps {
  kind: StickerKind;
  size?: number;
  className?: string;
}

export function StickerArt({ kind, size = 46, className = '' }: StickerArtProps) {
  switch (kind) {
    case 'cat':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Potpot cat sticker"
        >
          <circle cx="32" cy="34" r="22" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5" />
          <path d="M18 23 L20 10 L29 18 Z" fill="#F97316" />
          <path d="M35 18 L44 10 L46 23 Z" fill="#F97316" />
          <circle cx="32" cy="33" r="15" fill="#FB923C" />
          <path d="M29 18 L29 22 M32 17 L32 22 M35 18 L35 22" stroke="#C2410C" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="26.5" cy="32" r="2.2" fill="#431407" />
          <circle cx="37.5" cy="32" r="2.2" fill="#431407" />
          <ellipse cx="22.5" cy="36" rx="2.4" ry="1.4" fill="#FB7185" opacity="0.7" />
          <ellipse cx="41.5" cy="36" rx="2.4" ry="1.4" fill="#FB7185" opacity="0.7" />
          <path d="M30.5 34.5 L33.5 34.5 L32 36.3 Z" fill="#E11D48" />
          <path d="M29 37.5 Q30.5 39 32 37.2 Q33.5 39 35 37.5" stroke="#431407" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'cake':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Birthday cake sticker"
        >
          <rect x="13" y="30" width="38" height="22" rx="6" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.2" />
          <path d="M13 36 Q19 42 25 36 Q31 42 37 36 Q43 42 51 36 L51 30 L13 30 Z" fill="#FFF7ED" />
          <rect x="23" y="17" width="4" height="13" rx="2" fill="#FB7185" />
          <rect x="37" y="17" width="4" height="13" rx="2" fill="#38BDF8" />
          <path d="M25 8 C27 11 27 14 25 15 C23 14 23 11 25 8 Z" fill="#F59E0B" />
          <path d="M39 8 C41 11 41 14 39 15 C37 14 37 11 39 8 Z" fill="#F59E0B" />
          <rect x="9" y="52" width="46" height="4" rx="2" fill="#EA580C" />
        </svg>
      );
    case 'heart':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Heart sticker"
        >
          <path
            d="M32 53 C32 53 10 39 10 23 C10 15.5 16 10 23 10 C27.5 10 30.8 12.6 32 15.6 C33.2 12.6 36.5 10 41 10 C48 10 54 15.5 54 23 C54 39 32 53 32 53 Z"
            fill="#F43F5E"
            stroke="#9F1239"
            strokeWidth="2.2"
          />
          <path d="M18 20 C18 17 20.5 15 23.5 15" stroke="#FFE4E6" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'balloon':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Party balloon sticker"
        >
          <path d="M32 41 Q28 50 34 59" stroke="#78716C" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="24" rx="16" ry="19" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
          <path d="M30 43 L34 43 L32 40 Z" fill="#EA580C" />
          <path d="M23 16 C23 12 26 10 29 10" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Starburst sticker"
        >
          <path
            d="M32 7 L37.5 24.5 L55 30 L37.5 35.5 L32 53 L26.5 35.5 L9 30 L26.5 24.5 Z"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="14" r="3" fill="#F97316" />
          <circle cx="15" cy="48" r="2.5" fill="#FB7185" />
        </svg>
      );
    case 'flower':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Flower blossom sticker"
        >
          <circle cx="32" cy="16" r="9" fill="#FDA4AF" />
          <circle cx="47" cy="27" r="9" fill="#FDA4AF" />
          <circle cx="41" cy="44" r="9" fill="#FDA4AF" />
          <circle cx="23" cy="44" r="9" fill="#FDA4AF" />
          <circle cx="17" cy="27" r="9" fill="#FDA4AF" />
          <circle cx="32" cy="31" r="8.5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
        </svg>
      );
    case 'gift':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Gift box sticker"
        >
          <rect x="14" y="25" width="36" height="28" rx="4" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
          <rect x="11" y="20" width="42" height="9" rx="3" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
          <rect x="29" y="20" width="6" height="33" fill="#F43F5E" />
          <path d="M32 20 C24 10 18 14 23 20 M32 20 C40 10 46 14 41 20" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'party':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-label="Confetti popper sticker"
        >
          <path d="M14 50 L24 22 L42 40 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M21 31 L33 43 M18 40 L27 46" stroke="#FED7AA" strokeWidth="2" />
          <circle cx="44" cy="18" r="3" fill="#F43F5E" />
          <circle cx="51" cy="28" r="2.5" fill="#14B8A6" />
          <rect x="33" y="11" width="5" height="5" rx="1" transform="rotate(20 33 11)" fill="#FACC15" />
          <path d="M38 25 C43 20 48 21 51 17" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

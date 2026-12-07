import { useEffect, useState } from 'react';
import { ExternalLink, Film, Pause, Play, Video } from 'lucide-react';
import type { VideoPresetId } from '../shared/types.ts';
import { loadLocalMediaBlob } from '../utils/localMediaStore.ts';
import { isSafeHttpUrl } from './CardPhotoArt.tsx';

function parseEmbedVideo(rawUrl: string): {
  kind: 'youtube' | 'vimeo' | 'direct' | 'link';
  src: string;
} {
  const trimmed = rawUrl.trim();
  if (!isSafeHttpUrl(trimmed)) {
    return { kind: 'link', src: '' };
  }
  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube watch, youtu.be, or shorts
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0] || '';
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
        };
      }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = u.searchParams.get('v') || '';
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${v}?rel=0`,
        };
      }
      const parts = u.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'shorts' || parts[0] === 'embed') && /^[a-zA-Z0-9_-]{6,20}$/.test(parts[1] || '')) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${parts[1]}?rel=0`,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com') {
      const id = u.pathname.split('/').filter(Boolean)[0] || '';
      if (/^\d{4,14}$/.test(id)) {
        return {
          kind: 'vimeo',
          src: `https://player.vimeo.com/video/${id}`,
        };
      }
    }

    // Direct video file extension
    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u.pathname)) {
      return { kind: 'direct', src: u.href };
    }

    return { kind: 'link', src: u.href };
  } catch {
    return { kind: 'link', src: '' };
  }
}

interface CardVideoWidgetProps {
  roomId: string;
  pageId: string;
  videoPreset: VideoPresetId;
  videoUrl: string;
  videoTitle: string;
  localRevision?: number;
  accentBg: string;
  accentText: string;
  borderColor: string;
  inkColor: string;
  mutedColor: string;
}

export function CardVideoWidget({
  roomId,
  pageId,
  videoPreset,
  videoUrl,
  videoTitle,
  localRevision = 0,
  accentBg,
  accentText,
  borderColor,
  inkColor,
  mutedColor,
}: CardVideoWidgetProps) {
  const [localObjectUrl, setLocalObjectUrl] = useState<string | null>(null);
  const [reelPlaying, setReelPlaying] = useState(true);

  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;
    if (videoPreset === 'local') {
      void loadLocalMediaBlob(`${roomId}:${pageId}:video`).then((blob) => {
        if (cancelled) return;
        if (blob) {
          activeUrl = URL.createObjectURL(blob);
          setLocalObjectUrl(activeUrl);
        } else {
          setLocalObjectUrl(null);
        }
      });
    } else {
      setLocalObjectUrl(null);
    }
    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [roomId, pageId, videoPreset, localRevision]);

  if (videoPreset === 'none') return null;

  const title = videoTitle.trim() || 'Attached Celebration Video';

  if (videoPreset === 'local') {
    return (
      <div
        className="my-4 rounded-2xl border overflow-hidden"
        style={{ borderColor }}
        onClick={(e) => e.stopPropagation()}
      >
        {localObjectUrl ? (
          <video
            src={localObjectUrl}
            controls
            playsInline
            className="w-full max-h-64 bg-stone-950 object-contain"
          />
        ) : (
          <div className="h-44 flex flex-col items-center justify-center gap-2 px-4 text-center bg-stone-900/5">
            <Film className="w-7 h-7 opacity-60" style={{ color: mutedColor }} />
            <p className="text-xs font-medium" style={{ color: mutedColor }}>
              Upload a video clip in the Pages &amp; Media panel to preview it on this page.
            </p>
          </div>
        )}
        <div
          className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs border-t"
          style={{ borderColor, color: inkColor }}
        >
          <span className="font-semibold truncate">{title}</span>
          <span style={{ color: mutedColor }}>Device video clip</span>
        </div>
      </div>
    );
  }

  if (videoPreset === 'url') {
    const parsed = parseEmbedVideo(videoUrl);
    return (
      <div
        className="my-4 rounded-2xl border overflow-hidden"
        style={{ borderColor }}
        onClick={(e) => e.stopPropagation()}
      >
        {parsed.kind === 'youtube' || parsed.kind === 'vimeo' ? (
          <div className="aspect-video w-full bg-stone-950">
            <iframe
              src={parsed.src}
              title={title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : parsed.kind === 'direct' ? (
          <video
            src={parsed.src}
            controls
            playsInline
            className="w-full max-h-64 bg-stone-950 object-contain"
          />
        ) : parsed.src ? (
          <div
            className="p-4 flex items-center justify-between gap-3"
            style={{ backgroundColor: `${accentBg}12` }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: accentBg, color: accentText }}
              >
                <Video className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: inkColor }}>
                  {title}
                </p>
                <p className="text-xs truncate" style={{ color: mutedColor }}>
                  External video link attached
                </p>
              </div>
            </div>
            <a
              href={parsed.src}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              style={{ borderColor, color: inkColor }}
            >
              <span>Watch</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="h-40 flex flex-col items-center justify-center gap-2 px-4 text-center bg-stone-900/5">
            <Video className="w-7 h-7 opacity-60" style={{ color: mutedColor }} />
            <p className="text-xs font-medium" style={{ color: mutedColor }}>
              Paste a YouTube, Vimeo, or MP4 https:// link in Pages &amp; Media
            </p>
          </div>
        )}
        {parsed.src && parsed.kind !== 'link' && (
          <div
            className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs border-t"
            style={{ borderColor, color: inkColor }}
          >
            <span className="font-semibold truncate">{title}</span>
            <a
              href={videoUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium hover:underline shrink-0"
              style={{ color: mutedColor }}
            >
              <span>Open</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>
    );
  }

  // Built-in animated celebration reels ('lantern-wish' | 'sparkler-reel')
  const isLantern = videoPreset === 'lantern-wish';
  return (
    <div
      className="my-4 rounded-2xl border overflow-hidden"
      style={{ borderColor }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="relative h-48 sm:h-56 w-full overflow-hidden flex items-center justify-center"
        style={{
          background: isLantern
            ? 'linear-gradient(180deg, #0F172A 0%, #312E81 55%, #7C2D12 100%)'
            : 'linear-gradient(135deg, #2E1065 0%, #9F1239 55%, #EA580C 100%)',
        }}
      >
        <svg
          viewBox="0 0 400 220"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          aria-label={title}
        >
          {/* Twinkling stars */}
          <circle cx="54" cy="40" r="2.2" fill="#FDE68A" className={reelPlaying ? 'animate-pulse' : ''} />
          <circle cx="148" cy="28" r="1.8" fill="#FDE68A" className={reelPlaying ? 'animate-pulse' : ''} />
          <circle cx="290" cy="36" r="2.4" fill="#FDE68A" className={reelPlaying ? 'animate-pulse' : ''} />
          <circle cx="355" cy="72" r="1.8" fill="#FDBA74" className={reelPlaying ? 'animate-pulse' : ''} />

          {isLantern ? (
            <>
              {/* Animated floating sky lanterns */}
              <g className={reelPlaying ? 'animate-reel-float-1' : ''}>
                <rect x="86" y="102" width="32" height="44" rx="8" fill="#FB923C" stroke="#FED7AA" strokeWidth="1.5" />
                <ellipse cx="102" cy="144" rx="8" ry="4" fill="#FDE047" />
              </g>
              <g className={reelPlaying ? 'animate-reel-float-2' : ''}>
                <rect x="180" y="54" width="42" height="58" rx="10" fill="#F97316" stroke="#FEF08A" strokeWidth="2" />
                <ellipse cx="201" cy="110" rx="11" ry="5" fill="#FEF08A" />
                <path d="M196 80 C196 75 201 75 201 80 C201 75 206 75 206 80 C206 86 201 91 201 91 C201 91 196 86 196 80 Z" fill="#FFF7ED" />
              </g>
              <g className={reelPlaying ? 'animate-reel-float-3' : ''}>
                <rect x="282" y="116" width="28" height="38" rx="7" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.5" />
                <ellipse cx="296" cy="152" rx="7" ry="3.5" fill="#FEF08A" />
              </g>
            </>
          ) : (
            <>
              {/* Animated celebration sparklers & hearts */}
              <g className={reelPlaying ? 'animate-reel-spin' : ''} style={{ transformOrigin: '200px 104px' }}>
                <line x1="200" y1="54" x2="200" y2="154" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="150" y1="104" x2="250" y2="104" stroke="#FDBA74" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="165" y1="69" x2="235" y2="139" stroke="#F9A8D4" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="235" y1="69" x2="165" y2="139" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="200" cy="104" r="10" fill="#FFFBEB" />
              </g>
              <g className={reelPlaying ? 'animate-reel-float-1' : ''}>
                <path d="M98 122 C98 114 108 114 108 122 C108 114 118 114 118 122 C118 132 108 140 108 140 C108 140 98 132 98 122 Z" fill="#FB7185" />
              </g>
              <g className={reelPlaying ? 'animate-reel-float-2' : ''}>
                <path d="M294 90 C294 82 304 82 304 90 C304 82 314 82 314 90 C314 100 304 108 304 108 C304 108 294 100 294 90 Z" fill="#FACC15" />
              </g>
            </>
          )}
        </svg>

        <button
          type="button"
          onClick={() => setReelPlaying((p) => !p)}
          aria-label={reelPlaying ? 'Pause animated video reel' : 'Play animated video reel'}
          className="absolute bottom-3 left-3 min-h-[38px] px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/75 transition-colors"
        >
          {reelPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{reelPlaying ? 'Playing Reel' : 'Paused'}</span>
        </button>
      </div>
      <div
        className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs border-t"
        style={{ borderColor, color: inkColor }}
      >
        <span className="font-semibold truncate">{title}</span>
        <span style={{ color: mutedColor }}>Animated celebration clip</span>
      </div>
    </div>
  );
}

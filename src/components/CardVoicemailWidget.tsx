import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Mic, Pause, Play } from 'lucide-react';
import { DEFAULT_VOICEMAIL_WAVE } from '../shared/templates.ts';
import type { VoicemailMoodId } from '../shared/types.ts';
import { loadLocalMediaBlob } from '../utils/localMediaStore.ts';
import { playVoicemailMood, stopCardSong } from '../utils/meowAudio.ts';
import { isSafeHttpUrl } from './CardPhotoArt.tsx';

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

interface CardVoicemailWidgetProps {
  roomId: string;
  pageId: string;
  voicemailMood: VoicemailMoodId;
  voicemailUrl: string;
  voicemailTitle: string;
  voicemailSender: string;
  voicemailDurationSec: number;
  voicemailWave: number[];
  localRevision?: number;
  accentBg: string;
  accentText: string;
  borderColor: string;
  inkColor: string;
  mutedColor: string;
}

export function CardVoicemailWidget({
  roomId,
  pageId,
  voicemailMood,
  voicemailUrl,
  voicemailTitle,
  voicemailSender,
  voicemailDurationSec,
  voicemailWave,
  localRevision = 0,
  accentBg,
  accentText,
  borderColor,
  inkColor,
  mutedColor,
}: CardVoicemailWidgetProps) {
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressRatio, setProgressRatio] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const hasRemoteUrl = isSafeHttpUrl(voicemailUrl);
  const hasBuiltInMood = voicemailMood !== 'none';

  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;
    void loadLocalMediaBlob(`${roomId}:${pageId}:voice`).then((blob) => {
      if (cancelled) return;
      if (blob) {
        activeUrl = URL.createObjectURL(blob);
        setLocalAudioUrl(activeUrl);
      } else {
        setLocalAudioUrl(null);
      }
    });
    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [roomId, pageId, localRevision]);

  useEffect(() => {
    setIsPlaying(false);
    setProgressRatio(0);
    return () => {
      stopCardSong();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [roomId, pageId, voicemailMood, voicemailUrl, localAudioUrl]);

  const audioSrc = hasRemoteUrl ? voicemailUrl.trim() : localAudioUrl;
  const hasAnyVoicemail =
    Boolean(audioSrc) || hasBuiltInMood || voicemailTitle.trim().length > 0;

  if (!hasAnyVoicemail) return null;

  const wave =
    Array.isArray(voicemailWave) && voicemailWave.length > 0
      ? voicemailWave
      : DEFAULT_VOICEMAIL_WAVE;

  const togglePlay = () => {
    if (audioSrc && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        stopCardSong();
        void audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      }
      return;
    }

    if (hasBuiltInMood) {
      if (isPlaying) {
        stopCardSong();
        setIsPlaying(false);
        setProgressRatio(0);
      } else {
        setIsPlaying(true);
        setProgressRatio(0.4);
        playVoicemailMood(voicemailMood, () => {
          setIsPlaying(false);
          setProgressRatio(0);
        });
      }
    }
  };

  const displayTitle = voicemailTitle.trim() || 'Recorded Voice Message';
  const displaySender = voicemailSender.trim() || 'Voice Note';

  return (
    <div
      className="my-4 rounded-2xl border p-3.5 sm:p-4 space-y-2.5"
      style={{
        borderColor,
        backgroundColor: `${accentBg}12`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (el.duration && Number.isFinite(el.duration)) {
              setProgressRatio(el.currentTime / el.duration);
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
            setProgressRatio(0);
          }}
        />
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!audioSrc && !hasBuiltInMood}
            aria-label={isPlaying ? 'Pause voicemail' : 'Play voicemail'}
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-xs disabled:opacity-50"
            style={{ backgroundColor: accentBg, color: accentText }}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <div className="min-w-0">
            <div
              className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5"
              style={{ color: inkColor }}
            >
              <Mic className="w-3.5 h-3.5 shrink-0" style={{ color: accentBg }} />
              <span className="truncate">{displayTitle}</span>
            </div>
            <div className="text-[11px] truncate" style={{ color: mutedColor }}>
              From {displaySender}
              {voicemailDurationSec > 0 ? ` · ${formatSeconds(voicemailDurationSec)}` : ''}
              {!audioSrc && hasBuiltInMood ? ' · Built-in greeting' : ''}
              {localAudioUrl && !hasRemoteUrl ? ' · Saved on this device' : ''}
            </div>
          </div>
        </div>

        {hasRemoteUrl && (
          <a
            href={voicemailUrl.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 shrink-0"
            style={{ borderColor, color: mutedColor }}
          >
            <span>Audio</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {/* Tactile Waveform Strip */}
      <div
        className="h-9 flex items-center gap-1 px-1"
        aria-hidden="true"
      >
        {wave.map((bar, idx) => {
          const filled = idx / wave.length <= progressRatio;
          const heightPct = Math.min(100, Math.max(18, bar));
          return (
            <span
              key={idx}
              className={`flex-1 rounded-full transition-all duration-150 ${
                isPlaying ? 'animate-pulse' : ''
              }`}
              style={{
                height: `${heightPct}%`,
                backgroundColor: filled || isPlaying ? accentBg : `${accentBg}44`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ExternalLink, Music2, Pause, Play } from 'lucide-react';
import type { SongPresetId } from '../shared/types.ts';
import { playCardSong, stopCardSong } from '../utils/meowAudio.ts';
import { isSafeHttpUrl } from './CardPhotoArt.tsx';

interface CardSongBarProps {
  songPreset: SongPresetId;
  songUrl: string;
  songTitle: string;
  songArtist: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  inkColor: string;
  mutedColor: string;
}

export function CardSongBar({
  songPreset,
  songUrl,
  songTitle,
  songArtist,
  accentBg,
  accentText,
  borderColor,
  inkColor,
  mutedColor,
}: CardSongBarProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const hasValidLink = isSafeHttpUrl(songUrl);
  const hasBuiltInTune = songPreset !== 'none';

  useEffect(() => {
    return () => {
      stopCardSong();
    };
  }, [songPreset]);

  if (!hasValidLink && !hasBuiltInTune && !songTitle.trim()) {
    return null;
  }

  const togglePlay = () => {
    if (!hasBuiltInTune) return;
    if (isPlaying) {
      stopCardSong();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playCardSong(songPreset, () => setIsPlaying(false));
    }
  };

  const displayTitle = songTitle.trim() || 'Attached Celebration Song';
  const displayArtist = songArtist.trim() || (hasBuiltInTune ? 'potpot Music Box' : 'Shared Music Link');

  return (
    <div
      className="my-5 rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3"
      style={{
        borderColor,
        backgroundColor: `${accentBg}10`,
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        {hasBuiltInTune ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label={isPlaying ? 'Pause card melody' : 'Play card melody'}
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-xs"
            style={{
              backgroundColor: accentBg,
              color: accentText,
            }}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
        ) : (
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: accentBg,
              color: accentText,
            }}
            aria-hidden="true"
          >
            <Music2 className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0">
          <div
            className="text-xs sm:text-sm font-semibold truncate"
            style={{ color: inkColor }}
          >
            {displayTitle}
          </div>
          <div
            className="text-[11px] sm:text-xs truncate"
            style={{ color: mutedColor }}
          >
            {isPlaying ? 'Playing music box melody...' : displayArtist}
          </div>
        </div>
      </div>

      {hasValidLink && (
        <a
          href={songUrl.trim()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors hover:opacity-85 whitespace-nowrap"
          style={{
            borderColor,
            color: mutedColor,
          }}
        >
          <span>Listen</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}

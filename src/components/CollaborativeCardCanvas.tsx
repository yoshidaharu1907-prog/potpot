import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  FONT_OPTIONS,
  PALETTE_OPTIONS,
  createPageFromLayout,
} from '../shared/templates.ts';
import type {
  CardDocument,
  CardPage,
  CardPatternId,
  CardSticker,
  CollaboratorPresence,
} from '../shared/types.ts';
import { playPageTurnSound } from '../utils/meowAudio.ts';
import { CardPhotoArt } from './CardPhotoArt.tsx';
import { CardSongBar } from './CardSongBar.tsx';
import { CardVideoWidget } from './CardVideoWidget.tsx';
import { CardVoicemailWidget } from './CardVoicemailWidget.tsx';
import { StickerArt } from './StickerArt.tsx';

interface CollaborativeCardCanvasProps {
  card: CardDocument;
  activePageIndex: number;
  onPageChange: (nextIndex: number) => void;
  otherUsers: CollaboratorPresence[];
  readOnly: boolean;
  localMediaRevision?: number;
  onPatch: (patch: Partial<CardDocument>) => void;
  onUpdatePage: (pageIndex: number, patch: Partial<CardPage>) => void;
  onCursorMove: (x: number, y: number, active: boolean, field?: string | null) => void;
  onTypingField: (field: string | null) => void;
  onUpsertSticker: (sticker: CardSticker) => void;
  onRemoveSticker: (stickerId: string) => void;
}

function getPatternStyle(pattern: CardPatternId, accentColor: string): React.CSSProperties {
  const encodedColor = encodeURIComponent(accentColor);
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${accentColor}26 2px, transparent 2px)`,
        backgroundSize: '20px 20px',
      };
    case 'stripes':
      return {
        backgroundImage: `repeating-linear-gradient(135deg, ${accentColor}14 0px, ${accentColor}14 8px, transparent 8px, transparent 22px)`,
      };
    case 'hearts':
      return {
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M18 27 C18 27 8 20 8 13.5 C8 10.5 10.5 8 13.5 8 C15.4 8 17 9.1 18 10.6 C19 9.1 20.6 8 22.5 8 C25.5 8 28 10.5 28 13.5 C28 20 18 27 18 27 Z' fill='${encodedColor}' fill-opacity='0.14'/%3E%3C/svg%3E")`,
        backgroundSize: '36px 36px',
      };
    case 'stars':
      return {
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M20 7 L22.5 15.5 L31 18 L22.5 20.5 L20 29 L17.5 20.5 L9 18 L17.5 15.5 Z' fill='${encodedColor}' fill-opacity='0.18'/%3E%3C/svg%3E")`,
        backgroundSize: '40px 40px',
      };
    case 'plain':
    default:
      return {};
  }
}

export function CollaborativeCardCanvas({
  card,
  activePageIndex,
  onPageChange,
  otherUsers,
  readOnly,
  localMediaRevision = 0,
  onPatch,
  onUpdatePage,
  onCursorMove,
  onTypingField,
  onUpsertSticker,
  onRemoveSticker,
}: CollaborativeCardCanvasProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [poppedStickerId, setPoppedStickerId] = useState<string | null>(null);
  const [cardTapeIdx, setCardTapeIdx] = useState<number>(0);
  const [readingZoomStep, setReadingZoomStep] = useState<number>(1);
  const [dragTiltDeg, setDragTiltDeg] = useState<number>(0);
  const [turnAnim, setTurnAnim] = useState<{
    leafPage: CardPage;
    direction: 'next' | 'prev';
    animKey: number;
  } | null>(null);

  useEffect(() => {
    if (readOnly) {
      setReadingZoomStep(1);
    } else {
      setReadingZoomStep(0);
    }
  }, [readOnly]);

  const draggingStickerRef = useRef<{
    sticker: CardSticker;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const swipeTurnRef = useRef<{
    startX: number;
    startY: number;
    pointerId: number;
  } | null>(null);

  const pages: CardPage[] =
    Array.isArray(card.pages) && card.pages.length > 0
      ? card.pages
      : [
          createPageFromLayout('cover-letter', {
            id: 'pg-cover',
            title: 'Cover Letter',
            palette: card.palette,
            font: card.font,
            pattern: card.pattern,
            textAlign: card.textAlign,
            headline: card.headline,
            body: card.message,
            footerNote: card.sender,
            photoPreset: card.photoPreset,
            photoUrl: card.photoUrl,
            photoCaption: card.photoCaption,
            photoFrame: card.photoFrame,
            songPreset: card.songPreset,
            songUrl: card.songUrl,
            songTitle: card.songTitle,
            songArtist: card.songArtist,
          }),
        ];

  const safePageIdx = Math.min(pages.length - 1, Math.max(0, activePageIndex));
  const activePage = pages[safePageIdx];
  const prevRenderedIdxRef = useRef<number>(safePageIdx);
  const prevRoomIdRef = useRef<string>(card.roomId);
  const prevPageSnapshotRef = useRef<CardPage>(activePage);

  useEffect(() => {
    if (prevRoomIdRef.current !== card.roomId) {
      prevRoomIdRef.current = card.roomId;
      prevRenderedIdxRef.current = safePageIdx;
      prevPageSnapshotRef.current = activePage;
      setTurnAnim(null);
      return undefined;
    }

    const prevIdx = prevRenderedIdxRef.current;
    if (prevIdx !== safePageIdx) {
      const prevPg = prevPageSnapshotRef.current ?? activePage;
      const direction: 'next' | 'prev' = safePageIdx > prevIdx ? 'next' : 'prev';
      setTurnAnim({
        leafPage: direction === 'next' ? prevPg : activePage,
        direction,
        animKey: Date.now(),
      });
      prevRenderedIdxRef.current = safePageIdx;
      prevPageSnapshotRef.current = activePage;
      const t = setTimeout(() => setTurnAnim(null), 600);
      return () => clearTimeout(t);
    }
    prevPageSnapshotRef.current = activePage;
    return undefined;
  }, [card.roomId, safePageIdx, activePage]);

  const flipToPage = (targetIndex: number) => {
    const clamped = Math.min(pages.length - 1, Math.max(0, targetIndex));
    if (clamped === safePageIdx) return;
    playPageTurnSound();
    onPageChange(clamped);
  };

  const palette =
    PALETTE_OPTIONS.find((p) => p.id === activePage.palette) ?? PALETTE_OPTIONS[0];
  const fontOpt =
    FONT_OPTIONS.find((f) => f.id === activePage.font) ?? FONT_OPTIONS[0];
  const isCentered = activePage.textAlign === 'center';

  const getRelativePercent = (clientX: number, clientY: number) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 50, y: 50 };
    }
    const x = Math.min(98, Math.max(2, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(98, Math.max(2, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('input, textarea, button, a, video, audio, iframe, [data-sticker="true"]')
    ) {
      return;
    }
    swipeTurnRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      pointerId: e.pointerId,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { x, y } = getRelativePercent(e.clientX, e.clientY);
    onCursorMove(x, y, true);

    if (draggingStickerRef.current && !readOnly) {
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dxPct = ((e.clientX - draggingStickerRef.current.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - draggingStickerRef.current.startY) / rect.height) * 100;
      const nextX = Math.min(94, Math.max(6, draggingStickerRef.current.origX + dxPct));
      const nextY = Math.min(94, Math.max(6, draggingStickerRef.current.origY + dyPct));
      onUpsertSticker({
        ...draggingStickerRef.current.sticker,
        x: Math.round(nextX * 10) / 10,
        y: Math.round(nextY * 10) / 10,
      });
      return;
    }

    if (swipeTurnRef.current && pages.length > 1) {
      const dx = e.clientX - swipeTurnRef.current.startX;
      const dy = e.clientY - swipeTurnRef.current.startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        const clampedTilt = Math.max(-18, Math.min(18, dx / 10));
        setDragTiltDeg(clampedTilt);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingStickerRef.current = null;
    if (swipeTurnRef.current) {
      const dx = e.clientX - swipeTurnRef.current.startX;
      const dy = e.clientY - swipeTurnRef.current.startY;
      swipeTurnRef.current = null;
      setDragTiltDeg(0);
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0 && safePageIdx < pages.length - 1) {
          flipToPage(safePageIdx + 1);
        } else if (dx > 0 && safePageIdx > 0) {
          flipToPage(safePageIdx - 1);
        }
      }
    }
  };

  const handlePointerLeave = () => {
    draggingStickerRef.current = null;
    swipeTurnRef.current = null;
    setDragTiltDeg(0);
    onCursorMove(50, 50, false);
  };

  const typingUsersFor = (field: string) =>
    otherUsers.filter((u) => u.typingField === field);

  const getTemplateFrameClass = () => {
    switch (card.template) {
      case 'velvet-heart':
        return 'rounded-[2rem] sm:rounded-[3rem]';
      case 'sunlit-editorial':
        return 'rounded-xl';
      case 'polaroid-memory':
        return 'rounded-2xl pb-8 sm:pb-12';
      case 'midnight-toast':
        return 'rounded-3xl';
      case 'botanical-note':
        return 'rounded-[24px]';
      case 'tangerine-bash':
      default:
        return 'rounded-3xl';
    }
  };

  const readableBodyFonts = new Set([
    'caveat',
    'patrick',
    'courgette',
    'amatic',
    'fraunces',
    'playfair',
    'cormorant',
    'bricolage',
    'fredoka',
    'jakarta',
  ]);
  const bodyFontFamily = readableBodyFonts.has(activePage.font)
    ? fontOpt.fontFamily
    : "'Plus Jakarta Sans', sans-serif";
  const baseBodyRem =
    activePage.font === 'caveat' || activePage.font === 'amatic'
      ? 1.35
      : activePage.font === 'patrick' || activePage.font === 'courgette'
      ? 1.18
      : 1.06;
  const zoomMultiplier = readOnly
    ? readingZoomStep === 0
      ? 1.05
      : readingZoomStep === 1
      ? 1.24
      : readingZoomStep === 2
      ? 1.42
      : 1.6
    : 1;
  const bodyFontSize = `${(baseBodyRem * zoomMultiplier).toFixed(2)}rem`;
  const headlineScaleClass = readOnly
    ? readingZoomStep >= 2
      ? 'text-4xl sm:text-5xl md:text-6xl'
      : 'text-3xl sm:text-5xl'
    : 'text-3xl sm:text-4xl md:text-5xl';

  const photoNode = (
    <CardPhotoArt
      key={`${activePage.id}-${activePage.photoPreset}-${activePage.photoUrl}`}
      preset={activePage.photoPreset || 'none'}
      photoUrl={activePage.photoUrl || ''}
      caption={activePage.photoCaption || ''}
      frame={activePage.photoFrame || 'polaroid'}
      accentColor={palette.accentBg}
      borderColor={palette.borderColor}
      mutedColor={palette.mutedText}
      inkColor={palette.inkText}
    />
  );

  const songNode = (
    <CardSongBar
      songPreset={activePage.songPreset || 'none'}
      songUrl={activePage.songUrl || ''}
      songTitle={activePage.songTitle || ''}
      songArtist={activePage.songArtist || ''}
      accentBg={palette.accentBg}
      accentText={palette.accentText}
      borderColor={palette.borderColor}
      inkColor={palette.inkText}
      mutedColor={palette.mutedText}
    />
  );

  const videoNode = (
    <CardVideoWidget
      roomId={card.roomId}
      pageId={activePage.id}
      videoPreset={activePage.videoPreset || 'none'}
      videoUrl={activePage.videoUrl || ''}
      videoTitle={activePage.videoTitle || ''}
      localRevision={localMediaRevision}
      accentBg={palette.accentBg}
      accentText={palette.accentText}
      borderColor={palette.borderColor}
      inkColor={palette.inkText}
      mutedColor={palette.mutedText}
    />
  );

  const voicemailNode = (
    <CardVoicemailWidget
      roomId={card.roomId}
      pageId={activePage.id}
      voicemailMood={activePage.voicemailMood || 'none'}
      voicemailUrl={activePage.voicemailUrl || ''}
      voicemailTitle={activePage.voicemailTitle || ''}
      voicemailSender={activePage.voicemailSender || ''}
      voicemailDurationSec={activePage.voicemailDurationSec || 0}
      voicemailWave={activePage.voicemailWave || []}
      localRevision={localMediaRevision}
      accentBg={palette.accentBg}
      accentText={palette.accentText}
      borderColor={palette.borderColor}
      inkColor={palette.inkText}
      mutedColor={palette.mutedText}
    />
  );

  const renderPageMediaOrdered = () => {
    switch (activePage.layout) {
      case 'photo-story':
        return (
          <>
            {photoNode}
            {songNode}
            {videoNode}
            {voicemailNode}
          </>
        );
      case 'video-stage':
        return (
          <>
            {videoNode}
            {voicemailNode}
            {songNode}
            {photoNode}
          </>
        );
      case 'voice-note':
        return (
          <>
            {voicemailNode}
            {songNode}
            {photoNode}
            {videoNode}
          </>
        );
      case 'cover-letter':
      case 'memory-spread':
      default:
        return (
          <>
            {photoNode}
            {songNode}
            {videoNode}
            {voicemailNode}
          </>
        );
    }
  };

  const leafPalette = turnAnim
    ? PALETTE_OPTIONS.find((p) => p.id === turnAnim.leafPage.palette) ?? palette
    : palette;
  const leafFont = turnAnim
    ? FONT_OPTIONS.find((f) => f.id === turnAnim.leafPage.font) ?? fontOpt
    : fontOpt;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Reading Mode Zoom Bar */}
      {readOnly && (
        <div className="mb-4 w-full max-w-3xl flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white/90 border border-orange-200/80 shadow-2xs">
          <span className="text-xs font-medium text-stone-600">
            Reading mode · Tap message or adjust zoom
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={readingZoomStep <= 0}
              onClick={() => setReadingZoomStep((z) => Math.max(0, z - 1))}
              aria-label="Zoom out message"
              className="min-w-[36px] min-h-[36px] rounded-xl border border-stone-200 bg-white hover:border-orange-400 flex items-center justify-center text-stone-700 disabled:opacity-40"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-stone-800 tabular-nums px-1.5">
              {Math.round(zoomMultiplier * 100)}%
            </span>
            <button
              type="button"
              disabled={readingZoomStep >= 3}
              onClick={() => setReadingZoomStep((z) => Math.min(3, z + 1))}
              aria-label="Zoom in message"
              className="min-w-[36px] min-h-[36px] rounded-xl border border-stone-200 bg-white hover:border-orange-400 flex items-center justify-center text-stone-700 disabled:opacity-40"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3D Perspective Greeting Card Book Stage */}
      <div
        className={`card-book-stage relative w-full transition-all duration-300 ${
          readOnly ? 'max-w-3xl' : 'max-w-2xl'
        }`}
      >
        {/* Stacked Card Thickness Effect Behind Right Edge */}
        {pages.length > 1 && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 opacity-60 border ${getTemplateFrameClass()}`}
            style={{
              backgroundColor: palette.surfaceBg,
              borderColor: palette.borderColor,
            }}
          />
        )}

        {/* Active Interactive Page Canvas */}
        <div
          ref={cardRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onClick={() => setSelectedStickerId(null)}
          className={`relative w-full transition-all duration-300 shadow-lg border select-none touch-pan-y overflow-visible ${getTemplateFrameClass()} ${
            turnAnim?.direction === 'next' ? 'page-reveal-next' : ''
          }`}
          style={{
            backgroundColor: palette.surfaceBg,
            borderColor: palette.borderColor,
            color: palette.inkText,
            transformOrigin: 'center top',
            transform:
              dragTiltDeg !== 0
                ? `rotateY(${dragTiltDeg}deg)`
                : readOnly && readingZoomStep >= 1
                ? 'scale(1.02)'
                : undefined,
            ...getPatternStyle(activePage.pattern || 'dots', palette.accentBg),
          }}
        >
          {/* Left Spine Fold Highlight */}
          {pages.length > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 bottom-3 left-0 w-4 rounded-l-3xl"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.09) 0%, rgba(0,0,0,0.02) 45%, transparent 100%)',
              }}
            />
          )}

          {/* Template Decorative Inner Paper */}
          <div
            className={`m-3 sm:m-5 p-5 sm:p-9 relative transition-all duration-300 ${
              card.template === 'velvet-heart'
                ? 'rounded-[1.5rem] sm:rounded-[2.25rem] border-2'
                : card.template === 'polaroid-memory'
                ? 'rounded-xl border shadow-sm'
                : card.template === 'tangerine-bash'
                ? 'rounded-2xl border-2 border-dashed'
                : 'rounded-xl border'
            }`}
            style={{
              backgroundColor: palette.innerBg,
              borderColor: palette.borderColor,
            }}
          >
            {/* Interactive Scrapbook Corner Washi Tape Tabs */}
            {(() => {
              const cardTapes = [
                {
                  bg: '#FDBA74',
                  pattern: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0 5px, transparent 5px 10px)',
                },
                {
                  bg: '#FDA4AF',
                  pattern: 'radial-gradient(rgba(255,255,255,0.75) 1.5px, transparent 1.5px)',
                },
                {
                  bg: '#7DD3FC',
                  pattern: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.48) 0 5px, transparent 5px 10px)',
                },
                {
                  bg: '#A7F3D0',
                  pattern: 'linear-gradient(90deg, rgba(255,255,255,0.4) 50%, transparent 50%)',
                },
              ];
              const tape = cardTapes[cardTapeIdx % cardTapes.length];
              return (
                <>
                  <button
                    type="button"
                    aria-label="Change left corner washi tape"
                    title="Tap to change washi tape"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardTapeIdx((i) => i + 1);
                    }}
                    className="absolute -top-2.5 left-5 z-20 w-14 h-4 -rotate-12 opacity-90 shadow-xs hover:scale-105 transition-transform cursor-pointer"
                    style={{
                      backgroundColor: tape.bg,
                      backgroundImage: tape.pattern,
                      backgroundSize: '10px 10px',
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Change right corner washi tape"
                    title="Tap to change washi tape"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardTapeIdx((i) => i + 1);
                    }}
                    className="absolute -top-2.5 right-5 z-20 w-14 h-4 rotate-12 opacity-90 shadow-xs hover:scale-105 transition-transform cursor-pointer"
                    style={{
                      backgroundColor: tape.bg,
                      backgroundImage: tape.pattern,
                      backgroundSize: '10px 10px',
                    }}
                  />
                </>
              );
            })()}
            {/* Top Page Header Line */}
            <div
              className="flex items-center justify-between gap-3 pb-4 border-b"
              style={{ borderColor: palette.borderColor }}
            >
              <span
                className="text-xs font-semibold tracking-wide truncate"
                style={{ color: palette.mutedText }}
              >
                {safePageIdx === 0
                  ? card.occasion === 'valentines'
                    ? "Valentine's Edition"
                    : card.occasion === 'thankyou'
                    ? 'Gratitude Note'
                    : `${card.occasion} Card`
                  : activePage.title}
                {pages.length > 1 ? ` · Page ${safePageIdx + 1} of ${pages.length}` : ''}
              </span>

              {safePageIdx === 0 ? (
                readOnly ? (
                  <span className="text-xs font-medium shrink-0" style={{ color: palette.mutedText }}>
                    {card.dateLabel}
                  </span>
                ) : (
                  <input
                    type="text"
                    aria-label="Card date"
                    value={card.dateLabel}
                    onChange={(e) => onPatch({ dateLabel: e.target.value })}
                    onFocus={() => onTypingField('dateLabel')}
                    onBlur={() => onTypingField(null)}
                    className="text-right text-xs font-medium bg-transparent border-b border-transparent focus:border-orange-400 focus:outline-none px-1 py-0.5 w-36 transition-colors"
                    style={{ color: palette.mutedText }}
                    placeholder="Add date..."
                  />
                )
              ) : (
                <span className="text-xs font-medium shrink-0 capitalize" style={{ color: palette.mutedText }}>
                  {activePage.layout.replace('-', ' ')}
                </span>
              )}
            </div>

            {/* Recipient Line on Cover Page */}
            {safePageIdx === 0 && (
              <div className={`mt-5 relative ${isCentered ? 'text-center' : 'text-left'}`}>
                {typingUsersFor('recipient').length > 0 && (
                  <span
                    className="block text-[11px] font-medium mb-1"
                    style={{ color: typingUsersFor('recipient')[0].color }}
                  >
                    {typingUsersFor('recipient').map((u) => u.name).join(', ')} editing...
                  </span>
                )}
                {readOnly ? (
                  card.recipient ? (
                    <p
                      className="font-medium transition-all duration-300"
                      style={{
                        color: palette.mutedText,
                        fontSize: `${(1 * zoomMultiplier).toFixed(2)}rem`,
                      }}
                    >
                      {card.recipient}
                    </p>
                  ) : null
                ) : (
                  <input
                    type="text"
                    aria-label="Recipient name"
                    value={card.recipient}
                    onChange={(e) => onPatch({ recipient: e.target.value })}
                    onFocus={() => onTypingField('recipient')}
                    onBlur={() => onTypingField(null)}
                    placeholder="To: My best friend..."
                    className={`w-full min-h-[44px] text-sm sm:text-base font-medium bg-transparent rounded-lg px-2 -mx-2 focus:outline-none focus:ring-2 focus:ring-orange-400/70 transition-shadow ${
                      isCentered ? 'text-center' : 'text-left'
                    }`}
                    style={{ color: palette.mutedText }}
                  />
                )}
              </div>
            )}

            {/* Page Expressive Headline */}
            <div className={`mt-3 relative ${isCentered ? 'text-center' : 'text-left'}`}>
              {typingUsersFor(`page:${activePage.id}:headline`).length > 0 && (
                <span
                  className="block text-[11px] font-medium mb-1"
                  style={{ color: typingUsersFor(`page:${activePage.id}:headline`)[0].color }}
                >
                  {typingUsersFor(`page:${activePage.id}:headline`).map((u) => u.name).join(', ')} typing...
                </span>
              )}
              {readOnly ? (
                activePage.headline ? (
                  <h2
                    className={`leading-tight transition-all duration-300 ${headlineScaleClass} ${fontOpt.headlineClass}`}
                    style={{
                      fontFamily: fontOpt.fontFamily,
                      color: palette.inkText,
                      textWrap: 'balance',
                    }}
                  >
                    {activePage.headline}
                  </h2>
                ) : null
              ) : (
                <textarea
                  aria-label="Page headline"
                  rows={2}
                  value={activePage.headline}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { headline: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:headline`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Card title (optional)..."
                  className={`w-full resize-none bg-transparent rounded-xl px-2 py-1 -mx-2 text-3xl sm:text-4xl md:text-5xl leading-tight focus:outline-none focus:ring-2 focus:ring-orange-400/70 ${
                    fontOpt.headlineClass
                  } ${isCentered ? 'text-center' : 'text-left'}`}
                  style={{
                    fontFamily: fontOpt.fontFamily,
                    color: palette.inkText,
                  }}
                />
              )}
            </div>

            {/* Divider Accent Line */}
            <div
              className={`my-4 flex items-center gap-3 ${
                isCentered ? 'justify-center' : ''
              }`}
              aria-hidden="true"
            >
              {isCentered && (
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: palette.borderColor }}
                />
              )}
              <div
                className="h-1 w-12 rounded-full"
                style={{ backgroundColor: palette.accentBg }}
              />
              <div
                className="h-px flex-1"
                style={{ backgroundColor: palette.borderColor }}
              />
            </div>

            {/* Custom Page Media (Photo, Song, Video, Voicemail arranged per page layout) */}
            {renderPageMediaOrdered()}

            {/* Unlimited Multi-Paragraph Page Body (Zooms in Reading Mode!) */}
            <div className="relative mt-3">
              {readOnly ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReadingZoomStep((z) => (z >= 3 ? 1 : z + 1));
                  }}
                  title="Tap message to zoom closer"
                  className={`w-full text-left cursor-zoom-in rounded-2xl p-2 -mx-2 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                    isCentered ? 'text-center' : 'text-left'
                  }`}
                >
                  <p
                    className={`leading-relaxed whitespace-pre-wrap min-h-[120px] transition-all duration-300 ${
                      isCentered ? 'text-center' : 'text-left'
                    } ${!activePage.body.trim() ? 'opacity-60' : ''}`}
                    style={{
                      color: palette.inkText,
                      fontFamily: bodyFontFamily,
                      fontSize: bodyFontSize,
                      lineHeight: readingZoomStep >= 2 ? 1.7 : 1.6,
                    }}
                  >
                    {activePage.body.trim() ? activePage.body : 'write your message here.'}
                  </p>
                </button>
              ) : (
                <textarea
                  aria-label="Page message body"
                  rows={6}
                  value={activePage.body}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { body: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:body`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="write your message here."
                  className={`w-full min-h-[160px] resize-y bg-transparent rounded-xl px-2 py-2 -mx-2 text-base sm:text-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-400/70 ${
                    isCentered ? 'text-center' : 'text-left'
                  }`}
                  style={{
                    color: palette.inkText,
                    fontFamily: bodyFontFamily,
                    fontSize: bodyFontSize,
                  }}
                />
              )}
            </div>

            {/* Page Footer / Signature */}
            <div
              className="mt-5 pt-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              style={{ borderColor: palette.borderColor }}
            >
              <div className="flex-1">
                {readOnly ? (
                  activePage.footerNote ? (
                    <p
                      className={`font-semibold transition-all duration-300 ${
                        isCentered ? 'text-center sm:text-left' : ''
                      }`}
                      style={{
                        fontFamily: fontOpt.fontFamily,
                        color: palette.mutedText,
                        fontSize: `${(1.15 * zoomMultiplier).toFixed(2)}rem`,
                      }}
                    >
                      {activePage.footerNote}
                    </p>
                  ) : null
                ) : (
                  <input
                    type="text"
                    aria-label="Page signature or footer"
                    value={activePage.footerNote}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { footerNote: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:footerNote`)}
                    onBlur={() => onTypingField(null)}
                    placeholder="From: Your name (optional)..."
                    className="w-full min-h-[44px] text-lg sm:text-xl font-semibold bg-transparent rounded-lg px-2 -mx-2 focus:outline-none focus:ring-2 focus:ring-orange-400/70"
                    style={{
                      fontFamily: fontOpt.fontFamily,
                      color: palette.mutedText,
                    }}
                  />
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="inline-block px-2.5 py-0.5 rounded-md border border-dashed text-[10px] font-semibold tracking-wider uppercase -rotate-2 opacity-75"
                  style={{
                    borderColor: palette.borderColor,
                    color: palette.mutedText,
                  }}
                >
                  Handmade · potpot
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Curled Page Corner (Click to flip forward!) */}
          {safePageIdx < pages.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                flipToPage(safePageIdx + 1);
              }}
              aria-label="Turn to next page"
              title="Turn to next page"
              className="group absolute bottom-0 right-0 z-20 w-14 h-14 sm:w-16 sm:h-16 overflow-hidden rounded-br-3xl focus:outline-none"
            >
              <span
                className="block w-full h-full transition-transform duration-200 group-hover:scale-110 origin-bottom-right"
                style={{
                  background: `linear-gradient(135deg, transparent 48%, ${palette.borderColor} 49%, ${palette.innerBg} 53%, ${palette.accentBg}30 100%)`,
                  boxShadow: '-3px -3px 8px rgba(0,0,0,0.08)',
                }}
              />
            </button>
          )}

          {/* Stickers Layer */}
          {card.stickers.map((sticker) => {
            const isSelected = selectedStickerId === sticker.id && !readOnly;
            return (
              <div
                key={sticker.id}
                data-sticker="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setPoppedStickerId(sticker.id);
                  setTimeout(() => {
                    setPoppedStickerId((cur) => (cur === sticker.id ? null : cur));
                  }, 460);
                  if (!readOnly) setSelectedStickerId(sticker.id);
                }}
                onPointerDown={(e) => {
                  if (readOnly) return;
                  e.stopPropagation();
                  setSelectedStickerId(sticker.id);
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  draggingStickerRef.current = {
                    sticker,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: sticker.x,
                    origY: sticker.y,
                  };
                }}
                className={`absolute z-10 select-none ${
                  readOnly
                    ? 'cursor-pointer'
                    : 'cursor-grab active:cursor-grabbing touch-none'
                } ${
                  isSelected ? 'ring-2 ring-orange-500 rounded-xl bg-white/40' : ''
                }`}
                style={{
                  left: `${sticker.x}%`,
                  top: `${sticker.y}%`,
                  transform: `translate(-50%, -50%) scale(${sticker.scale}) rotate(${sticker.rotation}deg)`,
                }}
              >
                <div
                  className={`scrapbook-diecut ${
                    poppedStickerId === sticker.id ? 'animate-sticker-pop' : ''
                  }`}
                >
                  <StickerArt kind={sticker.kind} size={52} />
                </div>

                {isSelected && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-0.5 bg-stone-900 text-white rounded-xl p-1 shadow-md">
                    <button
                      type="button"
                      aria-label="Shrink sticker"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpsertSticker({
                          ...sticker,
                          scale: Math.max(0.6, Math.round((sticker.scale - 0.15) * 100) / 100),
                        });
                      }}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-stone-700"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Enlarge sticker"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpsertSticker({
                          ...sticker,
                          scale: Math.min(1.75, Math.round((sticker.scale + 0.15) * 100) / 100),
                        });
                      }}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-stone-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Rotate sticker"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpsertSticker({
                          ...sticker,
                          rotation: ((sticker.rotation + 15 + 45) % 90) - 45,
                        });
                      }}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-stone-700"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove sticker"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSticker(sticker.id);
                        setSelectedStickerId(null);
                      }}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-rose-300 hover:bg-stone-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Live Collaborator Cursors Overlay */}
          {otherUsers.map((user) => {
            if (!user.cursor || !user.cursor.active) return null;
            return (
              <div
                key={user.socketId}
                className="pointer-events-none absolute z-30 transition-all duration-75 ease-out"
                style={{
                  left: `${user.cursor.x}%`,
                  top: `${user.cursor.y}%`,
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="-translate-x-0.5 -translate-y-0.5 drop-shadow"
                  aria-hidden="true"
                >
                  <path
                    d="M2 2 L17 9 L10 11.5 L7.5 18 L2 2 Z"
                    fill={user.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <div
                  className="ml-3 -mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-white whitespace-nowrap shadow-sm"
                  style={{ backgroundColor: user.color }}
                >
                  {user.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3D Animated Turning Page Leaf Overlay */}
        {turnAnim && (
          <div
            key={turnAnim.animKey}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-40 shadow-2xl border overflow-hidden ${getTemplateFrameClass()} ${
              turnAnim.direction === 'next' ? 'page-leaf-next' : 'page-leaf-prev'
            }`}
            style={{
              backgroundColor: leafPalette.surfaceBg,
              borderColor: leafPalette.borderColor,
              color: leafPalette.inkText,
              ...getPatternStyle(turnAnim.leafPage.pattern || 'dots', leafPalette.accentBg),
            }}
          >
            <div
              className="m-3 sm:m-5 p-6 sm:p-9 rounded-2xl border h-[calc(100%-1.5rem)] sm:h-[calc(100%-2.5rem)] flex flex-col justify-between"
              style={{
                backgroundColor: leafPalette.innerBg,
                borderColor: leafPalette.borderColor,
              }}
            >
              <div>
                <p className="text-xs font-semibold" style={{ color: leafPalette.mutedText }}>
                  {turnAnim.leafPage.title}
                </p>
                <h3
                  className="mt-4 text-3xl sm:text-4xl font-bold leading-tight"
                  style={{
                    fontFamily: leafFont.fontFamily,
                    color: leafPalette.inkText,
                  }}
                >
                  {turnAnim.leafPage.headline}
                </h3>
                <p
                  className="mt-4 text-sm sm:text-base line-clamp-6 opacity-80 whitespace-pre-wrap"
                  style={{ color: leafPalette.inkText }}
                >
                  {turnAnim.leafPage.body}
                </p>
              </div>
              <p
                className="text-base font-semibold"
                style={{
                  fontFamily: leafFont.fontFamily,
                  color: leafPalette.mutedText,
                }}
              >
                {turnAnim.leafPage.footerNote}
              </p>
            </div>
            {/* Moving page fold specular highlight */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(255,255,255,0.22) 22%, transparent 55%, rgba(0,0,0,0.08) 100%)',
              }}
            />
          </div>
        )}
      </div>

      {/* Interactive Page-Turner Navigation Bar */}
      <div className="mt-4 w-full max-w-2xl flex flex-wrap items-center justify-between gap-2 px-1">
        <button
          type="button"
          disabled={safePageIdx === 0}
          onClick={() => flipToPage(safePageIdx - 1)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:border-orange-400 text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev Page</span>
        </button>

        <div
          className="flex flex-wrap items-center justify-center gap-1.5"
          role="tablist"
          aria-label="Card pages"
        >
          {pages.map((pg, idx) => {
            const isCurrent = idx === safePageIdx;
            const pgPalette =
              PALETTE_OPTIONS.find((p) => p.id === pg.palette) ?? PALETTE_OPTIONS[0];
            return (
              <button
                key={pg.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => flipToPage(idx)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  isCurrent
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: pgPalette.swatchHex }}
                  aria-hidden="true"
                />
                <span>{idx + 1}. {pg.title}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={safePageIdx >= pages.length - 1}
          onClick={() => flipToPage(safePageIdx + 1)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:border-orange-400 text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors"
        >
          <span>Next Page</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {!readOnly && (
        <p className="mt-2.5 text-xs text-stone-500 text-center flex items-center justify-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-orange-600 shrink-0" />
          <span>
            Swipe card or click curled corner to flip pages · Customize each page design, video &amp; voicemail
          </span>
        </p>
      )}
    </div>
  );
}

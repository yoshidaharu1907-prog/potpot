import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowLeft,
  ArrowRight,
  Cat,
  Heart,
  ImagePlus,
  Mic,
  Music2,
  PartyPopper,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Video,
} from 'lucide-react';
import {
  COLLABORATOR_COLORS,
  DEFAULT_VOICEMAIL_WAVE,
  FONT_OPTIONS,
  OCCASION_OPTIONS,
  PAGE_LAYOUT_OPTIONS,
  PALETTE_OPTIONS,
  PATTERN_OPTIONS,
  PHOTO_FRAME_OPTIONS,
  PHOTO_PRESET_OPTIONS,
  SONG_PRESET_OPTIONS,
  STICKER_OPTIONS,
  TEMPLATE_OPTIONS,
  VIDEO_PRESET_OPTIONS,
  VOICEMAIL_MOOD_OPTIONS,
  createPageFromLayout,
} from '../shared/templates.ts';
import type {
  AnimationMode,
  CardDocument,
  CardPage,
  CardSticker,
  CollaboratorPresence,
  EventTheme,
  PageLayoutKind,
  StickerKind,
} from '../shared/types.ts';
import {
  removeLocalMediaBlob,
  saveLocalMediaBlob,
} from '../utils/localMediaStore.ts';
import {
  playCardSong,
  playMeowSound,
  playPageTurnSound,
  stopCardSong,
} from '../utils/meowAudio.ts';
import { isSafeHttpUrl } from './CardPhotoArt.tsx';
import { StickerArt } from './StickerArt.tsx';

export type StudioTab = 'message' | 'design' | 'media' | 'friends';

interface CustomizerPanelProps {
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  card: CardDocument;
  activePageIndex: number;
  onPageChange: (index: number) => void;
  users: CollaboratorPresence[];
  selfSocketId: string;
  myName: string;
  myColor: string;
  readOnly: boolean;
  onUpdateProfile: (name: string, color: string) => void;
  onPatchCard: (patch: Partial<CardDocument>) => void;
  onUpdatePage: (pageIndex: number, patch: Partial<CardPage>) => void;
  onAddPage: (layout: PageLayoutKind) => number;
  onRemovePage: (pageIndex: number) => number;
  onMovePage: (pageIndex: number, direction: 'left' | 'right') => number;
  onLocalMediaChanged: () => void;
  onTypingField: (field: string | null) => void;
  onUpsertSticker: (sticker: CardSticker) => void;
  onAddWish: (text: string) => void;
  onRemoveWish: (wishId: string) => void;
  onTriggerBurst: (
    kind: Exclude<AnimationMode, 'none'>,
    withMeow?: boolean
  ) => void;
}

export function CustomizerPanel({
  activeTab,
  onTabChange,
  card,
  activePageIndex,
  onPageChange,
  users,
  selfSocketId,
  myName,
  myColor,
  readOnly,
  onUpdateProfile,
  onPatchCard,
  onUpdatePage,
  onAddPage,
  onRemovePage,
  onMovePage,
  onLocalMediaChanged,
  onTypingField,
  onUpsertSticker,
  onAddWish,
  onRemoveWish,
  onTriggerBurst,
}: CustomizerPanelProps) {
  const [wishDraft, setWishDraft] = useState('');
  const [nameDraft, setNameDraft] = useState(myName);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  // Microphone Voicemail Recorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const waveSamplesRef = useRef<number[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pages: CardPage[] =
    Array.isArray(card.pages) && card.pages.length > 0
      ? card.pages
      : [createPageFromLayout('cover-letter', { id: 'pg-cover' })];
  const safePageIdx = Math.min(pages.length - 1, Math.max(0, activePageIndex));
  const activePage = pages[safePageIdx];

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleOccasionChange = (occasionId: EventTheme) => {
    const occ = OCCASION_OPTIONS.find((o) => o.id === occasionId);
    if (!occ) return;
    onPatchCard({
      occasion: occ.id,
      animation: occ.defaultAnimation,
    });
  };

  const applyOccasionSampleText = () => {
    const occ = OCCASION_OPTIONS.find((o) => o.id === card.occasion);
    if (!occ) return;
    onPatchCard({
      recipient: occ.defaultRecipient,
      headline: occ.defaultHeadline,
      message: occ.defaultMessage,
    });
  };

  const dropSticker = (kind: StickerKind) => {
    if (kind === 'cat') {
      playMeowSound('chirp');
    }
    const id = `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const x = 18 + Math.round(Math.random() * 64);
    const y = 18 + Math.round(Math.random() * 64);
    const rotation = Math.round(Math.random() * 24 - 12);
    onUpsertSticker({
      id,
      kind,
      x,
      y,
      scale: 1,
      rotation,
    });
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishDraft.trim()) return;
    onAddWish(wishDraft);
    setWishDraft('');
  };

  const startVoiceRecording = async () => {
    setRecordError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordError('Microphone recording is unavailable in this browser. Upload an audio file or paste a link instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      waveSamplesRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 })
        : new MediaRecorder(stream);

      let audioCtx: AudioContext | null = null;
      let analyser: AnalyserNode | null = null;
      let freqData: Uint8Array | null = null;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          const source = audioCtx.createMediaStreamSource(stream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          freqData = new Uint8Array(analyser.frequencyBinCount);
        }
      } catch {
        // Optional level meter
      }

      const startMs = Date.now();
      const targetPageId = activePage.id;
      const targetPageIdx = safePageIdx;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        if (recordTimerRef.current) {
          clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (audioCtx) {
          audioCtx.close().catch(() => {});
        }

        const durationSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size > 0) {
          await saveLocalMediaBlob(`${card.roomId}:${targetPageId}:voice`, blob);
          onLocalMediaChanged();

          const rawWave = waveSamplesRef.current;
          const normalizedWave: number[] = [];
          for (let i = 0; i < 24; i++) {
            const sample =
              rawWave.length > 0
                ? rawWave[Math.floor((i / 24) * rawWave.length)]
                : DEFAULT_VOICEMAIL_WAVE[i];
            normalizedWave.push(Math.min(100, Math.max(18, sample)));
          }

          onUpdatePage(targetPageIdx, {
            voicemailTitle:
              activePage.voicemailTitle.trim() || `${myName}'s Voicemail`,
            voicemailSender: activePage.voicemailSender.trim() || myName,
            voicemailDurationSec: durationSec,
            voicemailWave: normalizedWave,
            voicemailUrl: '',
          });
        }
        setIsRecording(false);
        setRecordSeconds(0);
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setRecordSeconds(0);

      recordTimerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startMs) / 1000);
        setRecordSeconds(elapsed);
        if (analyser && freqData) {
          analyser.getByteFrequencyData(freqData as Uint8Array<ArrayBuffer>);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) sum += freqData[i];
          const avg = sum / freqData.length;
          waveSamplesRef.current.push(Math.min(100, Math.max(20, Math.round(avg * 0.9))));
        } else {
          waveSamplesRef.current.push(35 + Math.round(Math.random() * 55));
        }
        if (elapsed >= 60) {
          recorder.stop();
        }
      }, 250);
    } catch {
      setRecordError('Microphone permission was denied. You can still upload audio or use a built-in chime!');
      setIsRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await saveLocalMediaBlob(`${card.roomId}:${activePage.id}:voice`, file);
    onLocalMediaChanged();
    onUpdatePage(safePageIdx, {
      voicemailTitle: file.name.replace(/\.[^/.]+$/, '').slice(0, 120) || 'Voice Note',
      voicemailSender: activePage.voicemailSender || myName,
      voicemailUrl: '',
    });
    e.target.value = '';
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await saveLocalMediaBlob(`${card.roomId}:${activePage.id}:video`, file);
    onLocalMediaChanged();
    onUpdatePage(safePageIdx, {
      videoPreset: 'local',
      videoTitle: file.name.replace(/\.[^/.]+$/, '').slice(0, 120) || 'Video Clip',
    });
    e.target.value = '';
  };

  const photoUrlTrimmed = (activePage.photoUrl || '').trim();
  const showPhotoUrlWarning =
    activePage.photoPreset === 'url' &&
    photoUrlTrimmed.length > 0 &&
    !isSafeHttpUrl(photoUrlTrimmed);

  const songUrlTrimmed = (activePage.songUrl || '').trim();
  const showSongUrlWarning =
    songUrlTrimmed.length > 0 && !isSafeHttpUrl(songUrlTrimmed);

  const videoUrlTrimmed = (activePage.videoUrl || '').trim();
  const showVideoUrlWarning =
    activePage.videoPreset === 'url' &&
    videoUrlTrimmed.length > 0 &&
    !isSafeHttpUrl(videoUrlTrimmed);

  const voicemailUrlTrimmed = (activePage.voicemailUrl || '').trim();
  const showVoicemailUrlWarning =
    voicemailUrlTrimmed.length > 0 && !isSafeHttpUrl(voicemailUrlTrimmed);

  const tabs: { id: StudioTab; label: string }[] = [
    { id: 'message', label: 'Pages' },
    { id: 'design', label: 'Design' },
    { id: 'media', label: 'Media' },
    { id: 'friends', label: `Friends (${users.length})` },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Segmented Navigation Tabs */}
      <div
        className="grid grid-cols-4 gap-1 p-1 bg-gradient-to-r from-orange-50 via-rose-50 to-amber-50 border border-orange-200/70 rounded-xl shrink-0"
        role="tablist"
        aria-label="Card studio sections"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-[44px] px-2 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap truncate ${
                isActive
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="mt-4 space-y-6 overflow-y-auto pr-0.5 flex-1">
        {activeTab === 'message' && (
          <div className="space-y-5">
            {/* Multi-Page Switcher & Manager */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-orange-50/80 to-amber-50/70 border border-orange-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-800">
                  Card Pages ({pages.length}/8)
                </span>
                {!readOnly && pages.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safePageIdx === 0}
                      onClick={() => {
                        playPageTurnSound();
                        onPageChange(onMovePage(safePageIdx, 'left'));
                      }}
                      aria-label="Move page earlier"
                      className="min-w-[32px] min-h-[32px] rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-700 disabled:opacity-40"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={safePageIdx >= pages.length - 1}
                      onClick={() => {
                        playPageTurnSound();
                        onPageChange(onMovePage(safePageIdx, 'right'));
                      }}
                      aria-label="Move page later"
                      className="min-w-[32px] min-h-[32px] rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-700 disabled:opacity-40"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPageTurnSound();
                        onPageChange(onRemovePage(safePageIdx));
                      }}
                      aria-label="Remove current page"
                      className="min-w-[32px] min-h-[32px] rounded-lg border border-rose-200 bg-white flex items-center justify-center text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pages.map((pg, idx) => {
                  const active = idx === safePageIdx;
                  const pgPal =
                    PALETTE_OPTIONS.find((p) => p.id === pg.palette) ??
                    PALETTE_OPTIONS[0];
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => {
                        if (idx !== safePageIdx) {
                          playPageTurnSound();
                          onPageChange(idx);
                        }
                      }}
                      className={`min-h-[38px] px-2.5 py-1 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-all ${
                        active
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: pgPal.swatchHex }}
                      />
                      <span className="truncate max-w-[110px]">
                        {idx + 1}. {pg.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!readOnly && pages.length < 8 && (
                <div className="pt-1">
                  <span className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                    Add Custom Page
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PAGE_LAYOUT_OPTIONS.map((lay) => (
                      <button
                        key={lay.id}
                        type="button"
                        onClick={() => {
                          playPageTurnSound();
                          const nextIdx = onAddPage(lay.id);
                          onPageChange(nextIdx);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-orange-200 bg-white hover:border-orange-400 hover:bg-orange-50/70 text-[11px] font-semibold text-stone-800 flex items-center gap-1.5 truncate"
                      >
                        <Plus className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                        <span className="truncate">{lay.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {readOnly ? (
              <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-sm text-stone-700">
                You are viewing this card in recipient mode. Switch to Edit mode in the header to customize pages.
              </div>
            ) : (
              <>
                {safePageIdx === 0 && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-2">
                        Occasion Theme
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {OCCASION_OPTIONS.map((occ) => {
                          const active = card.occasion === occ.id;
                          return (
                            <button
                              key={occ.id}
                              type="button"
                              onClick={() => handleOccasionChange(occ.id)}
                              className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left transition-colors whitespace-nowrap truncate ${
                                active
                                  ? 'bg-orange-600 text-white border-orange-600'
                                  : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300'
                              }`}
                            >
                              {occ.label}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={applyOccasionSampleText}
                        className="mt-2 min-h-[40px] text-xs font-medium text-orange-700 hover:text-orange-800 underline underline-offset-4"
                      >
                        Fill sample {card.occasion} letter
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="ctrl-recipient"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          Recipient
                        </label>
                        <input
                          id="ctrl-recipient"
                          type="text"
                          value={card.recipient}
                          onChange={(e) => onPatchCard({ recipient: e.target.value })}
                          onFocus={() => onTypingField('recipient')}
                          onBlur={() => onTypingField(null)}
                          className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="To: Maya..."
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ctrl-date"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          Date Label
                        </label>
                        <input
                          id="ctrl-date"
                          type="text"
                          value={card.dateLabel}
                          onChange={(e) => onPatchCard({ dateLabel: e.target.value })}
                          onFocus={() => onTypingField('dateLabel')}
                          onBlur={() => onTypingField(null)}
                          className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="ctrl-page-title"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Page {safePageIdx + 1} Tab Name
                  </label>
                  <input
                    id="ctrl-page-title"
                    type="text"
                    value={activePage.title}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { title: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:title`)}
                    onBlur={() => onTypingField(null)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Page label..."
                  />
                </div>

                <div>
                  <label
                    htmlFor="ctrl-headline"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Page Headline
                  </label>
                  <input
                    id="ctrl-headline"
                    type="text"
                    value={activePage.headline}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { headline: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:headline`)}
                    onBlur={() => onTypingField(null)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Happy Birthday!"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="ctrl-message"
                      className="text-xs font-semibold text-stone-700"
                    >
                      Page Letter / Message (No length limit)
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Left align message"
                        onClick={() =>
                          onUpdatePage(safePageIdx, { textAlign: 'left' })
                        }
                        className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border ${
                          activePage.textAlign !== 'center'
                            ? 'bg-orange-50 border-orange-400 text-orange-700'
                            : 'bg-white border-stone-200 text-stone-500'
                        }`}
                      >
                        <AlignLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Center align message"
                        onClick={() =>
                          onUpdatePage(safePageIdx, { textAlign: 'center' })
                        }
                        className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border ${
                          activePage.textAlign === 'center'
                            ? 'bg-orange-50 border-orange-400 text-orange-700'
                            : 'bg-white border-stone-200 text-stone-500'
                        }`}
                      >
                        <AlignCenter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="ctrl-message"
                    rows={5}
                    value={activePage.body}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { body: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:body`)}
                    onBlur={() => onTypingField(null)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
                    placeholder="Write as much as you want on this page..."
                  />
                </div>

                <div>
                  <label
                    htmlFor="ctrl-sender"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Page Footer Signature
                  </label>
                  <input
                    id="ctrl-sender"
                    type="text"
                    value={activePage.footerNote}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { footerNote: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:footerNote`)}
                    onBlur={() => onTypingField(null)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'design' && (
          <div className="space-y-6">
            <div className="p-3 rounded-xl bg-orange-50 border border-orange-200/80 text-xs font-medium text-orange-950">
              Customizing Page {safePageIdx + 1}: <strong>{activePage.title}</strong>
            </div>

            {/* Per-Page Layout Design */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Page Layout Design
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {PAGE_LAYOUT_OPTIONS.map((lay) => {
                  const active = activePage.layout === lay.id;
                  return (
                    <button
                      key={lay.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, { layout: lay.id })
                      }
                      className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                          : 'bg-white border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      <div className="text-xs font-semibold text-stone-900 truncate">
                        {lay.label}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                        {lay.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 12 Color Palettes for Active Page */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Page Colors ({PALETTE_OPTIONS.length} Palettes)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {PALETTE_OPTIONS.map((pal) => {
                  const active = activePage.palette === pal.id;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, { palette: pal.id })
                      }
                      className={`min-h-[48px] px-2.5 py-2 rounded-xl border flex items-center gap-2 text-left transition-all ${
                        active
                          ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                          : 'bg-white border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      <span className="flex items-center -space-x-1.5 shrink-0" aria-hidden="true">
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: pal.surfaceBg }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: pal.swatchHex }}
                        />
                      </span>
                      <span className="text-xs font-medium text-stone-800 truncate">
                        {pal.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 18 Fonts for Active Page */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Page Fonts ({FONT_OPTIONS.length} Styles)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => {
                  const active = activePage.font === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, { font: font.id })
                      }
                      className={`min-h-[58px] px-3 py-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                          : 'bg-white border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      <div
                        className="text-lg leading-snug text-stone-900 truncate"
                        style={{ fontFamily: font.fontFamily }}
                      >
                        {font.sample}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5 truncate">
                        {font.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Page Border Pattern */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Page Border Pattern
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {PATTERN_OPTIONS.map((pat) => {
                  const active = (activePage.pattern || 'dots') === pat.id;
                  return (
                    <button
                      key={pat.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, { pattern: pat.id })
                      }
                      className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-medium text-center transition-colors ${
                        active
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      {pat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Overall Booklet Frame Style */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Card Booklet Frame Style
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {TEMPLATE_OPTIONS.map((tpl) => {
                  const active = card.template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() => onPatchCard({ template: tpl.id })}
                      className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                          : 'bg-white border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      <div className="text-xs font-semibold text-stone-900 truncate">
                        {tpl.name}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                        {tpl.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-6">
            <div className="p-3 rounded-xl bg-violet-50 border border-violet-200/80 text-xs font-medium text-violet-950">
              Attaching media to Page {safePageIdx + 1}: <strong>{activePage.title}</strong>
            </div>

            {/* Voicemail Recorder & Attachment */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/70 border border-emerald-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-emerald-700 shrink-0" />
                  <h3 className="text-xs font-semibold text-stone-800">
                    Record or Attach Voicemail
                  </h3>
                </div>
                {(activePage.voicemailTitle || activePage.voicemailUrl || activePage.voicemailMood !== 'none') && !readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      void removeLocalMediaBlob(`${card.roomId}:${activePage.id}:voice`).then(() =>
                        onLocalMediaChanged()
                      );
                      onUpdatePage(safePageIdx, {
                        voicemailMood: 'none',
                        voicemailUrl: '',
                        voicemailTitle: '',
                        voicemailDurationSec: 0,
                      });
                    }}
                    className="text-[11px] font-semibold text-rose-700 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              {!readOnly && (
                <div className="flex flex-wrap items-center gap-2">
                  {isRecording ? (
                    <button
                      type="button"
                      onClick={stopVoiceRecording}
                      className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2 animate-pulse"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop Recording ({recordSeconds}s)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void startVoiceRecording()}
                      className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2"
                    >
                      <Mic className="w-4 h-4" />
                      <span>Record Voicemail</span>
                    </button>
                  )}

                  <label className="min-h-[44px] px-3 py-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-xs font-semibold text-emerald-900 inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Audio File</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => void handleAudioFileUpload(e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {recordError && (
                <p className="text-[11px] text-rose-700">{recordError}</p>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                {VOICEMAIL_MOOD_OPTIONS.map((vm) => {
                  const active = (activePage.voicemailMood || 'none') === vm.id;
                  return (
                    <button
                      key={vm.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, {
                          voicemailMood: vm.id,
                          voicemailTitle:
                            vm.id === 'none'
                              ? activePage.voicemailUrl
                                ? activePage.voicemailTitle
                                : ''
                              : vm.defaultTitle,
                          voicemailSender:
                            vm.id === 'none'
                              ? activePage.voicemailSender
                              : activePage.voicemailSender || myName,
                        })
                      }
                      className={`min-h-[38px] px-2.5 py-1 rounded-xl border text-[11px] font-medium text-left truncate ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-300'
                      } disabled:opacity-50`}
                    >
                      {vm.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  disabled={readOnly}
                  aria-label="Voicemail title"
                  value={activePage.voicemailTitle || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { voicemailTitle: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:voicemailTitle`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Voicemail title..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                />
                <input
                  type="text"
                  disabled={readOnly}
                  aria-label="Voicemail sender"
                  value={activePage.voicemailSender || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { voicemailSender: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:voicemailSender`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="From (e.g. Mom & Dad)"
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                />
              </div>

              <div>
                <input
                  type="url"
                  disabled={readOnly}
                  aria-label="Voicemail audio link"
                  value={activePage.voicemailUrl || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { voicemailUrl: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:voicemailUrl`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Optional https:// link to .mp3 / voice clip..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                />
                {showVoicemailUrlWarning && (
                  <p className="mt-1 text-[11px] text-rose-700">
                    Use a full https:// audio link to share across friends.
                  </p>
                )}
              </div>
            </div>

            {/* Attach Video Section */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50/80 to-indigo-50/70 border border-sky-200/80 space-y-3">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-sky-700 shrink-0" />
                <h3 className="text-xs font-semibold text-stone-800">
                  Attach Video or Animated Reel
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {VIDEO_PRESET_OPTIONS.map((vid) => {
                  const active = (activePage.videoPreset || 'none') === vid.id;
                  return (
                    <button
                      key={vid.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, {
                          videoPreset: vid.id,
                          videoTitle:
                            vid.id === 'lantern-wish'
                              ? 'Floating Lanterns Wish'
                              : vid.id === 'sparkler-reel'
                              ? 'Celebration Sparkler Reel'
                              : activePage.videoTitle,
                        })
                      }
                      className={`min-h-[40px] px-2.5 py-1 rounded-xl border text-xs font-medium text-left truncate ${
                        active
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-sky-300'
                      } disabled:opacity-50`}
                    >
                      {vid.label}
                    </button>
                  );
                })}
              </div>

              {activePage.videoPreset === 'local' && !readOnly && (
                <label className="min-h-[44px] w-full px-3 py-2 rounded-xl border border-dashed border-sky-400 bg-white hover:bg-sky-50 text-xs font-semibold text-sky-900 flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Choose Video Clip (.mp4 / .mov / .webm)</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => void handleVideoFileUpload(e)}
                    className="sr-only"
                  />
                </label>
              )}

              {activePage.videoPreset === 'url' && (
                <div>
                  <input
                    type="url"
                    disabled={readOnly}
                    aria-label="Video link"
                    value={activePage.videoUrl || ''}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { videoUrl: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:videoUrl`)}
                    onBlur={() => onTypingField(null)}
                    placeholder="https://www.youtube.com/watch?v=... or .mp4"
                    className="w-full min-h-[42px] px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
                  />
                  {showVideoUrlWarning && (
                    <p className="mt-1 text-[11px] text-rose-700">
                      Paste a full https:// YouTube, Vimeo, or MP4 link.
                    </p>
                  )}
                </div>
              )}

              {(activePage.videoPreset || 'none') !== 'none' && (
                <input
                  type="text"
                  disabled={readOnly}
                  aria-label="Video title"
                  value={activePage.videoTitle || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { videoTitle: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:videoTitle`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Video title or dedication..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
                />
              )}
            </div>

            {/* Attach Photo Section */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50/80 to-orange-50/70 border border-orange-200/80 space-y-3">
              <div className="flex items-center gap-2">
                <ImagePlus className="w-4 h-4 text-rose-600 shrink-0" />
                <h3 className="text-xs font-semibold text-stone-800">
                  Attach Photo or Illustration
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PHOTO_PRESET_OPTIONS.map((opt) => {
                  const active = (activePage.photoPreset || 'none') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() =>
                        onUpdatePage(safePageIdx, { photoPreset: opt.id })
                      }
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-medium text-left transition-colors truncate ${
                        active
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-rose-300'
                      } disabled:opacity-50`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {(activePage.photoPreset || 'none') !== 'none' && (
                <>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PHOTO_FRAME_OPTIONS.map((fr) => {
                      const active = (activePage.photoFrame || 'polaroid') === fr.id;
                      return (
                        <button
                          key={fr.id}
                          type="button"
                          disabled={readOnly}
                          onClick={() =>
                            onUpdatePage(safePageIdx, { photoFrame: fr.id })
                          }
                          className={`min-h-[38px] px-2 py-1 rounded-lg border text-xs font-medium transition-colors ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                          } disabled:opacity-50`}
                        >
                          {fr.label}
                        </button>
                      );
                    })}
                  </div>

                  {activePage.photoPreset === 'url' && (
                    <div>
                      <input
                        type="url"
                        disabled={readOnly}
                        aria-label="Photo image link"
                        value={activePage.photoUrl || ''}
                        onChange={(e) =>
                          onUpdatePage(safePageIdx, { photoUrl: e.target.value })
                        }
                        onFocus={() => onTypingField(`page:${activePage.id}:photoUrl`)}
                        onBlur={() => onTypingField(null)}
                        placeholder="https://... photo link"
                        className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                      />
                      {showPhotoUrlWarning && (
                        <p className="mt-1 text-[11px] text-rose-700">
                          Paste a full https:// image address.
                        </p>
                      )}
                    </div>
                  )}

                  <input
                    type="text"
                    disabled={readOnly}
                    aria-label="Photo caption"
                    value={activePage.photoCaption || ''}
                    onChange={(e) =>
                      onUpdatePage(safePageIdx, { photoCaption: e.target.value })
                    }
                    onFocus={() => onTypingField(`page:${activePage.id}:photoCaption`)}
                    onBlur={() => onTypingField(null)}
                    placeholder="Photo caption..."
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                  />
                </>
              )}
            </div>

            {/* Attach Song Section */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-50/80 to-fuchsia-50/70 border border-violet-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music2 className="w-4 h-4 text-violet-600 shrink-0" />
                  <h3 className="text-xs font-semibold text-stone-800">
                    Attach Song
                  </h3>
                </div>
                {(activePage.songPreset || 'none') !== 'none' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (previewPlaying) {
                        stopCardSong();
                        setPreviewPlaying(false);
                      } else {
                        setPreviewPlaying(true);
                        playCardSong(activePage.songPreset, () =>
                          setPreviewPlaying(false)
                        );
                      }
                    }}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-semibold"
                  >
                    {previewPlaying ? 'Stop' : 'Preview'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {SONG_PRESET_OPTIONS.map((song) => {
                  const active = (activePage.songPreset || 'none') === song.id;
                  return (
                    <button
                      key={song.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() => {
                        stopCardSong();
                        setPreviewPlaying(false);
                        onUpdatePage(safePageIdx, {
                          songPreset: song.id,
                          songTitle:
                            song.id === 'none'
                              ? activePage.songUrl?.trim()
                                ? activePage.songTitle
                                : ''
                              : song.defaultTitle,
                          songArtist:
                            song.id === 'none'
                              ? activePage.songUrl?.trim()
                                ? activePage.songArtist
                                : ''
                              : song.defaultArtist,
                        });
                      }}
                      className={`min-h-[40px] px-2.5 py-1 rounded-xl border text-xs font-medium text-left transition-colors truncate ${
                        active
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-violet-300'
                      } disabled:opacity-50`}
                    >
                      {song.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  disabled={readOnly}
                  aria-label="Song title"
                  value={activePage.songTitle || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { songTitle: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:songTitle`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Song title..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50"
                />
                <input
                  type="text"
                  disabled={readOnly}
                  aria-label="Song artist"
                  value={activePage.songArtist || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { songArtist: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:songArtist`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="Artist / note..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50"
                />
              </div>

              <div>
                <input
                  type="url"
                  disabled={readOnly}
                  aria-label="Song URL"
                  value={activePage.songUrl || ''}
                  onChange={(e) =>
                    onUpdatePage(safePageIdx, { songUrl: e.target.value })
                  }
                  onFocus={() => onTypingField(`page:${activePage.id}:songUrl`)}
                  onBlur={() => onTypingField(null)}
                  placeholder="https://open.spotify.com/track/..."
                  className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50"
                />
                {showSongUrlWarning && (
                  <p className="mt-1 text-[11px] text-rose-700">
                    Use a full https:// song link.
                  </p>
                )}
              </div>
            </div>

            {/* Sticker Drawer */}
            {!readOnly && (
              <div>
                <h3 className="text-xs font-semibold text-stone-700 mb-2">
                  Tap to Place Sticker ({card.stickers.length}/18)
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {STICKER_OPTIONS.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => dropSticker(item.kind)}
                      className="min-h-[68px] p-2 rounded-xl border border-stone-200 bg-white hover:border-orange-400 hover:bg-orange-50/50 flex flex-col items-center justify-center gap-1 transition-all active:scale-95"
                    >
                      <StickerArt kind={item.kind} size={34} />
                      <span className="text-[10px] font-medium text-stone-600 truncate max-w-full">
                        {item.label.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Live Event Animation Selector */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Floating Event Animation
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'confetti', label: 'Birthday Confetti' },
                    { id: 'hearts', label: 'Floating Hearts' },
                    { id: 'confetti-hearts', label: 'Confetti + Hearts' },
                    { id: 'sparkles', label: 'Golden Sparkles' },
                    { id: 'none', label: 'Still Paper' },
                  ] as { id: AnimationMode; label: string }[]
                ).map((anim) => {
                  const active = card.animation === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      disabled={readOnly}
                      onClick={() => onPatchCard({ animation: anim.id })}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium text-left transition-colors ${
                        active
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300'
                      } disabled:opacity-50`}
                    >
                      {anim.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instant Synchronized Burst Triggers */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2.5">
                Send Live Burst to Everyone
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onTriggerBurst('confetti')}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <PartyPopper className="w-4 h-4 shrink-0" />
                  <span>Pop Confetti</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerBurst('hearts')}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Heart className="w-4 h-4 shrink-0" />
                  <span>Send Hearts</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playMeowSound('happy');
                    onTriggerBurst('confetti-hearts', true);
                  }}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Cat className="w-4 h-4 shrink-0" />
                  <span>Cat Meow!</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerBurst('sparkles')}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Sparkles</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="space-y-6">
            {/* Your Profile */}
            <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-800">
                  Your Collaborator Name
                </span>
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                  style={{ backgroundColor: myColor }}
                  aria-hidden="true"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value);
                    onUpdateProfile(e.target.value, myColor);
                  }}
                  aria-label="Your display name"
                  className="flex-1 min-h-[44px] px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                {COLLABORATOR_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select cursor color ${hex}`}
                    onClick={() => onUpdateProfile(nameDraft, hex)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      myColor === hex
                        ? 'border-stone-900 scale-110'
                        : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Live Connected Room Members */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2">
                In This Room Right Now ({users.length})
              </h3>
              <ul className="divide-y divide-stone-100 border border-stone-200 rounded-xl bg-white overflow-hidden">
                {users.map((u) => {
                  const isSelf = u.socketId === selfSocketId;
                  return (
                    <li
                      key={u.socketId}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: u.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-stone-900 truncate">
                          {u.name} {isSelf ? '(You)' : ''}
                        </span>
                      </div>
                      <span className="text-xs text-stone-500 shrink-0">
                        {u.typingField
                          ? `Editing ${u.typingField.split(':').pop()}`
                          : u.cursor?.active
                          ? 'Pointing on card'
                          : 'Viewing'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Sign a Friend Wish (No length limit) */}
            <div>
              <h3 className="text-xs font-semibold text-stone-700 mb-2">
                Write a Friend Message (No Limit)
              </h3>
              <form onSubmit={handleWishSubmit} className="space-y-2">
                <textarea
                  rows={3}
                  value={wishDraft}
                  onChange={(e) => setWishDraft(e.target.value)}
                  placeholder="Write a warm paragraph or birthday memory..."
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Post Wish to Card</span>
                </button>
              </form>

              {card.wishes.length > 0 && (
                <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
                  {card.wishes.map((w) => (
                    <div
                      key={w.id}
                      className="p-3 rounded-xl bg-white border border-stone-200 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold" style={{ color: w.color }}>
                          {w.author}
                        </p>
                        <p className="text-sm text-stone-800 mt-0.5 whitespace-pre-wrap break-words">
                          {w.text}
                        </p>
                      </div>
                      {!readOnly && (
                        <button
                          type="button"
                          aria-label="Delete wish"
                          onClick={() => onRemoveWish(w.id)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-stone-400 hover:text-rose-600 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

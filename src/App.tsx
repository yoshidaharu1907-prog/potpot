import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Heart,
  ImagePlus,
  Layers,
  MessageSquareHeart,
  Palette,
  PartyPopper,
  PenLine,
  Share2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { CatLoadingScreen } from './components/CatLoadingScreen.tsx';
import { CelebrationCanvas } from './components/CelebrationCanvas.tsx';
import { CollaborativeCardCanvas } from './components/CollaborativeCardCanvas.tsx';
import {
  CustomizerPanel,
  type StudioTab,
} from './components/CustomizerPanel.tsx';
import { HomePage, PotpotWebIcon } from './components/HomePage.tsx';
import { RoamingCatCompanion } from './components/RoamingCatCompanion.tsx';
import { ShareModal } from './components/ShareModal.tsx';
import { TemplatesGalleryModal } from './components/TemplatesGalleryModal.tsx';
import { usePotpotRoom } from './hooks/usePotpotRoom.ts';
import { PALETTE_OPTIONS } from './shared/templates.ts';
import type {
  CardDocument,
  CardTemplateId,
  EventTheme,
} from './shared/types.ts';
import { playMeowSound } from './utils/meowAudio.ts';

type AppView = 'home' | 'card';

function readInitialParams(): {
  view: AppView;
  roomId: string;
  readOnly: boolean;
} {
  const params = new URLSearchParams(window.location.search);
  const rawRoom = params.get('room')?.trim() || '';
  const hasValidRoom = /^[a-zA-Z0-9_-]{3,48}$/.test(rawRoom);
  return {
    view: hasValidRoom ? 'card' : 'home',
    roomId: hasValidRoom ? rawRoom : 'best-friend-card',
    readOnly: hasValidRoom && params.get('mode') === 'view',
  };
}

export default function App() {
  const initial = readInitialParams();
  const [view, setView] = useState<AppView>(initial.view);
  const [roomId, setRoomId] = useState<string>(initial.roomId);
  const [readOnly, setReadOnly] = useState<boolean>(initial.readOnly);
  const [showLoader, setShowLoader] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<StudioTab>('message');
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);
  const [galleryCards, setGalleryCards] = useState<CardDocument[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickWish, setQuickWish] = useState<string>('');
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [localMediaRevision, setLocalMediaRevision] = useState<number>(0);
  const [catAwake, setCatAwake] = useState<boolean>(true);
  const [justUploaded, setJustUploaded] = useState<boolean>(false);

  const {
    card,
    users,
    otherUsers,
    selfSocketId,
    myName,
    myColor,
    authReady,
    existsInCloud,
    isRoomSynced,
    saveStatus,
    lastBurst,
    updateProfile,
    patchCard,
    updatePage,
    addPage,
    removePage,
    movePage,
    moveCursor,
    setTypingField,
    upsertSticker,
    removeSticker,
    uploadMessageNow,
    addWish,
    removeWish,
    triggerBurst,
    createCloudRoom,
    loadShowcaseCards,
  } = usePotpotRoom({ roomId });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const refreshGallery = useCallback(async () => {
    const cards = await loadShowcaseCards();
    setGalleryCards(cards);
  }, [loadShowcaseCards]);

  const goHome = useCallback(() => {
    setView('home');
    setReadOnly(false);
    setMobileSheetOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    url.searchParams.delete('mode');
    window.history.replaceState({}, '', url.toString());
    void refreshGallery();
  }, [refreshGallery]);

  const navigateToRoom = useCallback(
    (nextRoomId: string, viewMode = false) => {
      setView('card');
      setRoomId(nextRoomId);
      setReadOnly(viewMode);
      setActivePageIndex(0);
      setMobileSheetOpen(false);
      const url = new URL(window.location.href);
      url.searchParams.set('room', nextRoomId);
      if (viewMode) {
        url.searchParams.set('mode', 'view');
      } else {
        url.searchParams.delete('mode');
      }
      window.history.replaceState({}, '', url.toString());
    },
    []
  );

  useEffect(() => {
    if (!authReady) return;
    void refreshGallery();
  }, [authReady, refreshGallery]);

  useEffect(() => {
    if (!authReady || view !== 'home') return;
    void refreshGallery();
  }, [authReady, view, refreshGallery]);

  useEffect(() => {
    if (!lastBurst) return;
    const label =
      lastBurst.kind === 'hearts'
        ? `${lastBurst.senderName} sent floating hearts`
        : lastBurst.kind === 'sparkles'
        ? `${lastBurst.senderName} sent golden sparkles`
        : `${lastBurst.senderName} popped confetti`;
    showToast(label);
  }, [lastBurst, showToast]);

  const handleCreateNewRoom = async (
    occasion: EventTheme,
    template?: CardTemplateId
  ) => {
    const nextRoomId = await createCloudRoom(occasion, template);
    navigateToRoom(nextRoomId, false);
    void refreshGallery();
  };

  const handleUploadMessage = async () => {
    const ok = await uploadMessageNow();
    if (ok) {
      setJustUploaded(true);
      setTimeout(() => setJustUploaded(false), 2400);
      showToast('Message uploaded and live on this card!');
      void refreshGallery();
    }
  };

  const openMobileTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileSheetOpen(true);
  };

  const handleQuickWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickWish.trim()) return;
    await addWish(quickWish);
    setQuickWish('');
    triggerBurst(card.occasion === 'valentines' ? 'hearts' : 'confetti', 50, 72);
    showToast('Message note uploaded!');
  };

  const activePage =
    card.pages && card.pages.length > 0
      ? card.pages[Math.min(card.pages.length - 1, Math.max(0, activePageIndex))]
      : null;
  const activePaletteId = activePage?.palette ?? card.palette;
  const activePalette =
    PALETTE_OPTIONS.find((p) => p.id === activePaletteId) ?? PALETTE_OPTIONS[0];

  const primaryRoomId = galleryCards[0]?.roomId || 'best-friend-card';

  return (
    <div
      className="min-h-screen flex flex-col text-stone-900 transition-colors duration-500"
      style={{
        backgroundColor: '#FFFDF9',
        backgroundImage: `radial-gradient(circle at 12% 14%, ${activePalette.swatchHex}22 0%, transparent 42%), radial-gradient(circle at 88% 18%, #FB718524 0%, transparent 40%), radial-gradient(circle at 50% 92%, #FBBF2420 0%, transparent 45%), radial-gradient(rgba(120, 113, 108, 0.14) 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%, 22px 22px',
      }}
    >
      {/* Cute Orange Cat Loading Screen (preserved) */}
      {showLoader && (
        <CatLoadingScreen
          isReady={isRoomSynced || authReady}
          onFinish={() => setShowLoader(false)}
        />
      )}

      {/* Interactive Roaming Cat Companion — ONLY on Homepage */}
      {view === 'home' && (
        <RoamingCatCompanion
          visible={!showLoader && catAwake}
          onCatBurst={(kind, x, y) => triggerBurst(kind, x, y)}
        />
      )}

      {/* Full-Viewport Event-Based Confetti & Floating Hearts Engine */}
      <CelebrationCanvas mode={card.animation} burst={lastBurst} />

      {/* Synchronized Toast Banner */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium shadow-lg pointer-events-none">
          {toastMessage}
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-orange-200/70 bg-[#FFFDF9]/90 backdrop-blur-md z-30">
        <div
          className="h-1 w-full bg-gradient-to-r from-orange-500 via-rose-500 via-violet-500 to-amber-400"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + Webicon */}
          <a
            href="?"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-orange-600 whitespace-nowrap shrink-0"
          >
            <PotpotWebIcon size={30} />
            <span>potpot</span>
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
            aria-label="Primary"
          >
            <button
              type="button"
              onClick={goHome}
              className={`hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view === 'home' ? 'text-stone-900 font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() =>
                view === 'card'
                  ? navigateToRoom(roomId, !readOnly)
                  : navigateToRoom(primaryRoomId, false)
              }
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {view === 'card'
                ? readOnly
                  ? 'Write Mode'
                  : 'Reading Mode'
                : 'Write Message'}
            </button>
            <button
              type="button"
              onClick={() => void handleCreateNewRoom('celebration')}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              New Card
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            {view === 'card' && (
              <button
                type="button"
                onClick={goHome}
                className="md:hidden min-h-[44px] px-3 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap shrink-0"
              >
                Home
              </button>
            )}
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="md:hidden min-h-[44px] px-3 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap shrink-0"
            >
              Cards
            </button>
            {view === 'home' ? (
              <button
                type="button"
                onClick={() => navigateToRoom(primaryRoomId, false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all shadow-xs whitespace-nowrap shrink-0"
              >
                <PenLine className="w-4 h-4 shrink-0" />
                <span>Write a Message</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all shadow-xs whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>Share Card</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {view === 'home' ? (
          <HomePage
            cards={galleryCards}
            onOpenCard={(id, readingMode) =>
              navigateToRoom(id, Boolean(readingMode))
            }
            onCreateBlankCard={async () => {
              await handleCreateNewRoom('celebration');
            }}
            onWakeOrRestCat={() => setCatAwake((prev) => !prev)}
            catAwake={catAwake}
          />
        ) : (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-24 lg:pb-12">
            {/* Open Card Toolbar Strip (No Sign-In Required) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-orange-100">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-stone-600">
                <button
                  type="button"
                  onClick={goHome}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-orange-300 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All Cards</span>
                </button>
                <span className="font-semibold text-stone-900">
                  Card {roomId}
                </span>
                <span aria-hidden="true">·</span>
                <span>Open · no sign-in needed</span>
                <span aria-hidden="true">·</span>
                <span className="text-stone-700 font-medium">
                  {saveStatus === 'saving'
                    ? 'Uploading...'
                    : saveStatus === 'saved'
                    ? 'Uploaded & live'
                    : existsInCloud
                    ? 'Live on card'
                    : 'Ready to write'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!readOnly && (
                  <label className="inline-flex items-center gap-2 text-xs text-stone-600">
                    <span className="hidden sm:inline font-medium">Your name:</span>
                    <input
                      type="text"
                      value={myName}
                      onChange={(e) => updateProfile(e.target.value, myColor)}
                      maxLength={40}
                      placeholder="Your name"
                      aria-label="Your display name"
                      className="w-32 sm:w-36 min-h-[38px] px-2.5 py-1 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-800"
                    />
                  </label>
                )}

                <div
                  className="inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200"
                  role="group"
                  aria-label="Card mode"
                >
                  <button
                    type="button"
                    onClick={() => navigateToRoom(roomId, false)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      !readOnly
                        ? 'bg-white text-stone-900 shadow-2xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>Write</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToRoom(roomId, true)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      readOnly
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Reading Mode</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Reading Mode centers and enlarges the card; Write Mode shows 2-column Studio */}
            <div
              className={
                readOnly
                  ? 'max-w-3xl mx-auto space-y-6'
                  : 'grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start'
              }
            >
              <div
                className={
                  readOnly
                    ? 'space-y-6'
                    : 'lg:col-span-7 xl:col-span-8 space-y-6'
                }
              >
                <CollaborativeCardCanvas
                  card={card}
                  activePageIndex={activePageIndex}
                  onPageChange={setActivePageIndex}
                  otherUsers={otherUsers}
                  readOnly={readOnly}
                  localMediaRevision={localMediaRevision}
                  onPatch={patchCard}
                  onUpdatePage={updatePage}
                  onCursorMove={moveCursor}
                  onTypingField={setTypingField}
                  onUpsertSticker={upsertSticker}
                  onRemoveSticker={removeSticker}
                />

                {/* Quick Action & Upload Bar */}
                <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-2.5">
                  {!readOnly ? (
                    <button
                      type="button"
                      onClick={() => void handleUploadMessage()}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap shadow-xs"
                    >
                      {justUploaded ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Uploaded &amp; Displayed!</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 shrink-0" />
                          <span>Upload &amp; Save Message</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigateToRoom(roomId, false)}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap"
                    >
                      <PenLine className="w-4 h-4 shrink-0" />
                      <span>Write on This Card</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => triggerBurst('confetti', 50, 55)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <PartyPopper className="w-4 h-4 shrink-0" />
                    <span>Pop Confetti</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerBurst('hearts', 50, 55)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <Heart className="w-4 h-4 shrink-0" />
                    <span>Send Hearts</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 bg-white hover:border-orange-300 text-stone-800 text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Templates</span>
                  </button>
                </div>

                {/* Open Guest Message Notes (No Sign-In Needed) */}
                <section
                  className="max-w-2xl mx-auto pt-4 border-t border-orange-100"
                  aria-labelledby="wishes-heading"
                >
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <h2
                      id="wishes-heading"
                      className="font-display text-lg sm:text-xl font-bold text-stone-900"
                    >
                      Messages &amp; Friend Notes
                    </h2>
                    <span className="text-xs text-stone-500 tabular-nums">
                      {card.wishes.length}{' '}
                      {card.wishes.length === 1 ? 'note' : 'notes'}
                    </span>
                  </div>

                  {!readOnly && (
                    <form
                      onSubmit={(e) => void handleQuickWishSubmit(e)}
                      className="flex flex-col gap-2.5 mb-5"
                    >
                      <textarea
                        rows={3}
                        value={quickWish}
                        onChange={(e) => setQuickWish(e.target.value)}
                        placeholder="write your message here."
                        aria-label="Write a message for this card"
                        className="w-full px-4 py-3 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
                      />
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-stone-500">
                          Posting as <strong className="text-stone-700">{myName}</strong> · open to anyone
                        </span>
                        <button
                          type="submit"
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold whitespace-nowrap transition-colors"
                        >
                          Upload Message
                        </button>
                      </div>
                    </form>
                  )}

                  {card.wishes.length === 0 ? (
                    <p className="text-xs sm:text-sm text-stone-500 py-3">
                      write your message here. — uploaded notes appear on this board right away.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {card.wishes.map((w, idx) => {
                        const noteStyles = [
                          { bg: '#FFFDF7', border: '#FDE68A', tape: '#FDBA74', tilt: '-rotate-[0.6deg]' },
                          { bg: '#FFF8FA', border: '#FECDD3', tape: '#FDA4AF', tilt: 'rotate-[0.6deg]' },
                          { bg: '#F7FCFF', border: '#BAE6FD', tape: '#7DD3FC', tilt: '-rotate-[0.4deg]' },
                          { bg: '#F6FEF9', border: '#A7F3D0', tape: '#6EE7B7', tilt: 'rotate-[0.5deg]' },
                        ];
                        const note = noteStyles[idx % noteStyles.length];
                        return (
                          <div
                            key={w.id}
                            className={`relative mt-2 p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col justify-between gap-3 transition-transform hover:rotate-0 ${note.tilt}`}
                            style={{
                              backgroundColor: note.bg,
                              borderColor: note.border,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 -rotate-1 opacity-85 shadow-2xs"
                              style={{
                                backgroundColor: note.tape,
                                backgroundImage:
                                  'repeating-linear-gradient(45deg, rgba(255,255,255,0.4) 0 4px, transparent 4px 8px)',
                              }}
                            />
                            <p className="text-sm sm:text-base text-stone-800 leading-relaxed whitespace-pre-wrap break-words pt-1">
                              {w.text}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-2 text-xs border-t border-stone-200/70">
                              <span className="font-semibold" style={{ color: w.color }}>
                                — {w.author}
                              </span>
                              {!readOnly && (
                                <button
                                  type="button"
                                  onClick={() => void removeWish(w.id)}
                                  className="text-stone-400 hover:text-rose-600 transition-colors"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>

              {/* Desktop Right Sidebar Customizer (Hidden in Reading Mode so Card Centers & Zooms) */}
              {!readOnly && (
                <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 bg-white/95 backdrop-blur-xs border border-orange-200/80 rounded-3xl p-5 shadow-sm sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto">
                  <CustomizerPanel
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    card={card}
                    activePageIndex={activePageIndex}
                    onPageChange={setActivePageIndex}
                    users={users}
                    selfSocketId={selfSocketId}
                    myName={myName}
                    myColor={myColor}
                    readOnly={readOnly}
                    onUpdateProfile={updateProfile}
                    onPatchCard={patchCard}
                    onUpdatePage={updatePage}
                    onAddPage={addPage}
                    onRemovePage={removePage}
                    onMovePage={movePage}
                    onLocalMediaChanged={() =>
                      setLocalMediaRevision((n) => n + 1)
                    }
                    onTypingField={setTypingField}
                    onUpsertSticker={upsertSticker}
                    onAddWish={addWish}
                    onRemoveWish={removeWish}
                    onTriggerBurst={(kind, withMeow) =>
                      triggerBurst(kind, 50, 50, withMeow)
                    }
                  />
                </aside>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-orange-100 py-5 pb-20 lg:pb-6 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3">
          <span>
            potpot · this website is made for my bestfriend, potpot.
          </span>
          <div className="flex items-center gap-4">
            {view === 'home' ? (
              <>
                <button
                  type="button"
                  onClick={() => setCatAwake((prev) => !prev)}
                  className="text-stone-700 hover:text-orange-700 hover:underline underline-offset-4"
                >
                  {catAwake ? 'Rest roaming cat' : 'Wake roaming cat'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playMeowSound('chirp');
                    setShowLoader(true);
                  }}
                  className="text-orange-700 hover:underline underline-offset-4"
                >
                  Replay cat loading screen
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={goHome}
                className="text-orange-700 hover:underline underline-offset-4"
              >
                Back to Homepage
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Android & Mobile Bottom Thumb-Zone Navigation Bar (Write Mode on Card View Only) */}
      {view === 'card' && !readOnly && (
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-orange-200/80 pb-safe"
          aria-label="Mobile card controls"
        >
          <div className="grid grid-cols-4 items-center h-14">
            <button
              type="button"
              onClick={() => openMobileTab('message')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                mobileSheetOpen && activeTab === 'message'
                  ? 'text-orange-600'
                  : 'text-stone-600'
              }`}
            >
              <MessageSquareHeart className="w-5 h-5" />
              <span className="text-[11px] font-medium">Pages</span>
            </button>
            <button
              type="button"
              onClick={() => openMobileTab('design')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                mobileSheetOpen && activeTab === 'design'
                  ? 'text-orange-600'
                  : 'text-stone-600'
              }`}
            >
              <Palette className="w-5 h-5" />
              <span className="text-[11px] font-medium">Design</span>
            </button>
            <button
              type="button"
              onClick={() => openMobileTab('media')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                mobileSheetOpen && activeTab === 'media'
                  ? 'text-orange-600'
                  : 'text-stone-600'
              }`}
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-[11px] font-medium">Media</span>
            </button>
            <button
              type="button"
              onClick={() => openMobileTab('friends')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                mobileSheetOpen && activeTab === 'friends'
                  ? 'text-orange-600'
                  : 'text-stone-600'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="text-[11px] font-medium">
                Writers ({users.length})
              </span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile Slide-Up Bottom Sheet Customizer */}
      {view === 'card' && !readOnly && mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-stone-950/45 backdrop-blur-xs"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="bg-[#FFFDF9] rounded-t-3xl border-t border-orange-200 p-4 pb-safe max-h-[82vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <div className="w-10 h-1.5 bg-stone-300 rounded-full mx-auto" />
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close panel"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 absolute right-3 top-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-1">
              <CustomizerPanel
                activeTab={activeTab}
                onTabChange={setActiveTab}
                card={card}
                activePageIndex={activePageIndex}
                onPageChange={setActivePageIndex}
                users={users}
                selfSocketId={selfSocketId}
                myName={myName}
                myColor={myColor}
                readOnly={readOnly}
                onUpdateProfile={updateProfile}
                onPatchCard={patchCard}
                onUpdatePage={updatePage}
                onAddPage={addPage}
                onRemovePage={removePage}
                onMovePage={movePage}
                onLocalMediaChanged={() => setLocalMediaRevision((n) => n + 1)}
                onTypingField={setTypingField}
                onUpsertSticker={upsertSticker}
                onAddWish={addWish}
                onRemoveWish={removeWish}
                onTriggerBurst={(kind, withMeow) =>
                  triggerBurst(kind, 50, 50, withMeow)
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Share & Room Creation Modal */}
      <ShareModal
        open={shareOpen}
        roomId={roomId}
        onClose={() => setShareOpen(false)}
        onCreateNewRoom={(occ) => handleCreateNewRoom(occ)}
        onSwitchToViewMode={() => navigateToRoom(roomId, true)}
      />

      {/* Templates & Gallery Modal */}
      <TemplatesGalleryModal
        open={galleryOpen}
        galleryCards={galleryCards}
        currentRoomId={roomId}
        onClose={() => setGalleryOpen(false)}
        onSelectRoom={(id) => navigateToRoom(id, false)}
        onStartFromTemplate={handleCreateNewRoom}
      />
    </div>
  );
}

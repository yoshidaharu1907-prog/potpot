import { useCallback, useEffect, useState } from 'react';
import {
  Cat,
  Heart,
  ImagePlus,
  Layers,
  LogIn,
  LogOut,
  MessageSquareHeart,
  Palette,
  PartyPopper,
  Share2,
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

function readInitialParams(): { roomId: string; readOnly: boolean } {
  const params = new URLSearchParams(window.location.search);
  const rawRoom = params.get('room')?.trim() || '';
  const validRoom = /^[a-zA-Z0-9_-]{3,48}$/.test(rawRoom)
    ? rawRoom
    : 'maya-birthday';
  const readOnly = params.get('mode') === 'view';
  return { roomId: validRoom, readOnly };
}

export default function App() {
  const initial = readInitialParams();
  const [roomId, setRoomId] = useState<string>(initial.roomId);
  const [readOnly, setReadOnly] = useState<boolean>(initial.readOnly);
  const [showLoader, setShowLoader] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<StudioTab>('message');
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);
  const [galleryCards, setGalleryCards] = useState<CardDocument[]>([]);
  const [burstBanner, setBurstBanner] = useState<string | null>(null);
  const [quickWish, setQuickWish] = useState<string>('');
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [localMediaRevision, setLocalMediaRevision] = useState<number>(0);
  const [catAwake, setCatAwake] = useState<boolean>(true);

  const {
    card,
    users,
    otherUsers,
    selfSocketId,
    myName,
    myColor,
    authReady,
    authUser,
    authNotice,
    existsInCloud,
    isRoomSynced,
    lastBurst,
    signInWithGoogle,
    signOutUser,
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
    addWish,
    removeWish,
    triggerBurst,
    createCloudRoom,
    loadShowcaseCards,
    saveRoomToCloud,
  } = usePotpotRoom({ roomId });

  const navigateToRoom = useCallback((nextRoomId: string, viewMode = false) => {
    setRoomId(nextRoomId);
    setReadOnly(viewMode);
    setActivePageIndex(0);
    const url = new URL(window.location.href);
    url.searchParams.set('room', nextRoomId);
    if (viewMode) {
      url.searchParams.set('mode', 'view');
    } else {
      url.searchParams.delete('mode');
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void loadShowcaseCards().then((cards) => {
      setGalleryCards(cards);
    });
  }, [authReady, loadShowcaseCards]);

  useEffect(() => {
    if (!lastBurst) return;
    if (lastBurst.withMeow) {
      playMeowSound('happy');
    }
    const label = lastBurst.withMeow
      ? `${lastBurst.senderName} sent a happy meow!`
      : lastBurst.kind === 'hearts'
      ? `${lastBurst.senderName} sent floating hearts`
      : lastBurst.kind === 'sparkles'
      ? `${lastBurst.senderName} sent golden sparkles`
      : `${lastBurst.senderName} popped confetti`;
    setBurstBanner(label);
    const timer = setTimeout(() => setBurstBanner(null), 2400);
    return () => clearTimeout(timer);
  }, [lastBurst]);

  const handleCreateNewRoom = async (
    occasion: EventTheme,
    template?: CardTemplateId
  ) => {
    const nextRoomId = await createCloudRoom(occasion, template);
    navigateToRoom(nextRoomId, false);
  };

  const openMobileTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileSheetOpen(true);
  };

  const handleQuickWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickWish.trim()) return;
    void addWish(quickWish);
    setQuickWish('');
    triggerBurst(card.occasion === 'valentines' ? 'hearts' : 'confetti', 50, 72);
  };

  const activePage =
    card.pages && card.pages.length > 0
      ? card.pages[Math.min(card.pages.length - 1, Math.max(0, activePageIndex))]
      : null;
  const activePaletteId = activePage?.palette ?? card.palette;
  const activePalette =
    PALETTE_OPTIONS.find((p) => p.id === activePaletteId) ?? PALETTE_OPTIONS[0];

  return (
    <div
      className="min-h-screen flex flex-col text-stone-900 transition-colors duration-500"
      style={{
        backgroundColor: '#FFFDF9',
        backgroundImage: `radial-gradient(circle at 12% 14%, ${activePalette.swatchHex}22 0%, transparent 42%), radial-gradient(circle at 88% 18%, #FB718524 0%, transparent 40%), radial-gradient(circle at 50% 92%, #FBBF2420 0%, transparent 45%), radial-gradient(rgba(120, 113, 108, 0.14) 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%, 22px 22px',
      }}
    >
      {/* Cute Orange Cat Loading Screen */}
      {showLoader && (
        <CatLoadingScreen
          isReady={isRoomSynced || authReady}
          onFinish={() => setShowLoader(false)}
        />
      )}

      {/* Interactive Roaming Cat Companion */}
      <RoamingCatCompanion
        visible={!showLoader && catAwake}
        onCatBurst={(kind, x, y) => triggerBurst(kind, x, y)}
      />

      {/* Full-Viewport Event-Based Confetti & Floating Hearts Engine */}
      <CelebrationCanvas mode={card.animation} burst={lastBurst} />

      {/* Synchronized Burst Toast */}
      {burstBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium shadow-lg pointer-events-none">
          {burstBanner}
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-orange-200/70 bg-[#FFFDF9]/90 backdrop-blur-md z-30">
        <div
          className="h-1 w-full bg-gradient-to-r from-orange-500 via-rose-500 via-violet-500 to-amber-400"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="?room=maya-birthday"
            onClick={(e) => {
              e.preventDefault();
              navigateToRoom('maya-birthday', false);
            }}
            className="font-display text-2xl font-bold tracking-tight text-orange-600 whitespace-nowrap shrink-0"
          >
            potpot
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
            aria-label="Primary"
          >
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => triggerBurst('confetti')}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pop Confetti
            </button>
            <button
              type="button"
              onClick={() => navigateToRoom(roomId, !readOnly)}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {readOnly ? 'Edit Card' : 'Gift Preview'}
            </button>
            <button
              type="button"
              onClick={() => void handleCreateNewRoom('birthday')}
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              New Card
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="md:hidden min-h-[44px] px-3 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap shrink-0"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all shadow-xs whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Share Card</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Collaborative Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-24 lg:pb-12">
        {/* Clean Unboxed Room Context & Firebase Auth Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-orange-100">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-600">
            <span className="font-semibold text-stone-900">
              Room {roomId}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {users.length} {users.length === 1 ? 'person' : 'friends'} active
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  existsInCloud ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                aria-hidden="true"
              />
              {existsInCloud ? 'Cloud sync live' : 'Starter preview'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {readOnly && (
              <button
                type="button"
                onClick={() => navigateToRoom(roomId, false)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-orange-300 bg-orange-50 text-xs font-semibold text-orange-800 hover:bg-orange-100 whitespace-nowrap"
              >
                Join &amp; Edit Together
              </button>
            )}

            {authUser ? (
              <div className="flex items-center gap-2">
                {!existsInCloud && (
                  <button
                    type="button"
                    onClick={() => void saveRoomToCloud()}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Sync Room Live
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in with Google to Sync</span>
              </button>
            )}
          </div>
        </div>

        {/* Helpful Auth Notice when editing before signing in */}
        {authNotice && !authUser && (
          <div className="mb-5 p-3.5 rounded-2xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-orange-950">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {/* 2-Column Studio Grid on Desktop, Single Flow on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Left / Center Stage: Card Canvas + Burst Bar + Friend Wishes */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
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
              onCatTap={() => triggerBurst('confetti-hearts', 85, 82, true)}
            />

            {/* Quick Interactive Celebration Bar */}
            <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-2.5">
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
                onClick={() => {
                  playMeowSound('happy');
                  triggerBurst('confetti-hearts', 50, 55, true);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap"
              >
                <Cat className="w-4 h-4 shrink-0" />
                <span>Cat Meow!</span>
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

            {/* Collaborative Friend Wishes Guestbook (Unlimited Length) */}
            <section
              className="max-w-2xl mx-auto pt-4 border-t border-orange-100"
              aria-labelledby="wishes-heading"
            >
              <div className="flex items-center justify-between gap-4 mb-3">
                <h2
                  id="wishes-heading"
                  className="font-display text-lg sm:text-xl font-bold text-stone-900"
                >
                  Friend Wishes &amp; Letters
                </h2>
                <span className="text-xs text-stone-500 tabular-nums">
                  {card.wishes.length} notes
                </span>
              </div>

              <form
                onSubmit={handleQuickWishSubmit}
                className="flex flex-col gap-2.5 mb-5"
              >
                <textarea
                  rows={3}
                  value={quickWish}
                  onChange={(e) => setQuickWish(e.target.value)}
                  placeholder={`Write a warm paragraph or birthday message as ${myName} (no character limit)...`}
                  aria-label="Write a wish for this card"
                  className="w-full px-4 py-3 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-y"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold whitespace-nowrap transition-colors"
                  >
                    Post Message
                  </button>
                </div>
              </form>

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
            </section>
          </div>

          {/* Desktop Right Sidebar Customizer */}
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
              onLocalMediaChanged={() => setLocalMediaRevision((n) => n + 1)}
              onTypingField={setTypingField}
              onUpsertSticker={upsertSticker}
              onAddWish={addWish}
              onRemoveWish={removeWish}
              onTriggerBurst={(kind, withMeow) =>
                triggerBurst(kind, 50, 50, withMeow)
              }
            />
          </aside>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-orange-100 py-5 pb-20 lg:pb-6 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3">
          <span>potpot · Interactive scrapbook &amp; celebration cards</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setCatAwake((prev) => {
                  const next = !prev;
                  if (next) playMeowSound('chirp');
                  return next;
                });
              }}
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
          </div>
        </div>
      </footer>

      {/* Android & Mobile Bottom Thumb-Zone Navigation Bar */}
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
              Friends ({users.length})
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Slide-Up Bottom Sheet Customizer */}
      {mobileSheetOpen && (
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

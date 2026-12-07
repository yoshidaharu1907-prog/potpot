import { BookOpen, PenLine, Plus } from 'lucide-react';
import { FONT_OPTIONS, PALETTE_OPTIONS } from '../shared/templates.ts';
import type { CardDocument } from '../shared/types.ts';

interface HomePageProps {
  cards: CardDocument[];
  onOpenCard: (roomId: string, readingMode?: boolean) => void;
  onCreateBlankCard: () => Promise<void>;
  onWakeOrRestCat: () => void;
  catAwake: boolean;
}

export function PotpotWebIcon({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-xs"
    >
      <rect
        width="64"
        height="64"
        rx="18"
        fill="#FFF7ED"
        stroke="#FDBA74"
        strokeWidth="2"
      />
      {/* Four cat paw toe beans */}
      <ellipse
        cx="16.5"
        cy="27.5"
        rx="5"
        ry="6.6"
        transform="rotate(-22 16.5 27.5)"
        fill="#EA580C"
      />
      <ellipse
        cx="26"
        cy="18.5"
        rx="5"
        ry="7"
        transform="rotate(-8 26 18.5)"
        fill="#EA580C"
      />
      <ellipse
        cx="38"
        cy="18.5"
        rx="5"
        ry="7"
        transform="rotate(8 38 18.5)"
        fill="#EA580C"
      />
      <ellipse
        cx="47.5"
        cy="27.5"
        rx="5"
        ry="6.6"
        transform="rotate(22 47.5 27.5)"
        fill="#EA580C"
      />
      {/* Main cat paw cushion */}
      <path
        d="M32 29.5 C23.8 29.5 18.2 35.8 19.3 42.8 C20.1 48 24.4 50.8 28.6 49.5 C30.4 48.9 31.3 48.1 32 48.1 C32.7 48.1 33.6 48.9 35.4 49.5 C39.6 50.8 43.9 48 44.7 42.8 C45.8 35.8 40.2 29.5 32 29.5 Z"
        fill="#EA580C"
      />
      {/* Soft rosy inner bean highlights */}
      <ellipse cx="26" cy="18.5" rx="2.3" ry="3.2" transform="rotate(-8 26 18.5)" fill="#FDA4AF" />
      <ellipse cx="38" cy="18.5" rx="2.3" ry="3.2" transform="rotate(8 38 18.5)" fill="#FDA4AF" />
      <ellipse cx="16.5" cy="27.5" rx="2.2" ry="2.9" transform="rotate(-22 16.5 27.5)" fill="#FDA4AF" />
      <ellipse cx="47.5" cy="27.5" rx="2.2" ry="2.9" transform="rotate(22 47.5 27.5)" fill="#FDA4AF" />
      <path
        d="M32 34.5 C27.8 34.5 24.8 38 25.4 41.6 C25.9 44.3 28.3 45.6 30.3 44.9 C31.2 44.6 31.7 44.2 32 44.2 C32.3 44.2 32.8 44.6 33.7 44.9 C35.7 45.6 38.1 44.3 38.6 41.6 C39.2 38 36.2 34.5 32 34.5 Z"
        fill="#FB7185"
      />
    </svg>
  );
}

export function HomePage({
  cards,
  onOpenCard,
  onCreateBlankCard,
  onWakeOrRestCat,
  catAwake,
}: HomePageProps) {
  const primaryRoomId = cards[0]?.roomId || 'best-friend-card';

  const tapeColors = ['#FDBA74', '#FDA4AF', '#7DD3FC', '#6EE7B7'];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-28">
      {/* Homepage Hero: Cat Paw Webicon + Webname + Dual Subscripts */}
      <section className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center justify-center mb-4">
          <PotpotWebIcon size={68} />
        </div>

        <h1
          className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-900"
          style={{ textWrap: 'balance' }}
        >
          potpot
        </h1>

        <p className="mt-3 text-base sm:text-lg font-medium text-stone-800 max-w-2xl mx-auto">
          this website is made for my bestfriend, potpot.
        </p>

        <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xl mx-auto">
          An open scrapbook and message board where anyone can write, customize, and upload cards without signing in — tap the cat on this homepage to play.{' '}
          <button
            type="button"
            onClick={onWakeOrRestCat}
            className="text-orange-700 font-medium hover:underline underline-offset-4 ml-1"
          >
            ({catAwake ? 'Rest cat' : 'Wake cat'})
          </button>
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenCard(primaryRoomId, false)}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
          >
            <PenLine className="w-4 h-4 shrink-0" />
            <span>Write a Message</span>
          </button>

          <button
            type="button"
            onClick={() => void onCreateBlankCard()}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border border-stone-300 bg-white hover:border-orange-400 text-stone-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-orange-600 shrink-0" />
            <span>New Blank Card</span>
          </button>
        </div>
      </section>

      {/* Cards Wall: Clean Blank Cards ("write your message here.") or Uploaded Messages */}
      <section className="mt-12 sm:mt-14" aria-labelledby="home-cards-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-orange-200/70">
          <div>
            <h2
              id="home-cards-heading"
              className="font-display text-2xl font-bold text-stone-900"
            >
              Cards
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              Open any card below to write and upload a message—no sign-in needed.
            </p>
          </div>
          <span className="text-xs font-medium text-stone-500 tabular-nums">
            {cards.length} {cards.length === 1 ? 'card' : 'cards'}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, idx) => {
            const firstPage =
              card.pages && card.pages.length > 0 ? card.pages[0] : null;
            const paletteId = firstPage?.palette ?? card.palette;
            const fontId = firstPage?.font ?? card.font;
            const pal =
              PALETTE_OPTIONS.find((p) => p.id === paletteId) ?? PALETTE_OPTIONS[0];
            const font =
              FONT_OPTIONS.find((f) => f.id === fontId) ?? FONT_OPTIONS[0];

            const uploadedHeadline = (firstPage?.headline ?? card.headline ?? '').trim();
            const uploadedBody = (firstPage?.body ?? card.message ?? '').trim();
            const uploadedSender = (firstPage?.footerNote ?? card.sender ?? '').trim();
            const uploadedRecipient = (card.recipient ?? '').trim();
            const hasUploadedMessage = Boolean(uploadedHeadline || uploadedBody);
            const tapeColor = tapeColors[idx % tapeColors.length];

            return (
              <article
                key={card.roomId}
                className="relative pt-2 transition-transform hover:-translate-y-0.5"
              >
                {/* Scrapbook Washi Tape Accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 w-20 h-4 -rotate-1 opacity-90 shadow-2xs"
                  style={{
                    backgroundColor: tapeColor,
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0 5px, transparent 5px 10px)',
                  }}
                />

                <div
                  className="rounded-3xl border p-4 sm:p-5 shadow-xs flex flex-col justify-between min-h-[240px]"
                  style={{
                    backgroundColor: pal.surfaceBg,
                    borderColor: pal.borderColor,
                    color: pal.inkText,
                  }}
                >
                  <div
                    className="rounded-2xl border p-5 flex-1 flex flex-col justify-between"
                    style={{
                      backgroundColor: pal.innerBg,
                      borderColor: pal.borderColor,
                    }}
                  >
                    <div>
                      <div
                        className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b"
                        style={{
                          borderColor: pal.borderColor,
                          color: pal.mutedText,
                        }}
                      >
                        <span className="truncate font-medium">
                          {uploadedRecipient || `Card · ${card.roomId}`}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {card.pages?.length || 1}{' '}
                          {(card.pages?.length || 1) === 1 ? 'page' : 'pages'}
                        </span>
                      </div>

                      {hasUploadedMessage ? (
                        <div className="mt-4 space-y-2">
                          {uploadedHeadline && (
                            <h3
                              className="text-2xl font-bold leading-snug line-clamp-2"
                              style={{
                                fontFamily: font.fontFamily,
                                color: pal.inkText,
                              }}
                            >
                              {uploadedHeadline}
                            </h3>
                          )}
                          <p
                            className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap line-clamp-4"
                            style={{ color: pal.inkText }}
                          >
                            {uploadedBody || 'write your message here.'}
                          </p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenCard(card.roomId, false)}
                          className="mt-6 mb-4 w-full text-left group cursor-pointer focus:outline-none"
                        >
                          <p
                            className="text-xl sm:text-2xl opacity-65 group-hover:opacity-100 transition-opacity"
                            style={{
                              fontFamily: "'Caveat', cursive",
                              color: pal.mutedText,
                            }}
                          >
                            write your message here.
                          </p>
                        </button>
                      )}
                    </div>

                    <div
                      className="mt-4 pt-3 border-t flex items-center justify-between gap-3"
                      style={{ borderColor: pal.borderColor }}
                    >
                      <span
                        className="text-xs font-medium truncate"
                        style={{ color: pal.mutedText }}
                      >
                        {uploadedSender || 'Open to anyone'}
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        {hasUploadedMessage && (
                          <button
                            type="button"
                            onClick={() => onOpenCard(card.roomId, true)}
                            className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors hover:opacity-85 whitespace-nowrap"
                            style={{
                              borderColor: pal.borderColor,
                              color: pal.inkText,
                            }}
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenCard(card.roomId, false)}
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-transform active:scale-95 whitespace-nowrap"
                          style={{
                            backgroundColor: pal.accentBg,
                            color: pal.accentText,
                          }}
                        >
                          <PenLine className="w-3.5 h-3.5" />
                          <span>{hasUploadedMessage ? 'Edit' : 'Write'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

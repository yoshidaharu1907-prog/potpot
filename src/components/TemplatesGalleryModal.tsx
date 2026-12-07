import { Sparkles, X } from 'lucide-react';
import {
  FONT_OPTIONS,
  PALETTE_OPTIONS,
  TEMPLATE_OPTIONS,
} from '../shared/templates.ts';
import type { CardDocument, CardTemplateId, EventTheme } from '../shared/types.ts';

interface TemplatesGalleryModalProps {
  open: boolean;
  galleryCards: CardDocument[];
  currentRoomId: string;
  onClose: () => void;
  onSelectRoom: (roomId: string) => void;
  onStartFromTemplate: (occasion: EventTheme, template: CardTemplateId) => Promise<void>;
}

export function TemplatesGalleryModal({
  open,
  galleryCards,
  currentRoomId,
  onClose,
  onSelectRoom,
  onStartFromTemplate,
}: TemplatesGalleryModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl bg-[#FFFDF9] rounded-t-3xl sm:rounded-3xl border border-orange-200 shadow-xl p-6 pb-safe max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="gallery-modal-title"
              className="font-display text-2xl font-bold text-stone-900"
            >
              Templates & Live Rooms
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Create a new editable card or jump into an interactive community room.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates gallery"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Create New From Template */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold text-stone-700 mb-3">
            Start a Fresh Card from a Template
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {TEMPLATE_OPTIONS.map((tpl) => {
              const pal =
                PALETTE_OPTIONS.find((p) => p.id === tpl.defaultPalette) ??
                PALETTE_OPTIONS[0];
              const font =
                FONT_OPTIONS.find((f) => f.id === tpl.defaultFont) ??
                FONT_OPTIONS[0];

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={async () => {
                    await onStartFromTemplate(tpl.recommendedOccasion, tpl.id);
                    onClose();
                  }}
                  className="p-4 rounded-2xl border text-left transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between min-h-[130px]"
                  style={{
                    backgroundColor: pal.surfaceBg,
                    borderColor: pal.borderColor,
                    color: pal.inkText,
                  }}
                >
                  <div>
                    <div className="text-[11px] font-semibold capitalize opacity-80">
                      {tpl.recommendedOccasion}
                    </div>
                    <div
                      className="text-xl font-bold mt-1"
                      style={{ fontFamily: font.fontFamily }}
                    >
                      {tpl.name}
                    </div>
                  </div>
                  <p className="text-xs mt-3 opacity-80 line-clamp-2">
                    {tpl.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Featured Live Rooms */}
        <div className="mt-7 pt-6 border-t border-stone-200">
          <h3 className="text-xs font-semibold text-stone-700 mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>Open Live Showcase Cards</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {galleryCards.map((c) => {
              const pal =
                PALETTE_OPTIONS.find((p) => p.id === c.palette) ??
                PALETTE_OPTIONS[0];
              const font =
                FONT_OPTIONS.find((f) => f.id === c.font) ?? FONT_OPTIONS[0];
              const isCurrent = c.roomId === currentRoomId;

              return (
                <button
                  key={c.roomId}
                  type="button"
                  onClick={() => {
                    onSelectRoom(c.roomId);
                    onClose();
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md ${
                    isCurrent ? 'ring-2 ring-orange-500' : ''
                  }`}
                  style={{
                    backgroundColor: pal.innerBg,
                    borderColor: pal.borderColor,
                    color: pal.inkText,
                  }}
                >
                  <div
                    className="text-[11px] font-medium"
                    style={{ color: pal.mutedText }}
                  >
                    {c.occasion} · {c.wishes.length} wishes
                  </div>
                  <div
                    className="text-lg font-bold mt-1 line-clamp-1"
                    style={{ fontFamily: font.fontFamily }}
                  >
                    {c.headline?.trim() ||
                      c.pages?.[0]?.headline?.trim() ||
                      'write your message here.'}
                  </div>
                  <div className="text-xs opacity-75 mt-1 truncate">
                    {c.recipient?.trim() ||
                      c.pages?.[0]?.body?.trim() ||
                      `Card · ${c.roomId}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

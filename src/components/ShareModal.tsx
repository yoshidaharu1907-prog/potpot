import { useState } from 'react';
import { Check, Copy, Eye, Plus, Share2, Users, X } from 'lucide-react';
import { OCCASION_OPTIONS } from '../shared/templates.ts';
import type { EventTheme } from '../shared/types.ts';

interface ShareModalProps {
  open: boolean;
  roomId: string;
  onClose: () => void;
  onCreateNewRoom: (occasion: EventTheme) => Promise<void>;
  onSwitchToViewMode: () => void;
}

export function ShareModal({
  open,
  roomId,
  onClose,
  onCreateNewRoom,
  onSwitchToViewMode,
}: ShareModalProps) {
  const [copiedType, setCopiedType] = useState<'collab' | 'gift' | null>(null);
  const [creating, setCreating] = useState(false);

  if (!open) return null;

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const collabLink = `${baseUrl}?room=${encodeURIComponent(roomId)}`;
  const giftLink = `${baseUrl}?room=${encodeURIComponent(roomId)}&mode=view`;

  const copyUrl = async (url: string, type: 'collab' | 'gift') => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Fallback selection
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    }
  };

  const handleNewRoom = async (occasion: EventTheme) => {
    setCreating(true);
    try {
      await onCreateNewRoom(occasion);
      onClose();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#FFFDF9] rounded-t-3xl sm:rounded-3xl border border-orange-200 shadow-xl p-6 pb-safe max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="w-10 h-1.5 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-5 h-5 text-orange-600" />
            <h2
              id="share-modal-title"
              className="font-display text-xl font-bold text-stone-900"
            >
              Share this potpot card
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-stone-600">
          Invite friends to write and decorate together in real time, or send the finished animated card to your recipient.
        </p>

        {/* Link 1: Real-time collaboration */}
        <div className="mt-5 p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-orange-900">
            <Users className="w-4 h-4 text-orange-600" />
            <span>Co-Edit Link (Friends see live cursors & typing)</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={collabLink}
              aria-label="Collaboration link"
              className="flex-1 min-h-[44px] px-3 text-xs font-mono bg-white border border-orange-200 rounded-xl text-stone-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => copyUrl(collabLink, 'collab')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              {copiedType === 'collab' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Link 2: Recipient Gift Card View */}
        <div className="mt-3 p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <Eye className="w-4 h-4 text-stone-600" />
              <span>Gift Recipient Link (Clean card + animations)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onSwitchToViewMode();
                onClose();
              }}
              className="text-xs font-semibold text-orange-700 hover:underline whitespace-nowrap"
            >
              Preview now
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={giftLink}
              aria-label="Gift view link"
              className="flex-1 min-h-[44px] px-3 text-xs font-mono bg-stone-50 border border-stone-200 rounded-xl text-stone-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => copyUrl(giftLink, 'gift')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              {copiedType === 'gift' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Start a Fresh Card Room */}
        <div className="mt-6 pt-5 border-t border-stone-200">
          <p className="text-xs font-semibold text-stone-700 mb-3">
            Start a brand-new private card room
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {OCCASION_OPTIONS.map((occ) => (
              <button
                key={occ.id}
                type="button"
                disabled={creating}
                onClick={() => handleNewRoom(occ.id)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-200 bg-white hover:border-orange-400 hover:bg-orange-50 text-xs font-medium text-stone-800 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span className="truncate">{occ.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

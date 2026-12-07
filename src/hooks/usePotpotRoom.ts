import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase.ts';
import {
  buildDefaultCard,
  buildSeededGalleryCards,
  COLLABORATOR_COLORS,
  createPageFromLayout,
  CUTE_ALIAS_ANIMALS,
  CUTE_ALIAS_PREFIXES,
  DEFAULT_VOICEMAIL_WAVE,
} from '../shared/templates.ts';
import type {
  AnimationMode,
  CardDocument,
  CardPage,
  CardSticker,
  CardTemplateId,
  CollaboratorPresence,
  EffectBurstPayload,
  EventTheme,
  GuestWish,
  PageLayoutKind,
} from '../shared/types.ts';

function generateAlias(): string {
  const prefix =
    CUTE_ALIAS_PREFIXES[Math.floor(Math.random() * CUTE_ALIAS_PREFIXES.length)];
  const animal =
    CUTE_ALIAS_ANIMALS[Math.floor(Math.random() * CUTE_ALIAS_ANIMALS.length)];
  return `${prefix} ${animal}`;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function getGuestPresenceId(): string {
  const key = 'potpot_guest_presence_id';
  try {
    const existing = sessionStorage.getItem(key);
    if (existing && /^guest_[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const created = `guest_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(key, created);
    return created;
  } catch {
    return `guest_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function generateRoomCode(): string {
  const adjectives = ['sunny', 'peachy', 'honey', 'citrus', 'cozy', 'ginger', 'coral'];
  const nouns = ['cat', 'confetti', 'heart', 'wish', 'card', 'spark', 'toast'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${adj}-${noun}-${suffix}`;
}

function getInitialLocalCard(
  roomId: string,
  occasion?: EventTheme,
  template?: CardTemplateId
): CardDocument {
  const seeded = buildSeededGalleryCards().find((c) => c.roomId === roomId);
  if (seeded) return seeded;
  return buildDefaultCard(roomId, occasion, template);
}

function toValidStickers(stickers: CardSticker[]) {
  return stickers.slice(0, 18).map((s) => ({
    id: String(s.id).slice(0, 48),
    kind: s.kind,
    x: Math.min(100, Math.max(0, Number(s.x) || 50)),
    y: Math.min(100, Math.max(0, Number(s.y) || 50)),
    scale: Math.min(2, Math.max(0.5, Number(s.scale) || 1)),
    rotation: Math.min(180, Math.max(-180, Number(s.rotation) || 0)),
  }));
}

function sanitizeOptionalHttpUrl(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    const href = parsed.href;
    return href.length <= 1000 ? href : '';
  } catch {
    return '';
  }
}

function sanitizePagesForFirestore(
  pages: CardPage[] | undefined,
  fallbackCard: CardDocument
): CardPage[] {
  const source =
    Array.isArray(pages) && pages.length > 0
      ? pages.slice(0, 8)
      : [
          createPageFromLayout('cover-letter', {
            id: 'pg-cover',
            title: 'Page 1',
            palette: fallbackCard.palette,
            font: fallbackCard.font,
            pattern: fallbackCard.pattern || 'dots',
            textAlign: fallbackCard.textAlign || 'left',
            headline: fallbackCard.headline,
            body: fallbackCard.message,
            footerNote: fallbackCard.sender,
            photoPreset: fallbackCard.photoPreset || 'none',
            photoUrl: fallbackCard.photoUrl || '',
            photoCaption: fallbackCard.photoCaption || '',
            photoFrame: fallbackCard.photoFrame || 'polaroid',
            songPreset: fallbackCard.songPreset || 'none',
            songUrl: fallbackCard.songUrl || '',
            songTitle: fallbackCard.songTitle || '',
            songArtist: fallbackCard.songArtist || '',
          }),
        ];

  return source.map((pg, idx) => ({
    id: String(pg.id || `pg-${idx + 1}`).slice(0, 48),
    title: String(pg.title || `Page ${idx + 1}`).slice(0, 80),
    layout: pg.layout || 'cover-letter',
    palette: pg.palette || fallbackCard.palette || 'tangerine',
    font: pg.font || fallbackCard.font || 'fredoka',
    pattern: pg.pattern || 'dots',
    textAlign: pg.textAlign === 'center' ? 'center' : 'left',
    headline: String(pg.headline || '').slice(0, 500),
    body: String(pg.body || '').slice(0, 20000),
    footerNote: String(pg.footerNote || '').slice(0, 300),
    photoPreset: pg.photoPreset || 'none',
    photoUrl: sanitizeOptionalHttpUrl(pg.photoUrl),
    photoCaption: String(pg.photoCaption || '').slice(0, 300),
    photoFrame: pg.photoFrame || 'polaroid',
    songPreset: pg.songPreset || 'none',
    songUrl: sanitizeOptionalHttpUrl(pg.songUrl),
    songTitle: String(pg.songTitle || '').slice(0, 200),
    songArtist: String(pg.songArtist || '').slice(0, 200),
    videoPreset: pg.videoPreset || 'none',
    videoUrl: sanitizeOptionalHttpUrl(pg.videoUrl),
    videoTitle: String(pg.videoTitle || '').slice(0, 200),
    voicemailMood: pg.voicemailMood || 'none',
    voicemailUrl: sanitizeOptionalHttpUrl(pg.voicemailUrl),
    voicemailTitle: String(pg.voicemailTitle || '').slice(0, 200),
    voicemailSender: String(pg.voicemailSender || '').slice(0, 100),
    voicemailDurationSec: Math.min(
      600,
      Math.max(0, Number(pg.voicemailDurationSec) || 0)
    ),
    voicemailWave:
      Array.isArray(pg.voicemailWave) && pg.voicemailWave.length > 0
        ? pg.voicemailWave
            .slice(0, 32)
            .map((v) => Math.min(100, Math.max(5, Number(v) || 30)))
        : [...DEFAULT_VOICEMAIL_WAVE],
  }));
}

function sanitizeCardPayloadForCreate(
  card: CardDocument,
  ownerId: string,
  roomId: string
) {
  return {
    roomId: roomId.slice(0, 48),
    ownerId: ownerId.slice(0, 128),
    collabOpen: true,
    isPublic: true,
    isShowcase: false,
    occasion: card.occasion,
    template: card.template,
    font: card.font,
    palette: card.palette,
    pattern: card.pattern || 'dots',
    textAlign: card.textAlign || 'left',
    animation: card.animation,
    recipient: (card.recipient || '').slice(0, 1000),
    headline: (card.headline || '').slice(0, 1000),
    message: (card.message || '').slice(0, 50000),
    sender: (card.sender || '').slice(0, 1000),
    dateLabel: (card.dateLabel || '').slice(0, 200),
    photoPreset: card.photoPreset || 'none',
    photoUrl: sanitizeOptionalHttpUrl(card.photoUrl),
    photoCaption: (card.photoCaption || '').slice(0, 300),
    photoFrame: card.photoFrame || 'polaroid',
    songPreset: card.songPreset || 'none',
    songUrl: sanitizeOptionalHttpUrl(card.songUrl),
    songTitle: (card.songTitle || '').slice(0, 200),
    songArtist: (card.songArtist || '').slice(0, 200),
    pages: sanitizePagesForFirestore(card.pages, card),
    stickers: toValidStickers(card.stickers || []),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

interface UsePotpotRoomOptions {
  roomId: string;
  initialOccasion?: EventTheme;
  initialTemplate?: CardTemplateId;
}

export function usePotpotRoom({
  roomId,
  initialOccasion,
  initialTemplate,
}: UsePotpotRoomOptions) {
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);

  const [myName, setMyName] = useState<string>(() => generateAlias());
  const [myColor, setMyColor] = useState<string>(
    () =>
      COLLABORATOR_COLORS[
        Math.floor(Math.random() * COLLABORATOR_COLORS.length)
      ]
  );

  const [card, setCard] = useState<CardDocument>(() =>
    getInitialLocalCard(roomId, initialOccasion, initialTemplate)
  );
  const [wishes, setWishes] = useState<GuestWish[]>(
    () => getInitialLocalCard(roomId, initialOccasion, initialTemplate).wishes
  );
  const [users, setUsers] = useState<CollaboratorPresence[]>([]);
  const [existsInCloud, setExistsInCloud] = useState(false);
  const [isRoomSynced, setIsRoomSynced] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastBurst, setLastBurst] = useState<EffectBurstPayload | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const guestPresenceIdRef = useRef<string>(getGuestPresenceId());

  const cardRef = useRef(card);
  cardRef.current = card;
  const existsInCloudRef = useRef(existsInCloud);
  existsInCloudRef.current = existsInCloud;
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;
  const myNameRef = useRef(myName);
  myNameRef.current = myName;
  const myColorRef = useRef(myColor);
  myColorRef.current = myColor;

  const activeFocusFieldRef = useRef<string | null>(null);
  const pendingPatchRef = useRef<Partial<CardDocument>>({});
  const patchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const needsMediaBackfillRef = useRef<boolean>(false);
  const lastCursorSentAtRef = useRef<number>(0);
  const lastBurstSeenRef = useRef<Map<string, string>>(new Map());
  const localBurstStateRef = useRef<{
    kind: Exclude<AnimationMode, 'none'>;
    id: string;
    withMeow: boolean;
  }>({
    kind: 'confetti',
    id: '',
    withMeow: false,
  });

  // 1. Track Firebase Google Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user?.displayName) {
        setMyName(user.displayName.slice(0, 28));
      }
      if (user) {
        setAuthNotice(null);
      }
    });
    return unsub;
  }, []);

  // Reset local baseline when roomId changes
  useEffect(() => {
    const starter = getInitialLocalCard(roomId, initialOccasion, initialTemplate);
    setCard(starter);
    setWishes(starter.wishes);
    setUsers([]);
    setExistsInCloud(false);
    setIsRoomSynced(false);
    pendingPatchRef.current = {};
    needsMediaBackfillRef.current = false;
    lastBurstSeenRef.current.clear();
  }, [roomId, initialOccasion, initialTemplate]);

  // 2. Subscribe to card document in Firestore
  useEffect(() => {
    if (!authReady) return;
    const cardPath = `cards/${roomId}`;
    const cardDocRef = doc(db, 'cards', roomId);

    const unsubscribe = onSnapshot(
      cardDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setExistsInCloud(true);
          needsMediaBackfillRef.current =
            data.photoPreset === undefined ||
            data.photoUrl === undefined ||
            data.photoCaption === undefined ||
            data.photoFrame === undefined ||
            data.songPreset === undefined ||
            data.songUrl === undefined ||
            data.songTitle === undefined ||
            data.songArtist === undefined ||
            !Array.isArray(data.pages) ||
            data.pages.length === 0;

          setCard((prev) => {
            const focused = activeFocusFieldRef.current;
            const updatedAtMs =
              data.updatedAt instanceof Timestamp
                ? data.updatedAt.toMillis()
                : Date.now();
            const nextCardBase: CardDocument = {
              ...prev,
              roomId: data.roomId ?? roomId,
              occasion: data.occasion ?? prev.occasion,
              template: data.template ?? prev.template,
              font: data.font ?? prev.font,
              palette: data.palette ?? prev.palette,
              pattern: data.pattern ?? 'dots',
              textAlign: data.textAlign ?? 'left',
              animation: data.animation ?? prev.animation,
              recipient:
                focused === 'recipient'
                  ? prev.recipient
                  : data.recipient ?? prev.recipient,
              headline:
                focused === 'headline'
                  ? prev.headline
                  : data.headline ?? prev.headline,
              message:
                focused === 'message'
                  ? prev.message
                  : data.message ?? prev.message,
              sender:
                focused === 'sender'
                  ? prev.sender
                  : data.sender ?? prev.sender,
              dateLabel:
                focused === 'dateLabel'
                  ? prev.dateLabel
                  : data.dateLabel ?? prev.dateLabel,
              photoPreset: data.photoPreset ?? prev.photoPreset,
              photoUrl:
                focused === 'photoUrl'
                  ? prev.photoUrl
                  : data.photoUrl ?? prev.photoUrl,
              photoCaption:
                focused === 'photoCaption'
                  ? prev.photoCaption
                  : data.photoCaption ?? prev.photoCaption,
              photoFrame: data.photoFrame ?? prev.photoFrame,
              songPreset: data.songPreset ?? prev.songPreset,
              songUrl:
                focused === 'songUrl'
                  ? prev.songUrl
                  : data.songUrl ?? prev.songUrl,
              songTitle:
                focused === 'songTitle'
                  ? prev.songTitle
                  : data.songTitle ?? prev.songTitle,
              songArtist:
                focused === 'songArtist'
                  ? prev.songArtist
                  : data.songArtist ?? prev.songArtist,
              stickers: Array.isArray(data.stickers)
                ? (data.stickers as CardSticker[])
                : prev.stickers,
              updatedAt: updatedAtMs,
              version: prev.version + 1,
            };

            const incomingPages =
              Array.isArray(data.pages) && data.pages.length > 0
                ? (data.pages as CardPage[])
                : sanitizePagesForFirestore(undefined, nextCardBase);

            const mergedPages = incomingPages.map((pg) => {
              const prevPg = prev.pages.find((p) => p.id === pg.id);
              if (!prevPg || !focused) return pg;
              const prefix = `page:${pg.id}:`;
              if (!focused.startsWith(prefix)) return pg;
              const fieldKey = focused.slice(prefix.length) as keyof CardPage;
              return {
                ...pg,
                [fieldKey]: prevPg[fieldKey],
              };
            });

            return {
              ...nextCardBase,
              pages: mergedPages,
            };
          });
        } else {
          setExistsInCloud(false);
          needsMediaBackfillRef.current = false;
        }
        setIsRoomSynced(true);
      },
      (error) => {
        // If unauthenticated on a private card, show sign-in prompt cleanly
        if (
          error instanceof Error &&
          error.message.toLowerCase().includes('permission') &&
          !authUserRef.current
        ) {
          setIsRoomSynced(true);
          setAuthNotice('Sign in with Google to view or collaborate on this private card.');
          return;
        }
        handleFirestoreError(error, OperationType.GET, cardPath);
      }
    );

    return unsubscribe;
  }, [authReady, roomId, authUser?.uid]);

  // 3. Subscribe to wishes subcollection when card exists in Firestore
  useEffect(() => {
    if (!authReady || !existsInCloud) return;
    const wishesPath = `cards/${roomId}/wishes`;
    const q = query(
      collection(db, 'cards', roomId, 'wishes'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: GuestWish[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdAtMs =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toMillis()
              : Date.now();
          return {
            id: data.id || d.id,
            author: data.authorName || 'Friend',
            text: data.text || '',
            color: data.authorColor || '#EA580C',
            createdAt: createdAtMs,
          };
        });
        setWishes(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, wishesPath);
      }
    );

    return unsubscribe;
  }, [authReady, existsInCloud, roomId]);

  // 4. Subscribe to live collaborator cursors & bursts in Firestore
  useEffect(() => {
    if (!authReady || !existsInCloud) return;
    const presencePath = `cards/${roomId}/presence`;
    const q = query(collection(db, 'cards', roomId, 'presence'), limit(30));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const now = Date.now();
        const activeList: CollaboratorPresence[] = [];

        snapshot.docs.forEach((d) => {
          const data = d.data();
          const updatedAtMs =
            data.updatedAt instanceof Timestamp
              ? data.updatedAt.toMillis()
              : now;

          // Only show recently active collaborators (within 3 minutes)
          if (now - updatedAtMs > 180000) return;

          const uid = data.userId || d.id;
          activeList.push({
            socketId: uid,
            clientId: uid,
            name: data.name || 'Friend',
            color: data.color || '#EA580C',
            cursor: data.cursorActive
              ? {
                  x: typeof data.cursorX === 'number' ? data.cursorX : 50,
                  y: typeof data.cursorY === 'number' ? data.cursorY : 50,
                  active: true,
                }
              : null,
            typingField: data.typingField || null,
            lastSeen: updatedAtMs,
          });

          // Detect remote burst triggers
          const activeUid =
            authUserRef.current && authUserRef.current.emailVerified
              ? authUserRef.current.uid
              : guestPresenceIdRef.current;
          const burstId = typeof data.burstId === 'string' ? data.burstId : '';
          if (burstId && uid !== activeUid) {
            const prevBurst = lastBurstSeenRef.current.get(uid);
            if (prevBurst !== undefined && prevBurst !== burstId) {
              setLastBurst({
                kind: data.burstKind || 'confetti',
                x: typeof data.cursorX === 'number' ? data.cursorX : 50,
                y: typeof data.cursorY === 'number' ? data.cursorY : 50,
                senderName: data.name || 'Friend',
                burstId,
                withMeow: Boolean(data.burstWithMeow),
              });
            }
            lastBurstSeenRef.current.set(uid, burstId);
          } else if (burstId) {
            lastBurstSeenRef.current.set(uid, burstId);
          }
        });

        setUsers(activeList);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, presencePath);
      }
    );

    return unsubscribe;
  }, [authReady, existsInCloud, roomId]);

  const getActiveActorId = useCallback(() => {
    const user = authUserRef.current;
    if (user && user.emailVerified) return user.uid;
    return guestPresenceIdRef.current;
  }, []);

  const writePresence = useCallback(
    async (overrides?: {
      name?: string;
      color?: string;
      cursorX?: number;
      cursorY?: number;
      cursorActive?: boolean;
      typingField?: string | null;
      burstKind?: Exclude<AnimationMode, 'none'>;
      burstId?: string;
      burstWithMeow?: boolean;
    }) => {
      if (!existsInCloudRef.current) return;
      const actorId = getActiveActorId();

      const presencePath = `cards/${roomId}/presence/${actorId}`;
      const payload = {
        userId: actorId,
        name: (overrides?.name ?? myNameRef.current).trim().slice(0, 60) || 'Friend',
        color: /^#[0-9a-fA-F]{6}$/.test(overrides?.color ?? myColorRef.current)
          ? (overrides?.color ?? myColorRef.current)
          : '#EA580C',
        cursorX: Math.min(100, Math.max(0, overrides?.cursorX ?? 50)),
        cursorY: Math.min(100, Math.max(0, overrides?.cursorY ?? 50)),
        cursorActive: Boolean(overrides?.cursorActive),
        typingField: (overrides?.typingField ?? activeFocusFieldRef.current ?? '').slice(0, 32),
        burstKind: overrides?.burstKind ?? localBurstStateRef.current.kind,
        burstId: (overrides?.burstId ?? localBurstStateRef.current.id).slice(0, 64),
        burstWithMeow: Boolean(
          overrides?.burstWithMeow ?? localBurstStateRef.current.withMeow
        ),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'cards', roomId, 'presence', actorId), payload);
      } catch {
        // Best-effort presence sync
      }
    },
    [getActiveActorId, roomId]
  );

  // Register presence when cloud room exists (works for guests & signed-in users)
  useEffect(() => {
    if (!authReady || !existsInCloud) return;
    const actorId = getActiveActorId();
    void writePresence({ cursorActive: false });

    return () => {
      if (existsInCloudRef.current) {
        deleteDoc(doc(db, 'cards', roomId, 'presence', actorId)).catch(() => {
          // Best-effort cleanup on room leave
        });
      }
    };
  }, [authReady, authUser?.uid, authUser?.emailVerified, existsInCloud, getActiveActorId, roomId, writePresence]);

  // Ensure card exists in Firestore before updating (open to anyone without signing in)
  const ensureCloudCardExists = useCallback(
    async (baseCard: CardDocument): Promise<boolean> => {
      if (existsInCloudRef.current) return true;
      const user = authUserRef.current;
      const ownerId = user && user.emailVerified ? user.uid : 'guest';

      const cardPath = `cards/${roomId}`;
      try {
        await setDoc(
          doc(db, 'cards', roomId),
          sanitizeCardPayloadForCreate(baseCard, ownerId, roomId)
        );
        setExistsInCloud(true);
        existsInCloudRef.current = true;
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, cardPath);
      }
    },
    [roomId]
  );

  const flushPendingPatch = useCallback(async () => {
    if (patchTimerRef.current) {
      clearTimeout(patchTimerRef.current);
      patchTimerRef.current = null;
    }

    const patch = pendingPatchRef.current;
    if (Object.keys(patch).length === 0) return;
    pendingPatchRef.current = {};
    setSaveStatus('saving');

    if (!existsInCloudRef.current) {
      await ensureCloudCardExists(cardRef.current);
      setSaveStatus('saved');
      return;
    }

    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.occasion !== undefined) updatePayload.occasion = patch.occasion;
    if (patch.template !== undefined) updatePayload.template = patch.template;
    if (patch.font !== undefined) updatePayload.font = patch.font;
    if (patch.palette !== undefined) updatePayload.palette = patch.palette;
    if (patch.pattern !== undefined) updatePayload.pattern = patch.pattern;
    if (patch.textAlign !== undefined) updatePayload.textAlign = patch.textAlign;
    if (patch.animation !== undefined) updatePayload.animation = patch.animation;
    if (patch.recipient !== undefined)
      updatePayload.recipient = patch.recipient.slice(0, 1000);
    if (patch.headline !== undefined)
      updatePayload.headline = patch.headline.slice(0, 1000);
    if (patch.message !== undefined)
      updatePayload.message = patch.message.slice(0, 50000);
    if (patch.sender !== undefined)
      updatePayload.sender = patch.sender.slice(0, 1000);
    if (patch.dateLabel !== undefined)
      updatePayload.dateLabel = patch.dateLabel.slice(0, 200);
    if (patch.photoPreset !== undefined)
      updatePayload.photoPreset = patch.photoPreset;
    if (patch.photoUrl !== undefined)
      updatePayload.photoUrl = sanitizeOptionalHttpUrl(patch.photoUrl);
    if (patch.photoCaption !== undefined)
      updatePayload.photoCaption = patch.photoCaption.slice(0, 300);
    if (patch.photoFrame !== undefined)
      updatePayload.photoFrame = patch.photoFrame;
    if (patch.songPreset !== undefined)
      updatePayload.songPreset = patch.songPreset;
    if (patch.songUrl !== undefined)
      updatePayload.songUrl = sanitizeOptionalHttpUrl(patch.songUrl);
    if (patch.songTitle !== undefined)
      updatePayload.songTitle = patch.songTitle.slice(0, 200);
    if (patch.songArtist !== undefined)
      updatePayload.songArtist = patch.songArtist.slice(0, 200);
    if (patch.pages !== undefined)
      updatePayload.pages = sanitizePagesForFirestore(patch.pages, cardRef.current);
    if (patch.stickers !== undefined)
      updatePayload.stickers = toValidStickers(patch.stickers);

    // Ensure older Firestore cards missing media or pages fields still pass isValidCard rules
    if (needsMediaBackfillRef.current) {
      const current = cardRef.current;
      if (updatePayload.photoPreset === undefined)
        updatePayload.photoPreset = current.photoPreset || 'none';
      if (updatePayload.photoUrl === undefined)
        updatePayload.photoUrl = sanitizeOptionalHttpUrl(current.photoUrl);
      if (updatePayload.photoCaption === undefined)
        updatePayload.photoCaption = (current.photoCaption || '').slice(0, 300);
      if (updatePayload.photoFrame === undefined)
        updatePayload.photoFrame = current.photoFrame || 'polaroid';
      if (updatePayload.songPreset === undefined)
        updatePayload.songPreset = current.songPreset || 'none';
      if (updatePayload.songUrl === undefined)
        updatePayload.songUrl = sanitizeOptionalHttpUrl(current.songUrl);
      if (updatePayload.songTitle === undefined)
        updatePayload.songTitle = (current.songTitle || '').slice(0, 200);
      if (updatePayload.songArtist === undefined)
        updatePayload.songArtist = (current.songArtist || '').slice(0, 200);
      if (updatePayload.pages === undefined)
        updatePayload.pages = sanitizePagesForFirestore(current.pages, current);
    }

    const cardPath = `cards/${roomId}`;
    try {
      await updateDoc(doc(db, 'cards', roomId), updatePayload);
      needsMediaBackfillRef.current = false;
      setSaveStatus('saved');
    } catch (error) {
      setSaveStatus('idle');
      handleFirestoreError(error, OperationType.UPDATE, cardPath);
    }
  }, [ensureCloudCardExists, roomId]);

  const patchCard = useCallback(
    (patch: Partial<CardDocument>) => {
      setCard((prev) => {
        const nextCard: CardDocument = {
          ...prev,
          ...patch,
          updatedAt: Date.now(),
        };
        // Keep cover page (pages[0]) synchronized if top-level card design/letter fields were patched
        if (
          patch.pages === undefined &&
          Array.isArray(nextCard.pages) &&
          nextCard.pages.length > 0 &&
          (patch.palette !== undefined ||
            patch.font !== undefined ||
            patch.pattern !== undefined ||
            patch.textAlign !== undefined ||
            patch.headline !== undefined ||
            patch.message !== undefined ||
            patch.sender !== undefined ||
            patch.photoPreset !== undefined ||
            patch.photoUrl !== undefined ||
            patch.photoCaption !== undefined ||
            patch.photoFrame !== undefined ||
            patch.songPreset !== undefined ||
            patch.songUrl !== undefined ||
            patch.songTitle !== undefined ||
            patch.songArtist !== undefined)
        ) {
          const updatedCover: CardPage = {
            ...nextCard.pages[0],
            palette: nextCard.palette,
            font: nextCard.font,
            pattern: nextCard.pattern,
            textAlign: nextCard.textAlign,
            headline: nextCard.headline,
            body: nextCard.message,
            footerNote: nextCard.sender,
            photoPreset: nextCard.photoPreset,
            photoUrl: nextCard.photoUrl,
            photoCaption: nextCard.photoCaption,
            photoFrame: nextCard.photoFrame,
            songPreset: nextCard.songPreset,
            songUrl: nextCard.songUrl,
            songTitle: nextCard.songTitle,
            songArtist: nextCard.songArtist,
          };
          nextCard.pages = [updatedCover, ...nextCard.pages.slice(1)];
          pendingPatchRef.current = {
            ...pendingPatchRef.current,
            ...patch,
            pages: nextCard.pages,
          };
        } else {
          pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
        }
        return nextCard;
      });

      const isTextEdit =
        patch.recipient !== undefined ||
        patch.headline !== undefined ||
        patch.message !== undefined ||
        patch.sender !== undefined ||
        patch.dateLabel !== undefined ||
        patch.photoUrl !== undefined ||
        patch.photoCaption !== undefined ||
        patch.songUrl !== undefined ||
        patch.songTitle !== undefined ||
        patch.songArtist !== undefined ||
        Boolean(activeFocusFieldRef.current?.startsWith('page:'));

      if (patchTimerRef.current) {
        clearTimeout(patchTimerRef.current);
      }

      patchTimerRef.current = setTimeout(
        () => {
          void flushPendingPatch();
        },
        isTextEdit ? 1000 : 250
      );
    },
    [flushPendingPatch]
  );

  const updatePage = useCallback(
    (pageIndex: number, pagePatch: Partial<CardPage>) => {
      const current = cardRef.current;
      const basePages =
        Array.isArray(current.pages) && current.pages.length > 0
          ? current.pages
          : sanitizePagesForFirestore(undefined, current);

      const safeIdx = Math.min(basePages.length - 1, Math.max(0, pageIndex));
      const updatedPages = basePages.map((pg, idx) =>
        idx === safeIdx ? { ...pg, ...pagePatch } : pg
      );

      const topPatch: Partial<CardDocument> = { pages: updatedPages };
      if (safeIdx === 0) {
        const p0 = updatedPages[0];
        topPatch.palette = p0.palette;
        topPatch.font = p0.font;
        topPatch.pattern = p0.pattern;
        topPatch.textAlign = p0.textAlign;
        topPatch.headline = p0.headline;
        topPatch.message = p0.body;
        topPatch.sender = p0.footerNote;
        topPatch.photoPreset = p0.photoPreset;
        topPatch.photoUrl = p0.photoUrl;
        topPatch.photoCaption = p0.photoCaption;
        topPatch.photoFrame = p0.photoFrame;
        topPatch.songPreset = p0.songPreset;
        topPatch.songUrl = p0.songUrl;
        topPatch.songTitle = p0.songTitle;
        topPatch.songArtist = p0.songArtist;
      }

      patchCard(topPatch);
    },
    [patchCard]
  );

  const addPage = useCallback(
    (layout: PageLayoutKind): number => {
      const current = cardRef.current;
      const basePages =
        Array.isArray(current.pages) && current.pages.length > 0
          ? current.pages
          : sanitizePagesForFirestore(undefined, current);
      if (basePages.length >= 8) return basePages.length - 1;
      const newPage = createPageFromLayout(layout, {
        title:
          layout === 'photo-story'
            ? `Photo Page ${basePages.length + 1}`
            : layout === 'video-stage'
            ? `Video Page ${basePages.length + 1}`
            : layout === 'voice-note'
            ? `Voicemail ${basePages.length + 1}`
            : `Page ${basePages.length + 1}`,
      });
      const nextPages = [...basePages, newPage];
      patchCard({ pages: nextPages });
      return nextPages.length - 1;
    },
    [patchCard]
  );

  const removePage = useCallback(
    (pageIndex: number): number => {
      const current = cardRef.current;
      const basePages = current.pages || [];
      if (basePages.length <= 1) return 0;
      const nextPages = basePages.filter((_, idx) => idx !== pageIndex);
      patchCard({ pages: nextPages });
      return Math.max(0, Math.min(pageIndex, nextPages.length - 1));
    },
    [patchCard]
  );

  const movePage = useCallback(
    (pageIndex: number, direction: 'left' | 'right'): number => {
      const basePages = [...(cardRef.current.pages || [])];
      const targetIndex = direction === 'left' ? pageIndex - 1 : pageIndex + 1;
      if (
        pageIndex < 0 ||
        pageIndex >= basePages.length ||
        targetIndex < 0 ||
        targetIndex >= basePages.length
      ) {
        return pageIndex;
      }
      const [moved] = basePages.splice(pageIndex, 1);
      basePages.splice(targetIndex, 0, moved);
      patchCard({ pages: basePages });
      return targetIndex;
    },
    [patchCard]
  );

  const updateProfile = useCallback(
    (name: string, color: string) => {
      setMyName(name);
      setMyColor(color);
      void writePresence({ name, color, cursorActive: false });
    },
    [writePresence]
  );

  const moveCursor = useCallback(
    (x: number, y: number, active: boolean, field?: string | null) => {
      if (!existsInCloudRef.current) return;
      const now = performance.now();
      if (active && now - lastCursorSentAtRef.current < 450) return;
      lastCursorSentAtRef.current = now;
      void writePresence({
        cursorX: x,
        cursorY: y,
        cursorActive: active,
        typingField: field ?? activeFocusFieldRef.current ?? '',
      });
    },
    [writePresence]
  );

  const setTypingField = useCallback(
    (field: string | null) => {
      activeFocusFieldRef.current = field;
      if (field === null) {
        void flushPendingPatch();
      }
      if (existsInCloudRef.current) {
        void writePresence({ typingField: field ?? '', cursorActive: Boolean(field) });
      }
    },
    [flushPendingPatch, writePresence]
  );

  const upsertSticker = useCallback(
    (sticker: CardSticker) => {
      const prevStickers = cardRef.current.stickers;
      const exists = prevStickers.some((s) => s.id === sticker.id);
      const nextStickers = exists
        ? prevStickers.map((s) => (s.id === sticker.id ? sticker : s))
        : [...prevStickers, sticker].slice(0, 18);

      patchCard({ stickers: nextStickers });
    },
    [patchCard]
  );

  const removeSticker = useCallback(
    (stickerId: string) => {
      const nextStickers = cardRef.current.stickers.filter(
        (s) => s.id !== stickerId
      );
      patchCard({ stickers: nextStickers });
    },
    [patchCard]
  );

  const uploadMessageNow = useCallback(async (): Promise<boolean> => {
    setSaveStatus('saving');
    if (Object.keys(pendingPatchRef.current).length > 0) {
      await flushPendingPatch();
    } else if (!existsInCloudRef.current) {
      await ensureCloudCardExists(cardRef.current);
    } else {
      // Force full current card sync so uploaded message is immediately persisted
      const current = cardRef.current;
      try {
        await updateDoc(doc(db, 'cards', roomId), {
          recipient: (current.recipient || '').slice(0, 1000),
          headline: (current.headline || '').slice(0, 1000),
          message: (current.message || '').slice(0, 50000),
          sender: (current.sender || '').slice(0, 1000),
          dateLabel: (current.dateLabel || '').slice(0, 200),
          pages: sanitizePagesForFirestore(current.pages, current),
          stickers: toValidStickers(current.stickers || []),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        setSaveStatus('idle');
        handleFirestoreError(error, OperationType.UPDATE, `cards/${roomId}`);
      }
    }
    setSaveStatus('saved');
    return true;
  }, [ensureCloudCardExists, flushPendingPatch, roomId]);

  const addWish = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const user = authUserRef.current;
      const authorId = user && user.emailVerified ? user.uid : 'guest';
      const wishId = generateId('wish');

      const ready = await ensureCloudCardExists(cardRef.current);
      if (!ready) return;

      const wishPath = `cards/${roomId}/wishes/${wishId}`;
      try {
        await setDoc(doc(db, 'cards', roomId, 'wishes', wishId), {
          id: wishId,
          authorId,
          authorName: (myNameRef.current || 'Friend').slice(0, 60),
          authorColor: /^#[0-9a-fA-F]{6}$/.test(myColorRef.current)
            ? myColorRef.current
            : '#EA580C',
          text: trimmed.slice(0, 20000),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, wishPath);
      }
    },
    [ensureCloudCardExists, roomId]
  );

  const removeWish = useCallback(
    async (wishId: string) => {
      if (!existsInCloudRef.current || !authUserRef.current?.emailVerified) {
        setWishes((prev) => prev.filter((w) => w.id !== wishId));
        return;
      }
      const wishPath = `cards/${roomId}/wishes/${wishId}`;
      try {
        await deleteDoc(doc(db, 'cards', roomId, 'wishes', wishId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, wishPath);
      }
    },
    [roomId]
  );

  const triggerBurst = useCallback(
    (
      kind: Exclude<AnimationMode, 'none'>,
      x = 50,
      y = 50,
      withMeow = false
    ) => {
      const burstId = generateId('burst');
      localBurstStateRef.current = { kind, id: burstId, withMeow };
      // Show burst immediately locally
      setLastBurst({
        kind,
        x,
        y,
        senderName: myNameRef.current || 'You',
        burstId,
        withMeow,
      });

      if (existsInCloudRef.current) {
        void writePresence({
          cursorX: x,
          cursorY: y,
          cursorActive: true,
          burstKind: kind,
          burstId,
          burstWithMeow: withMeow,
        });
      }
    },
    [writePresence]
  );

  const createCloudRoom = useCallback(
    async (occasion: EventTheme, template?: CardTemplateId): Promise<string> => {
      const nextId = generateRoomCode();
      const freshCard = buildDefaultCard(nextId, occasion, template);
      const user = authUserRef.current;
      const ownerId = user && user.emailVerified ? user.uid : 'guest';

      const cardPath = `cards/${nextId}`;
      try {
        await setDoc(
          doc(db, 'cards', nextId),
          sanitizeCardPayloadForCreate(freshCard, ownerId, nextId)
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, cardPath);
      }

      return nextId;
    },
    []
  );

  const loadShowcaseCards = useCallback(async (): Promise<CardDocument[]> => {
    const builtIn = buildSeededGalleryCards();
    try {
      const q = query(
        collection(db, 'cards'),
        where('isPublic', '==', true),
        limit(24)
      );
      const snap = await getDocs(q);
      const cloudCards: CardDocument[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          ...buildDefaultCard(d.id),
          ...data,
          roomId: d.id,
          wishes: [],
          updatedAt:
            data.updatedAt instanceof Timestamp
              ? data.updatedAt.toMillis()
              : Date.now(),
          version: 1,
        } as CardDocument;
      });
      cloudCards.sort((a, b) => b.updatedAt - a.updatedAt);

      const merged = [...cloudCards];
      for (const b of builtIn) {
        if (!merged.some((m) => m.roomId === b.roomId)) {
          merged.push(b);
        }
      }
      return merged;
    } catch {
      return builtIn;
    }
  }, []);

  const mergedCard: CardDocument = {
    ...card,
    wishes,
  };

  const selfId = getActiveActorId();
  const otherUsers = users.filter((u) => u.socketId !== selfId);

  return {
    card: mergedCard,
    users:
      users.length > 0
        ? users
        : [
            {
              socketId: selfId,
              clientId: selfId,
              name: myName,
              color: myColor,
              cursor: null,
              typingField: null,
              lastSeen: Date.now(),
            },
          ],
    otherUsers,
    selfSocketId: selfId,
    myName,
    myColor,
    authReady,
    authUser,
    authNotice,
    connected: isRoomSynced,
    existsInCloud,
    isRoomSynced,
    saveStatus,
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
    uploadMessageNow,
    addWish,
    removeWish,
    triggerBurst,
    createCloudRoom,
    loadShowcaseCards,
    saveRoomToCloud: () => ensureCloudCardExists(cardRef.current),
  };
}

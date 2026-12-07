export type EventTheme =
  | 'birthday'
  | 'valentines'
  | 'anniversary'
  | 'celebration'
  | 'thankyou';

export type CardTemplateId =
  | 'tangerine-bash'
  | 'velvet-heart'
  | 'sunlit-editorial'
  | 'polaroid-memory'
  | 'midnight-toast'
  | 'botanical-note';

export type FontChoice =
  | 'fraunces'
  | 'playfair'
  | 'fredoka'
  | 'pacifico'
  | 'caveat'
  | 'jakarta'
  | 'dancing'
  | 'lobster'
  | 'sacramento'
  | 'abril'
  | 'patrick'
  | 'cormorant'
  | 'greatvibes'
  | 'satisfy'
  | 'bricolage'
  | 'cookie'
  | 'courgette'
  | 'amatic';

export type ColorPaletteId =
  | 'tangerine'
  | 'rosewood'
  | 'buttercream'
  | 'espresso'
  | 'sage'
  | 'cream'
  | 'lavender'
  | 'sky'
  | 'coral'
  | 'berry'
  | 'matcha'
  | 'cobalt';

export type CardPatternId =
  | 'plain'
  | 'dots'
  | 'hearts'
  | 'stripes'
  | 'stars';

export type TextAlignChoice = 'left' | 'center';

export type PhotoPresetId =
  | 'none'
  | 'url'
  | 'cake-art'
  | 'roses-art'
  | 'cat-party'
  | 'starry-toast'
  | 'balloons-art'
  | 'coffee-note';

export type PhotoFrameStyle = 'polaroid' | 'rounded' | 'arched';

export type SongPresetId =
  | 'none'
  | 'happy-birthday'
  | 'valentine-waltz'
  | 'party-chime'
  | 'lullaby';

export type PageLayoutKind =
  | 'cover-letter'
  | 'photo-story'
  | 'video-stage'
  | 'voice-note'
  | 'memory-spread';

export type VideoPresetId =
  | 'none'
  | 'url'
  | 'lantern-wish'
  | 'sparkler-reel'
  | 'local';

export type VoicemailMoodId =
  | 'none'
  | 'birthday-cheer'
  | 'sweet-purr'
  | 'party-applause'
  | 'cozy-greeting';

export interface CardPage {
  id: string;
  title: string;
  layout: PageLayoutKind;
  palette: ColorPaletteId;
  font: FontChoice;
  pattern: CardPatternId;
  textAlign: TextAlignChoice;
  headline: string;
  body: string;
  footerNote: string;
  photoPreset: PhotoPresetId;
  photoUrl: string;
  photoCaption: string;
  photoFrame: PhotoFrameStyle;
  songPreset: SongPresetId;
  songUrl: string;
  songTitle: string;
  songArtist: string;
  videoPreset: VideoPresetId;
  videoUrl: string;
  videoTitle: string;
  voicemailMood: VoicemailMoodId;
  voicemailUrl: string;
  voicemailTitle: string;
  voicemailSender: string;
  voicemailDurationSec: number;
  voicemailWave: number[];
}

export type AnimationMode =
  | 'confetti'
  | 'hearts'
  | 'confetti-hearts'
  | 'sparkles'
  | 'none';

export type StickerKind =
  | 'cat'
  | 'cake'
  | 'heart'
  | 'balloon'
  | 'sparkle'
  | 'flower'
  | 'gift'
  | 'party';

export interface CardSticker {
  id: string;
  kind: StickerKind;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface GuestWish {
  id: string;
  author: string;
  text: string;
  color: string;
  createdAt: number;
}

export interface CardDocument {
  roomId: string;
  occasion: EventTheme;
  template: CardTemplateId;
  font: FontChoice;
  palette: ColorPaletteId;
  pattern: CardPatternId;
  textAlign: TextAlignChoice;
  animation: AnimationMode;
  recipient: string;
  headline: string;
  message: string;
  sender: string;
  dateLabel: string;
  photoPreset: PhotoPresetId;
  photoUrl: string;
  photoCaption: string;
  photoFrame: PhotoFrameStyle;
  songPreset: SongPresetId;
  songUrl: string;
  songTitle: string;
  songArtist: string;
  pages: CardPage[];
  stickers: CardSticker[];
  wishes: GuestWish[];
  updatedAt: number;
  version: number;
}

export interface CursorPosition {
  x: number;
  y: number;
  active: boolean;
  field?: string | null;
}

export interface CollaboratorPresence {
  socketId: string;
  clientId: string;
  name: string;
  color: string;
  cursor: CursorPosition | null;
  typingField: string | null;
  lastSeen: number;
}

export interface EffectBurstPayload {
  kind: Exclude<AnimationMode, 'none'>;
  x?: number;
  y?: number;
  senderName: string;
  burstId: string;
  withMeow?: boolean;
}

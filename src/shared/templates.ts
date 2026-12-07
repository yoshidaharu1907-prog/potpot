import type {
  AnimationMode,
  CardDocument,
  CardPage,
  CardPatternId,
  CardTemplateId,
  ColorPaletteId,
  EventTheme,
  FontChoice,
  PageLayoutKind,
  PhotoFrameStyle,
  PhotoPresetId,
  SongPresetId,
  StickerKind,
  VideoPresetId,
  VoicemailMoodId,
} from './types.ts';

export interface FontOption {
  id: FontChoice;
  label: string;
  sample: string;
  fontFamily: string;
  headlineClass: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'fraunces',
    label: 'Warm Editorial',
    sample: 'Happy Day',
    fontFamily: "'Fraunces', Georgia, serif",
    headlineClass: 'tracking-tight font-bold',
  },
  {
    id: 'fredoka',
    label: 'Playful Pop',
    sample: 'Party Time!',
    fontFamily: "'Fredoka', sans-serif",
    headlineClass: 'tracking-normal font-semibold',
  },
  {
    id: 'bricolage',
    label: 'Bright Poster',
    sample: 'So Proud!',
    fontFamily: "'Bricolage Grotesque', sans-serif",
    headlineClass: 'tracking-tight font-bold',
  },
  {
    id: 'pacifico',
    label: 'Ribbon Script',
    sample: 'With Love',
    fontFamily: "'Pacifico', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'dancing',
    label: 'Waltz Script',
    sample: 'Sweet Wishes',
    fontFamily: "'Dancing Script', cursive",
    headlineClass: 'tracking-normal font-bold',
  },
  {
    id: 'greatvibes',
    label: 'Grand Calligraphy',
    sample: 'Forever Yours',
    fontFamily: "'Great Vibes', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'satisfy',
    label: 'Breezy Brush',
    sample: 'Warm Hugs',
    fontFamily: "'Satisfy', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'cookie',
    label: 'Vintage Script',
    sample: 'Sweetest Day',
    fontFamily: "'Cookie', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'courgette',
    label: 'Friendly Italic',
    sample: 'Best Wishes',
    fontFamily: "'Courgette', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'playfair',
    label: 'Classic Serif',
    sample: 'Dearest',
    fontFamily: "'Playfair Display', Georgia, serif",
    headlineClass: 'tracking-tight font-bold italic',
  },
  {
    id: 'cormorant',
    label: 'Atelier Serif',
    sample: 'Fondest Love',
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    headlineClass: 'tracking-tight font-bold italic',
  },
  {
    id: 'abril',
    label: 'Headline Display',
    sample: 'Big Cheers',
    fontFamily: "'Abril Fatface', Georgia, serif",
    headlineClass: 'tracking-tight font-normal',
  },
  {
    id: 'caveat',
    label: 'Handwritten',
    sample: 'Just for you',
    fontFamily: "'Caveat', cursive",
    headlineClass: 'tracking-normal font-bold',
  },
  {
    id: 'patrick',
    label: 'Cozy Marker',
    sample: 'Best Friend',
    fontFamily: "'Patrick Hand', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'amatic',
    label: 'Tall Sketch',
    sample: 'HOORAY!',
    fontFamily: "'Amatic SC', cursive",
    headlineClass: 'tracking-wide font-bold',
  },
  {
    id: 'lobster',
    label: 'Retro Brush',
    sample: 'Celebrate!',
    fontFamily: "'Lobster', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'sacramento',
    label: 'Fine Pen',
    sample: 'Always Yours',
    fontFamily: "'Sacramento', cursive",
    headlineClass: 'tracking-normal font-normal',
  },
  {
    id: 'jakarta',
    label: 'Crisp Modern',
    sample: 'Cheers!',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    headlineClass: 'tracking-tight font-bold',
  },
];

export interface PaletteOption {
  id: ColorPaletteId;
  label: string;
  surfaceBg: string;
  innerBg: string;
  inkText: string;
  mutedText: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  swatchHex: string;
  isDark?: boolean;
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: 'tangerine',
    label: 'Tangerine Marmalade',
    surfaceBg: '#FFF7ED',
    innerBg: '#FFFFFF',
    inkText: '#291509',
    mutedText: '#9A3412',
    accentBg: '#EA580C',
    accentText: '#FFFFFF',
    borderColor: '#FED7AA',
    swatchHex: '#F97316',
  },
  {
    id: 'coral',
    label: 'Sunset Peach',
    surfaceBg: '#FFF1EC',
    innerBg: '#FFFFFF',
    inkText: '#3A1109',
    mutedText: '#BE123C',
    accentBg: '#F43F5E',
    accentText: '#FFFFFF',
    borderColor: '#FECDD3',
    swatchHex: '#FB7185',
  },
  {
    id: 'rosewood',
    label: 'Valentine Rose',
    surfaceBg: '#FFE4E6',
    innerBg: '#FFFBFB',
    inkText: '#3B0D16',
    mutedText: '#9F1239',
    accentBg: '#E11D48',
    accentText: '#FFFFFF',
    borderColor: '#FDA4AF',
    swatchHex: '#E11D48',
  },
  {
    id: 'buttercream',
    label: 'Honey Buttercream',
    surfaceBg: '#FEF9C3',
    innerBg: '#FFFFFF',
    inkText: '#272006',
    mutedText: '#854D0E',
    accentBg: '#D97706',
    accentText: '#FFFFFF',
    borderColor: '#FDE047',
    swatchHex: '#F59E0B',
  },
  {
    id: 'lavender',
    label: 'Lilac Dream',
    surfaceBg: '#F3E8FF',
    innerBg: '#FFFFFF',
    inkText: '#2E1065',
    mutedText: '#6B21A8',
    accentBg: '#7C3AED',
    accentText: '#FFFFFF',
    borderColor: '#D8B4FE',
    swatchHex: '#8B5CF6',
  },
  {
    id: 'sky',
    label: 'Coastal Sky',
    surfaceBg: '#E0F2FE',
    innerBg: '#FFFFFF',
    inkText: '#0C4A6E',
    mutedText: '#0369A1',
    accentBg: '#0284C7',
    accentText: '#FFFFFF',
    borderColor: '#7DD3FC',
    swatchHex: '#0EA5E9',
  },
  {
    id: 'matcha',
    label: 'Matcha Pistachio',
    surfaceBg: '#ECFCCB',
    innerBg: '#FFFFFF',
    inkText: '#1A2E05',
    mutedText: '#3F6212',
    accentBg: '#65A30D',
    accentText: '#FFFFFF',
    borderColor: '#BEF264',
    swatchHex: '#84CC16',
  },
  {
    id: 'sage',
    label: 'Botanical Sage',
    surfaceBg: '#DCFCE7',
    innerBg: '#FFFFFF',
    inkText: '#0D2818',
    mutedText: '#166534',
    accentBg: '#15803D',
    accentText: '#FFFFFF',
    borderColor: '#86EFAC',
    swatchHex: '#16A34A',
  },
  {
    id: 'cream',
    label: 'Linen Paper',
    surfaceBg: '#FAF6F0',
    innerBg: '#FFFFFF',
    inkText: '#1C1917',
    mutedText: '#57534E',
    accentBg: '#C2410C',
    accentText: '#FFFFFF',
    borderColor: '#E7E5E4',
    swatchHex: '#D6D3D1',
  },
  {
    id: 'espresso',
    label: 'Midnight Toast',
    surfaceBg: '#1C1917',
    innerBg: '#292524',
    inkText: '#FAF7F2',
    mutedText: '#FDBA74',
    accentBg: '#F97316',
    accentText: '#1C1917',
    borderColor: '#44403C',
    swatchHex: '#1C1917',
    isDark: true,
  },
  {
    id: 'berry',
    label: 'Velvet Plum',
    surfaceBg: '#3B0764',
    innerBg: '#4C1D95',
    inkText: '#FAF5FF',
    mutedText: '#FBCFE8',
    accentBg: '#F472B6',
    accentText: '#2E1065',
    borderColor: '#7E22CE',
    swatchHex: '#6B21A8',
    isDark: true,
  },
  {
    id: 'cobalt',
    label: 'Starry Indigo',
    surfaceBg: '#0F172A',
    innerBg: '#1E293B',
    inkText: '#F8FAFC',
    mutedText: '#FDE68A',
    accentBg: '#FBBF24',
    accentText: '#0F172A',
    borderColor: '#334155',
    swatchHex: '#1E3A8A',
    isDark: true,
  },
];

export const PATTERN_OPTIONS: { id: CardPatternId; label: string }[] = [
  { id: 'plain', label: 'Clean Paper' },
  { id: 'dots', label: 'Polka Dots' },
  { id: 'hearts', label: 'Sweet Hearts' },
  { id: 'stripes', label: 'Soft Stripes' },
  { id: 'stars', label: 'Twinkle Stars' },
];

export const PHOTO_PRESET_OPTIONS: { id: PhotoPresetId; label: string }[] = [
  { id: 'none', label: 'No Photo' },
  { id: 'cake-art', label: 'Birthday Cake' },
  { id: 'roses-art', label: 'Rose Bouquet' },
  { id: 'cat-party', label: 'Potpot Party' },
  { id: 'balloons-art', label: 'Sunny Balloons' },
  { id: 'starry-toast', label: 'Starlight Toast' },
  { id: 'coffee-note', label: 'Cozy Keepsake' },
  { id: 'url', label: 'Custom Link' },
];

export const PHOTO_FRAME_OPTIONS: { id: PhotoFrameStyle; label: string }[] = [
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'arched', label: 'Arched' },
];

export const SONG_PRESET_OPTIONS: {
  id: SongPresetId;
  label: string;
  defaultTitle: string;
  defaultArtist: string;
}[] = [
  {
    id: 'none',
    label: 'No Built-in Tune',
    defaultTitle: '',
    defaultArtist: '',
  },
  {
    id: 'happy-birthday',
    label: 'Birthday Music Box',
    defaultTitle: 'Happy Birthday Chime',
    defaultArtist: 'potpot Music Box',
  },
  {
    id: 'valentine-waltz',
    label: 'Sweetheart Waltz',
    defaultTitle: 'Rose Petal Waltz',
    defaultArtist: 'potpot Music Box',
  },
  {
    id: 'party-chime',
    label: 'Sunny Party Pop',
    defaultTitle: 'Confetti Parade',
    defaultArtist: 'potpot Music Box',
  },
  {
    id: 'lullaby',
    label: 'Cozy Cat Purr Tune',
    defaultTitle: 'Marmalade Afternoon',
    defaultArtist: 'potpot Music Box',
  },
];

export const PAGE_LAYOUT_OPTIONS: {
  id: PageLayoutKind;
  label: string;
  description: string;
  defaultPalette: ColorPaletteId;
  defaultFont: FontChoice;
  defaultPattern: CardPatternId;
}[] = [
  {
    id: 'cover-letter',
    label: 'Cover & Letter',
    description: 'Headline, photo, song & full letter',
    defaultPalette: 'tangerine',
    defaultFont: 'fredoka',
    defaultPattern: 'dots',
  },
  {
    id: 'photo-story',
    label: 'Photo Story',
    description: 'Big framed photo & memory note',
    defaultPalette: 'buttercream',
    defaultFont: 'caveat',
    defaultPattern: 'stripes',
  },
  {
    id: 'video-stage',
    label: 'Video Tribute',
    description: 'Featured video reel & dedication',
    defaultPalette: 'cobalt',
    defaultFont: 'bricolage',
    defaultPattern: 'stars',
  },
  {
    id: 'voice-note',
    label: 'Voicemail Tape',
    description: 'Voice message waveform & transcript',
    defaultPalette: 'lavender',
    defaultFont: 'courgette',
    defaultPattern: 'hearts',
  },
  {
    id: 'memory-spread',
    label: 'Stationery Note',
    description: 'Clean editorial page with custom ink',
    defaultPalette: 'sage',
    defaultFont: 'fraunces',
    defaultPattern: 'plain',
  },
];

export const VIDEO_PRESET_OPTIONS: { id: VideoPresetId; label: string }[] = [
  { id: 'none', label: 'No Video' },
  { id: 'lantern-wish', label: 'Lantern Reel' },
  { id: 'sparkler-reel', label: 'Sparkler Reel' },
  { id: 'url', label: 'YouTube / MP4 Link' },
  { id: 'local', label: 'Upload Video Clip' },
];

export const VOICEMAIL_MOOD_OPTIONS: {
  id: VoicemailMoodId;
  label: string;
  defaultTitle: string;
}[] = [
  { id: 'none', label: 'No Built-in Greeting', defaultTitle: '' },
  {
    id: 'birthday-cheer',
    label: 'Birthday Chime Note',
    defaultTitle: 'Birthday Cheer Voicemail',
  },
  {
    id: 'sweet-purr',
    label: 'Potpot Purr Greeting',
    defaultTitle: 'Meow & Warm Hugs Note',
  },
  {
    id: 'party-applause',
    label: 'Celebration Fanfare',
    defaultTitle: 'Cheers From the Crew',
  },
  {
    id: 'cozy-greeting',
    label: 'Cozy Acoustic Note',
    defaultTitle: 'Late-Night Voice Memo',
  },
];

export const DEFAULT_VOICEMAIL_WAVE = [
  28, 52, 74, 46, 85, 62, 40, 78, 92, 58, 44, 68, 82, 54, 38, 70, 88, 60, 42,
  66, 48, 34, 56, 30,
];

export function createPageFromLayout(
  layout: PageLayoutKind,
  overrides?: Partial<CardPage>
): CardPage {
  const layoutMeta =
    PAGE_LAYOUT_OPTIONS.find((l) => l.id === layout) ?? PAGE_LAYOUT_OPTIONS[0];
  const id =
    overrides?.id ??
    `pg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    id,
    title: overrides?.title ?? layoutMeta.label,
    layout,
    palette: overrides?.palette ?? layoutMeta.defaultPalette,
    font: overrides?.font ?? layoutMeta.defaultFont,
    pattern: overrides?.pattern ?? layoutMeta.defaultPattern,
    textAlign: overrides?.textAlign ?? 'left',
    headline: overrides?.headline ?? '',
    body: overrides?.body ?? '',
    footerNote: overrides?.footerNote ?? '',
    photoPreset: overrides?.photoPreset ?? 'none',
    photoUrl: overrides?.photoUrl ?? '',
    photoCaption: overrides?.photoCaption ?? '',
    photoFrame: overrides?.photoFrame ?? 'polaroid',
    songPreset: overrides?.songPreset ?? 'none',
    songUrl: overrides?.songUrl ?? '',
    songTitle: overrides?.songTitle ?? '',
    songArtist: overrides?.songArtist ?? '',
    videoPreset: overrides?.videoPreset ?? 'none',
    videoUrl: overrides?.videoUrl ?? '',
    videoTitle: overrides?.videoTitle ?? '',
    voicemailMood: overrides?.voicemailMood ?? 'none',
    voicemailUrl: overrides?.voicemailUrl ?? '',
    voicemailTitle: overrides?.voicemailTitle ?? '',
    voicemailSender: overrides?.voicemailSender ?? '',
    voicemailDurationSec: overrides?.voicemailDurationSec ?? 0,
    voicemailWave: overrides?.voicemailWave ?? [...DEFAULT_VOICEMAIL_WAVE],
  };
}

export interface OccasionOption {
  id: EventTheme;
  label: string;
  defaultAnimation: AnimationMode;
  defaultHeadline: string;
  defaultRecipient: string;
  defaultMessage: string;
}

export const OCCASION_OPTIONS: OccasionOption[] = [
  {
    id: 'birthday',
    label: 'Birthday',
    defaultAnimation: 'confetti',
    defaultHeadline: '',
    defaultRecipient: '',
    defaultMessage: '',
  },
  {
    id: 'valentines',
    label: "Valentine's Day",
    defaultAnimation: 'hearts',
    defaultHeadline: '',
    defaultRecipient: '',
    defaultMessage: '',
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    defaultAnimation: 'confetti-hearts',
    defaultHeadline: '',
    defaultRecipient: '',
    defaultMessage: '',
  },
  {
    id: 'celebration',
    label: 'Celebration',
    defaultAnimation: 'confetti',
    defaultHeadline: '',
    defaultRecipient: '',
    defaultMessage: '',
  },
  {
    id: 'thankyou',
    label: 'Thank You',
    defaultAnimation: 'sparkles',
    defaultHeadline: '',
    defaultRecipient: '',
    defaultMessage: '',
  },
];

export interface TemplateOption {
  id: CardTemplateId;
  name: string;
  description: string;
  recommendedOccasion: EventTheme;
  defaultFont: FontChoice;
  defaultPalette: ColorPaletteId;
  defaultAnimation: AnimationMode;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'tangerine-bash',
    name: 'Tangerine Confetti',
    description: 'Playful double-framed birthday card with lively corners',
    recommendedOccasion: 'birthday',
    defaultFont: 'fredoka',
    defaultPalette: 'tangerine',
    defaultAnimation: 'confetti',
  },
  {
    id: 'velvet-heart',
    name: 'Velvet Keepsake',
    description: 'Romantic arched card tailored for warm notes',
    recommendedOccasion: 'valentines',
    defaultFont: 'greatvibes',
    defaultPalette: 'rosewood',
    defaultAnimation: 'hearts',
  },
  {
    id: 'sunlit-editorial',
    name: 'Sunlit Editorial',
    description: 'Crisp serif layout with refined magazine borders',
    recommendedOccasion: 'thankyou',
    defaultFont: 'fraunces',
    defaultPalette: 'cream',
    defaultAnimation: 'sparkles',
  },
  {
    id: 'polaroid-memory',
    name: 'Keepsake Postcard',
    description: 'Stamp-ready postcard layout for shared friend wishes',
    recommendedOccasion: 'birthday',
    defaultFont: 'caveat',
    defaultPalette: 'buttercream',
    defaultAnimation: 'confetti-hearts',
  },
  {
    id: 'midnight-toast',
    name: 'Midnight Soiree',
    description: 'Rich espresso card with glowing tangerine typography',
    recommendedOccasion: 'celebration',
    defaultFont: 'playfair',
    defaultPalette: 'espresso',
    defaultAnimation: 'confetti',
  },
  {
    id: 'botanical-note',
    name: 'Garden Folio',
    description: 'Airy sage stationery for warm anniversaries & milestones',
    recommendedOccasion: 'anniversary',
    defaultFont: 'cormorant',
    defaultPalette: 'sage',
    defaultAnimation: 'confetti-hearts',
  },
];

export const STICKER_OPTIONS: { kind: StickerKind; label: string }[] = [
  { kind: 'heart', label: 'Floating Heart' },
  { kind: 'sparkle', label: 'Starburst' },
  { kind: 'flower', label: 'Blossom' },
  { kind: 'cake', label: 'Birthday Cake' },
  { kind: 'balloon', label: 'Party Balloon' },
  { kind: 'gift', label: 'Gift Box' },
  { kind: 'party', label: 'Confetti Cone' },
];

export const COLLABORATOR_COLORS = [
  '#EA580C',
  '#E11D48',
  '#7C3AED',
  '#0284C7',
  '#0D9488',
  '#D97706',
  '#059669',
];

export const CUTE_ALIAS_PREFIXES = [
  'Sunny',
  'Warm',
  'Kind',
  'Peachy',
  'Honey',
  'Golden',
  'Cozy',
  'Sweet',
];

export const CUTE_ALIAS_ANIMALS = [
  'Friend',
  'Bestie',
  'Buddy',
  'Pal',
  'Guest',
];

export function buildDefaultCard(
  roomId: string,
  occasion: EventTheme = 'birthday',
  template: CardTemplateId = 'tangerine-bash'
): CardDocument {
  const occ =
    OCCASION_OPTIONS.find((o) => o.id === occasion) ?? OCCASION_OPTIONS[0];
  const tpl =
    TEMPLATE_OPTIONS.find((t) => t.id === template) ?? TEMPLATE_OPTIONS[0];

  const defaultPattern = occ.id === 'valentines' ? 'hearts' : 'dots';

  return {
    roomId,
    occasion: occ.id,
    template: tpl.id,
    font: tpl.defaultFont,
    palette: tpl.defaultPalette,
    pattern: defaultPattern,
    textAlign: 'left',
    animation: occ.defaultAnimation,
    recipient: '',
    headline: '',
    message: '',
    sender: '',
    dateLabel: '',
    photoPreset: 'none',
    photoUrl: '',
    photoCaption: '',
    photoFrame: 'polaroid',
    songPreset: 'none',
    songUrl: '',
    songTitle: '',
    songArtist: '',
    pages: [
      createPageFromLayout('cover-letter', {
        id: 'pg-cover',
        title: 'Page 1',
        palette: tpl.defaultPalette,
        font: tpl.defaultFont,
        pattern: defaultPattern,
        textAlign: 'left',
        headline: '',
        body: '',
        footerNote: '',
      }),
    ],
    stickers: [],
    wishes: [],
    updatedAt: Date.now(),
    version: 1,
  };
}

export function buildSeededGalleryCards(): CardDocument[] {
  return [
    buildDefaultCard('best-friend-card', 'birthday', 'tangerine-bash'),
    {
      ...buildDefaultCard('warm-note-card', 'thankyou', 'sunlit-editorial'),
      palette: 'cream',
      font: 'fraunces',
      pattern: 'plain',
    },
    {
      ...buildDefaultCard('heartfelt-card', 'valentines', 'velvet-heart'),
      palette: 'rosewood',
      font: 'caveat',
      pattern: 'hearts',
    },
    {
      ...buildDefaultCard('memory-scrapbook', 'celebration', 'polaroid-memory'),
      palette: 'buttercream',
      font: 'patrick',
      pattern: 'dots',
    },
  ];
}


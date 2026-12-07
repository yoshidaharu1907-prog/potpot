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
    headline:
      overrides?.headline ??
      (layout === 'video-stage'
        ? 'Press Play for Your Video Wish'
        : layout === 'voice-note'
        ? 'A Recorded Voice Note for You'
        : layout === 'photo-story'
        ? 'One of Our Favorite Snapshots'
        : 'Another Page of Warm Wishes'),
    body:
      overrides?.body ??
      (layout === 'video-stage'
        ? 'We put together a celebratory video moment right inside your card—hit play below whenever you are ready to smile.'
        : layout === 'voice-note'
        ? 'Tap play on the voicemail cassette below to hear a voice greeting, or record your own voice note directly in the studio.'
        : layout === 'photo-story'
        ? 'Swap in your favorite snapshot link, customize the Polaroid or arched frame, and turn this page into a keepsake memory.'
        : 'Customize this page with its own paper palette, font style, border pattern, photos, songs, videos, or voice notes.'),
    footerNote: overrides?.footerNote ?? 'Turn to the next page →',
    photoPreset:
      overrides?.photoPreset ?? (layout === 'photo-story' ? 'balloons-art' : 'none'),
    photoUrl: overrides?.photoUrl ?? '',
    photoCaption:
      overrides?.photoCaption ??
      (layout === 'photo-story' ? 'Sunny memories together' : ''),
    photoFrame: overrides?.photoFrame ?? 'polaroid',
    songPreset: overrides?.songPreset ?? 'none',
    songUrl: overrides?.songUrl ?? '',
    songTitle: overrides?.songTitle ?? '',
    songArtist: overrides?.songArtist ?? '',
    videoPreset:
      overrides?.videoPreset ?? (layout === 'video-stage' ? 'lantern-wish' : 'none'),
    videoUrl: overrides?.videoUrl ?? '',
    videoTitle:
      overrides?.videoTitle ??
      (layout === 'video-stage' ? 'Golden Lantern Celebration Reel' : ''),
    voicemailMood:
      overrides?.voicemailMood ?? (layout === 'voice-note' ? 'sweet-purr' : 'none'),
    voicemailUrl: overrides?.voicemailUrl ?? '',
    voicemailTitle:
      overrides?.voicemailTitle ??
      (layout === 'voice-note' ? 'Meow & Warm Hugs Note' : ''),
    voicemailSender:
      overrides?.voicemailSender ??
      (layout === 'voice-note' ? 'Marmalade & Friends' : ''),
    voicemailDurationSec:
      overrides?.voicemailDurationSec ?? (layout === 'voice-note' ? 12 : 0),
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
    defaultHeadline: 'Happy Birthday!',
    defaultRecipient: 'To our favorite human',
    defaultMessage:
      'Wishing you a year overflowing with sunny mornings, unexpected adventures, cake at midnight, and every little joy you truly deserve.\n\nThank you for bringing so much laughter, kindness, and warmth into every room you walk into. Whether we are celebrating over coffee or dancing under string lights, life is simply brighter with you around. Here is to your happiest chapter yet!',
  },
  {
    id: 'valentines',
    label: "Valentine's Day",
    defaultAnimation: 'hearts',
    defaultHeadline: 'You Make Life Sweeter',
    defaultRecipient: 'Dearest Valentine',
    defaultMessage:
      'From quiet coffee mornings to late-night laughs in the kitchen, thank you for filling even the most ordinary Tuesdays with warmth, patience, and magic.\n\nNo matter how busy the seasons get, having you in my corner makes every moment feel like home. Sending you all my love today and for every adventure waiting ahead of us.',
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    defaultAnimation: 'confetti-hearts',
    defaultHeadline: 'Here’s to Another Chapter',
    defaultRecipient: 'To an unforgettable duo',
    defaultMessage:
      'Celebrating every mile, milestone, inside joke, and quiet memory you have built side by side. Looking back at all the moments that brought you here is pure joy.\n\nMay the years ahead bring even more shared sunsets, cozy Sunday mornings, and reasons to cheer for one another.',
  },
  {
    id: 'celebration',
    label: 'Celebration',
    defaultAnimation: 'confetti',
    defaultHeadline: 'Huge Congratulations!',
    defaultRecipient: 'To the star of the hour',
    defaultMessage:
      'You poured your heart into this moment and pulled it off in unforgettable style! Every late evening and careful detail led right here.\n\nEveryone signing this card is cheering loudly for your big win and cannot wait to celebrate together soon. Take a deep breath and soak in every second of this milestone!',
  },
  {
    id: 'thankyou',
    label: 'Thank You',
    defaultAnimation: 'sparkles',
    defaultHeadline: 'With Endless Gratitude',
    defaultRecipient: 'Dear friend',
    defaultMessage:
      'A heartfelt note to say thank you for showing up when it mattered most, sharing your generosity without hesitation, and making such a lasting difference.\n\nLittle acts of care leave the biggest marks, and we wanted you to have something permanent to remind you how deeply appreciated you are.',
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
    description: 'Romantic arched card tailored for Valentine notes',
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
  { kind: 'cat', label: 'Potpot Cat' },
  { kind: 'cake', label: 'Birthday Cake' },
  { kind: 'heart', label: 'Floating Heart' },
  { kind: 'balloon', label: 'Party Balloon' },
  { kind: 'sparkle', label: 'Starburst' },
  { kind: 'flower', label: 'Blossom' },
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
  'Mochi',
  'Clementine',
  'Marmalade',
  'Yuzu',
  'Apricot',
  'Ginger',
  'Mango',
  'Biscuit',
  'Peaches',
  'Nutmeg',
];

export const CUTE_ALIAS_ANIMALS = [
  'Cat',
  'Kitten',
  'Tabby',
  'Calico',
  'Paws',
  'Whisker',
  'Purr',
  'Bean',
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

  const defaultPhoto = occ.id === 'valentines' ? 'roses-art' : 'cake-art';
  const defaultPhotoCaption =
    occ.id === 'valentines'
      ? 'Blooms & sweet memories'
      : 'Make a big wish & blow out the candles!';
  const defaultSong =
    occ.id === 'valentines' ? 'valentine-waltz' : 'happy-birthday';
  const defaultSongTitle =
    occ.id === 'valentines' ? 'Rose Petal Waltz' : 'Happy Birthday Chime';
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
    recipient: occ.defaultRecipient,
    headline: occ.defaultHeadline,
    message: occ.defaultMessage,
    sender: 'With love, Your Friends at potpot',
    dateLabel: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    photoPreset: defaultPhoto,
    photoUrl: '',
    photoCaption: defaultPhotoCaption,
    photoFrame: 'polaroid',
    songPreset: defaultSong,
    songUrl: '',
    songTitle: defaultSongTitle,
    songArtist: 'potpot Music Box',
    pages: [
      createPageFromLayout('cover-letter', {
        id: 'pg-cover',
        title: 'Cover Letter',
        palette: tpl.defaultPalette,
        font: tpl.defaultFont,
        pattern: defaultPattern,
        textAlign: 'left',
        headline: occ.defaultHeadline,
        body: occ.defaultMessage,
        footerNote: 'With love, Your Friends at potpot',
        photoPreset: defaultPhoto,
        photoCaption: defaultPhotoCaption,
        photoFrame: 'polaroid',
        songPreset: defaultSong,
        songTitle: defaultSongTitle,
        songArtist: 'potpot Music Box',
      }),
      createPageFromLayout('video-stage', {
        id: 'pg-video',
        title: 'Video Tribute',
        palette: occ.id === 'valentines' ? 'berry' : 'cobalt',
        font: 'bricolage',
        pattern: 'stars',
        headline: 'A Celebration Reel Just for You',
        body: 'Press play on the tribute reel below, or attach your own YouTube, Vimeo, MP4, or local video clip in the Pages & Media studio.',
        videoPreset: occ.id === 'valentines' ? 'sparkler-reel' : 'lantern-wish',
        videoTitle:
          occ.id === 'valentines'
            ? 'Starlight Sparkler Dedication'
            : 'Floating Lanterns Birthday Wish',
      }),
      createPageFromLayout('voice-note', {
        id: 'pg-voice',
        title: 'Voicemail Note',
        palette: 'lavender',
        font: 'caveat',
        pattern: 'hearts',
        headline: 'Tap Play to Hear Our Voicemail',
        body: 'Record a real voice greeting directly from your microphone, attach an audio link, or play this sweet kitty purr chime!',
        voicemailMood:
          occ.id === 'valentines' ? 'sweet-purr' : 'birthday-cheer',
        voicemailTitle:
          occ.id === 'valentines'
            ? 'Meow & Sweetheart Hugs'
            : 'Birthday Cheer Voice Memo',
        voicemailSender: 'Marmalade & Friends',
        voicemailDurationSec: 14,
      }),
    ],
    stickers: [
      { id: 'st-cat-1', kind: 'cat', x: 88, y: 12, scale: 1, rotation: 8 },
      {
        id: 'st-theme-2',
        kind: occ.id === 'valentines' ? 'heart' : 'cake',
        x: 11,
        y: 88,
        scale: 1,
        rotation: -8,
      },
    ],
    wishes: [
      {
        id: 'wish-welcome',
        author: 'Marmalade Cat',
        text: 'Happy celebration! Flip through the pages using the curled corner, attach videos or voicemails, and write as long a letter as you want together.',
        color: '#EA580C',
        createdAt: Date.now(),
      },
    ],
    updatedAt: Date.now(),
    version: 1,
  };
}

export function buildSeededGalleryCards(): CardDocument[] {
  return [
    {
      roomId: 'maya-birthday',
      occasion: 'birthday',
      template: 'tangerine-bash',
      font: 'fredoka',
      palette: 'tangerine',
      pattern: 'dots',
      textAlign: 'left',
      animation: 'confetti',
      recipient: 'To Maya Patel',
      headline: 'Happy 26th Birthday, Maya!',
      message:
        'May this new trip around the sun bring rooftop dinners, sunny weekend hikes, endless iced matcha lattes, and laughter that makes your cheeks hurt. Looking back on all the spontaneous road trips and late-night noodle runs this past year, we are so lucky to have you in our lives.\n\nKeep chasing every wild creative idea you dream up, never lose your contagious curiosity, and save us all a slice of cake with extra tangerine frosting!',
      sender: 'From Leo, Hana & the Sunday Crew',
      dateLabel: 'December 2026',
      photoPreset: 'cat-party',
      photoUrl: '',
      photoCaption: 'Sunday rooftop birthday bash',
      photoFrame: 'polaroid',
      songPreset: 'happy-birthday',
      songUrl: '',
      songTitle: 'Happy Birthday Chime',
      songArtist: 'potpot Music Box',
      pages: [
        createPageFromLayout('cover-letter', {
          id: 'maya-p1',
          title: 'Cover Letter',
          palette: 'tangerine',
          font: 'fredoka',
          pattern: 'dots',
          headline: 'Happy 26th Birthday, Maya!',
          body: 'May this new trip around the sun bring rooftop dinners, sunny weekend hikes, endless iced matcha lattes, and laughter that makes your cheeks hurt. Looking back on all the spontaneous road trips and late-night noodle runs this past year, we are so lucky to have you in our lives.\n\nKeep chasing every wild creative idea you dream up, never lose your contagious curiosity, and save us all a slice of cake with extra tangerine frosting!',
          footerNote: 'From Leo, Hana & the Sunday Crew',
          photoPreset: 'cat-party',
          photoCaption: 'Sunday rooftop birthday bash',
          photoFrame: 'polaroid',
          songPreset: 'happy-birthday',
          songTitle: 'Happy Birthday Chime',
          songArtist: 'potpot Music Box',
        }),
        createPageFromLayout('photo-story', {
          id: 'maya-p2',
          title: 'Rooftop Snapshot',
          palette: 'coral',
          font: 'caveat',
          pattern: 'hearts',
          headline: 'Golden Hour Memories',
          body: 'Still laughing about how we carried three bakery boxes up five flights of stairs just to catch the sunset together. Cannot wait for the next chapter of adventures!',
          photoPreset: 'balloons-art',
          photoCaption: 'Balloons, cake & rooftop skyline',
          photoFrame: 'arched',
          footerNote: 'Signed with confetti · Page 2',
        }),
        createPageFromLayout('video-stage', {
          id: 'maya-p3',
          title: 'Video & Voice',
          palette: 'cobalt',
          font: 'bricolage',
          pattern: 'stars',
          headline: 'Birthday Video & Voicemail',
          body: 'Press play on the birthday lantern reel and our group voicemail cheer!',
          videoPreset: 'lantern-wish',
          videoTitle: 'Birthday Lanterns Reel for Maya',
          voicemailMood: 'birthday-cheer',
          voicemailTitle: 'Sunday Crew Birthday Shoutout',
          voicemailSender: 'Leo & Hana',
          voicemailDurationSec: 18,
          footerNote: 'Replay anytime ♥',
        }),
      ],
      stickers: [
        { id: 's1', kind: 'cake', x: 88, y: 14, scale: 1.05, rotation: 8 },
        { id: 's2', kind: 'balloon', x: 10, y: 17, scale: 1, rotation: -10 },
        { id: 's3', kind: 'cat', x: 88, y: 88, scale: 0.95, rotation: -6 },
      ],
      wishes: [
        {
          id: 'w1',
          author: 'Hana',
          text: 'Happy birthday Maya! Still thinking about our summer pottery class and how hard we laughed. Dinner is on us tonight—bring your appetite!',
          color: '#EA580C',
          createdAt: Date.now() - 3600000,
        },
        {
          id: 'w2',
          author: 'Leo',
          text: 'Best neighbor and coffee buddy ever. Wishing you peace, big adventures, and at least three naps this weekend.',
          color: '#0D9488',
          createdAt: Date.now() - 1800000,
        },
      ],
      updatedAt: Date.now(),
      version: 1,
    },
    {
      roomId: 'valentine-hearts',
      occasion: 'valentines',
      template: 'velvet-heart',
      font: 'greatvibes',
      palette: 'rosewood',
      pattern: 'hearts',
      textAlign: 'center',
      animation: 'hearts',
      recipient: 'For My Favorite Person',
      headline: 'Happy Valentine’s Day',
      message:
        'Thank you for every shared playlist, handwritten grocery list note, and quiet walk home under orange streetlights. Even on the busiest days, catching up with you feels like taking a deep breath.\n\nHere is to another year of cooking new recipes together, laughing at terrible movies, and making every small moment feel unforgettable.',
      sender: 'Forever yours, Sam',
      dateLabel: 'February 14',
      photoPreset: 'roses-art',
      photoUrl: '',
      photoCaption: 'Picked with love just for you',
      photoFrame: 'arched',
      songPreset: 'valentine-waltz',
      songUrl: '',
      songTitle: 'Rose Petal Waltz',
      songArtist: 'potpot Music Box',
      pages: [
        createPageFromLayout('cover-letter', {
          id: 'val-p1',
          title: 'Love Letter',
          palette: 'rosewood',
          font: 'greatvibes',
          pattern: 'hearts',
          textAlign: 'center',
          headline: 'Happy Valentine’s Day',
          body: 'Thank you for every shared playlist, handwritten grocery list note, and quiet walk home under orange streetlights. Even on the busiest days, catching up with you feels like taking a deep breath.\n\nHere is to another year of cooking new recipes together, laughing at terrible movies, and making every small moment feel unforgettable.',
          footerNote: 'Forever yours, Sam',
          photoPreset: 'roses-art',
          photoCaption: 'Picked with love just for you',
          photoFrame: 'arched',
          songPreset: 'valentine-waltz',
          songTitle: 'Rose Petal Waltz',
          songArtist: 'potpot Music Box',
        }),
        createPageFromLayout('voice-note', {
          id: 'val-p2',
          title: 'Sweet Voicemail',
          palette: 'berry',
          font: 'dancing',
          pattern: 'stars',
          textAlign: 'center',
          headline: 'A Little Voice Note',
          body: 'Listening back to our favorite songs and leaving a cozy message for tonight.',
          voicemailMood: 'sweet-purr',
          voicemailTitle: 'Sweetheart Purr & Note',
          voicemailSender: 'Sam',
          voicemailDurationSec: 15,
          videoPreset: 'sparkler-reel',
          videoTitle: 'Heart Sparkler Keepsake',
        }),
      ],
      stickers: [
        { id: 'v1', kind: 'heart', x: 86, y: 14, scale: 1.1, rotation: 10 },
        { id: 'v2', kind: 'flower', x: 12, y: 86, scale: 1, rotation: -8 },
      ],
      wishes: [
        {
          id: 'vw1',
          author: 'Sam',
          text: 'Reserved our cozy corner table at the ramen shop tonight at 7:30—cannot wait to see you!',
          color: '#E11D48',
          createdAt: Date.now() - 2400000,
        },
      ],
      updatedAt: Date.now(),
      version: 1,
    },
    {
      roomId: 'potpot-toast',
      occasion: 'celebration',
      template: 'midnight-toast',
      font: 'playfair',
      palette: 'cobalt',
      pattern: 'stars',
      textAlign: 'left',
      animation: 'confetti-hearts',
      recipient: 'To the Graduating Studio',
      headline: 'Cheers to What Comes Next',
      message:
        'Months of late-night sketches, stubborn prototypes, and fearless curiosity led straight to tonight. Watching each of you grow from nervous first drafts to bold finished work has been inspiring.\n\nRaise a glass to every friendship forged along the way and every bold new studio door opening ahead of you.',
      sender: 'With pride, Studio Cohort 2026',
      dateLabel: 'Class of 2026',
      photoPreset: 'starry-toast',
      photoUrl: '',
      photoCaption: 'Midnight toast under the stars',
      photoFrame: 'rounded',
      songPreset: 'party-chime',
      songUrl: '',
      songTitle: 'Confetti Parade',
      songArtist: 'potpot Music Box',
      pages: [
        createPageFromLayout('cover-letter', {
          id: 'pot-p1',
          title: 'Graduation Cover',
          palette: 'cobalt',
          font: 'playfair',
          pattern: 'stars',
          headline: 'Cheers to What Comes Next',
          body: 'Months of late-night sketches, stubborn prototypes, and fearless curiosity led straight to tonight. Watching each of you grow from nervous first drafts to bold finished work has been inspiring.\n\nRaise a glass to every friendship forged along the way and every bold new studio door opening ahead of you.',
          footerNote: 'With pride, Studio Cohort 2026',
          photoPreset: 'starry-toast',
          photoCaption: 'Midnight toast under the stars',
          photoFrame: 'rounded',
          songPreset: 'party-chime',
          songTitle: 'Confetti Parade',
          songArtist: 'potpot Music Box',
        }),
        createPageFromLayout('video-stage', {
          id: 'pot-p2',
          title: 'Highlight Reel',
          palette: 'espresso',
          font: 'fraunces',
          pattern: 'dots',
          headline: 'Studio Highlight Reel',
          body: 'Celebrate the milestone with our animated toast and cohort fanfare.',
          videoPreset: 'sparkler-reel',
          videoTitle: 'Class of 2026 Sparkler Toast',
          voicemailMood: 'party-applause',
          voicemailTitle: 'Cohort Applause Greeting',
          voicemailSender: 'Amina & Studio',
          voicemailDurationSec: 12,
        }),
      ],
      stickers: [
        { id: 'p1', kind: 'sparkle', x: 87, y: 14, scale: 1, rotation: 6 },
        { id: 'p2', kind: 'party', x: 13, y: 86, scale: 1, rotation: -12 },
      ],
      wishes: [
        {
          id: 'pw1',
          author: 'Amina',
          text: 'We actually did it! So grateful for everyone who shared snacks, feedback, and encouragement along the way.',
          color: '#F97316',
          createdAt: Date.now() - 1200000,
        },
      ],
      updatedAt: Date.now(),
      version: 1,
    },
  ];
}

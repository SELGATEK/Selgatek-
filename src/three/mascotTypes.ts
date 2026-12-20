export type MascotAction =
  | 'wave'
  | 'type'
  | 'point'
  | 'idle'
  | 'dance'
  | 'jump'
  | 'bow';

export type MascotExpression =
  | 'happy'
  | 'laugh'
  | 'wink'
  | 'surprised'
  | 'focused'
  | 'cool'
  | 'talk'
  | 'sleepy';

export type EditionId = 'porcelain' | 'skylab' | 'obsidian' | 'vermilion';

export interface EditionPalette {
  id: EditionId;
  name: string;
  subtitle: string;
  bgHex: string;
  fogHex: number;
  floorTint: number;
  stageRing: number;
  suitWhite: number;
  suitBlue: number;
  suitNavy: number;
  gloveGray: number;
  ledGlow: number;
  isLightStage: boolean;
  swatchPrimary: string;
  swatchAccent: string;
}

export const EDITIONS: Record<EditionId, EditionPalette> = {
  porcelain: {
    id: 'porcelain',
    name: 'Porcelain Studio',
    subtitle: 'Signature Suit',
    bgHex: '#F4F7FA',
    fogHex: 0xf4f7fa,
    floorTint: 0xe6ecf2,
    stageRing: 0x38d9f5,
    suitWhite: 0xf3f6f9,
    suitBlue: 0x87cde2,
    suitNavy: 0x1e324a,
    gloveGray: 0x9aa8b6,
    ledGlow: 0x38e4ff,
    isLightStage: true,
    swatchPrimary: '#f3f6f9',
    swatchAccent: '#87cde2',
  },
  skylab: {
    id: 'skylab',
    name: 'Ice Horizon',
    subtitle: 'Tech Studio',
    bgHex: '#DCEBF4',
    fogHex: 0xdcebf4,
    floorTint: 0xcbe0ed,
    stageRing: 0x0ea5e9,
    suitWhite: 0xf7fafc,
    suitBlue: 0x6ec0dc,
    suitNavy: 0x182b42,
    gloveGray: 0x94a3b8,
    ledGlow: 0x22d3ee,
    isLightStage: true,
    swatchPrimary: '#cfe4f1',
    swatchAccent: '#182b42',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Night',
    subtitle: 'Luxury Dark',
    bgHex: '#0D121A',
    fogHex: 0x0d121a,
    floorTint: 0x151d2a,
    stageRing: 0x38e4ff,
    suitWhite: 0xeff4f8,
    suitBlue: 0x7ac3dc,
    suitNavy: 0x1b2d44,
    gloveGray: 0x8f9ead,
    ledGlow: 0x45ebff,
    isLightStage: false,
    swatchPrimary: '#0d121a',
    swatchAccent: '#38e4ff',
  },
  vermilion: {
    id: 'vermilion',
    name: 'Heritage Vermilion',
    subtitle: 'Agency Hero',
    bgHex: '#D83B0B',
    fogHex: 0xd83b0b,
    floorTint: 0xbe3106,
    stageRing: 0xffffff,
    suitWhite: 0xf7f9fb,
    suitBlue: 0x86cde2,
    suitNavy: 0x1e324a,
    gloveGray: 0x9aa8b6,
    ledGlow: 0x5ef0ff,
    isLightStage: false,
    swatchPrimary: '#d83b0b',
    swatchAccent: '#86cde2',
  },
};

export interface AccessoryState {
  visor: boolean;
  headset: boolean;
  holo: boolean;
}

export const ACTION_LIST: {
  id: MascotAction;
  label: string;
  hint: string;
}[] = [
  { id: 'wave', label: 'Wave', hint: 'Wave hello with tablet' },
  { id: 'type', label: 'Type Code', hint: 'Type on holo keyboard' },
  { id: 'point', label: 'Present', hint: 'Point & show tablet' },
  { id: 'idle', label: 'Stand', hint: 'Breathe & track cursor' },
  { id: 'dance', label: 'Dance', hint: 'Groove with cyan sparks' },
  { id: 'jump', label: 'Jump', hint: 'Joyful leap' },
  { id: 'bow', label: 'Bow', hint: 'Polite welcome bow' },
];

export const EXPRESSION_LIST: {
  id: MascotExpression;
  label: string;
}[] = [
  { id: 'happy', label: 'Happy' },
  { id: 'laugh', label: 'Laugh' },
  { id: 'wink', label: 'Wink' },
  { id: 'surprised', label: 'Wow' },
  { id: 'focused', label: 'Focus' },
  { id: 'talk', label: 'Talk' },
  { id: 'cool', label: 'Cool' },
  { id: 'sleepy', label: 'Sleepy' },
];

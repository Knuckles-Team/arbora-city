/**
 * @file character.ts
 * @description Character creation and customization system for Arbora City.
 *
 * Implements:
 * - Body type customization (height, weight, muscle, proportion)
 * - Facial features (jaw, nose, eyes, mouth, ears, skin tone)
 * - Hair (style, color, length)
 * - Clothing (casual, formal, work, combat)
 * - Name generation with cultural context
 * - Personality traits that influence behavior
 * - Character rendering at all 7 scales
 *
 * Spec: CITY-CHARACTER (character creation and customization)
 */

export interface BodyType {
  height: number
  weight: number
  muscle: number
  fat: number
  shoulderWidth: number
  limbLength: number
  bodyProportion: number
}

export const BODY_TYPE_PRESETS: BodyType[] = [
  { height: 1.65, weight: 60, muscle: 0.2, fat: 0.1, shoulderWidth: 0.8, limbLength: 1.0, bodyProportion: 0.5 },
  { height: 1.75, weight: 75, muscle: 0.5, fat: 0.2, shoulderWidth: 1.0, limbLength: 1.0, bodyProportion: 0.5 },
  { height: 1.85, weight: 90, muscle: 0.8, fat: 0.15, shoulderWidth: 1.2, limbLength: 1.1, bodyProportion: 0.45 },
  { height: 1.55, weight: 50, muscle: 0.1, fat: 0.15, shoulderWidth: 0.7, limbLength: 0.9, bodyProportion: 0.55 },
  { height: 2.00, weight: 110, muscle: 0.9, fat: 0.1, shoulderWidth: 1.4, limbLength: 1.2, bodyProportion: 0.4 },
]

export function blendBodyType(preset: BodyType, adjustments: Partial<BodyType>): BodyType {
  return {
    height: preset.height + (adjustments.height ?? 0),
    weight: preset.weight + (adjustments.weight ?? 0),
    muscle: Math.max(0, Math.min(1, preset.muscle + (adjustments.muscle ?? 0))),
    fat: Math.max(0, Math.min(1, preset.fat + (adjustments.fat ?? 0))),
    shoulderWidth: Math.max(0.5, Math.min(1.5, preset.shoulderWidth + (adjustments.shoulderWidth ?? 0))),
    limbLength: Math.max(0.8, Math.min(1.2, preset.limbLength + (adjustments.limbLength ?? 0))),
    bodyProportion: Math.max(0.0, Math.min(1.0, preset.bodyProportion + (adjustments.bodyProportion ?? 0))),
  }
}

export interface FacialFeatures {
  jawWidth: number; jawShape: number; noseWidth: number; noseBridge: number
  noseLength: number; noseTip: number; eyeSpacing: number; eyeSize: number
  eyeShape: number; eyeCorners: number; mouthWidth: number; lipThickness: number
  cheekbones: number; foreheadHeight: number; chinShape: number; earSize: number
  skinTone: number; skinTexture: number
}

export const DEFAULT_FACIAL_FEATURES: FacialFeatures = {
  jawWidth: 0.5, jawShape: 0.5, noseWidth: 0.5, noseBridge: 0.5, noseLength: 0.5,
  noseTip: 0.5, eyeSpacing: 0.5, eyeSize: 0.5, eyeShape: 0.5, eyeCorners: 0.5,
  mouthWidth: 0.5, lipThickness: 0.5, cheekbones: 0.5, foreheadHeight: 0.5,
  chinShape: 0.5, earSize: 0.5, skinTone: 0.4, skinTexture: 0.3,
}

export function generateRandomFace(): FacialFeatures {
  return {
    jawWidth: Math.random(), jawShape: Math.random(), noseWidth: Math.random(),
    noseBridge: Math.random(), noseLength: Math.random(), noseTip: Math.random(),
    eyeSpacing: 0.4 + Math.random() * 0.2, eyeSize: 0.3 + Math.random() * 0.4,
    eyeShape: Math.random(), eyeCorners: Math.random(),
    mouthWidth: 0.3 + Math.random() * 0.4, lipThickness: Math.random(),
    cheekbones: Math.random(), foreheadHeight: 0.3 + Math.random() * 0.4,
    chinShape: Math.random(), earSize: 0.3 + Math.random() * 0.4,
    skinTone: Math.random(), skinTexture: Math.random() * 0.5,
  }
}

export type HairStyle = 'bald' | 'short' | 'medium' | 'long' | 'mohawk' | 'curly' | 'afro' | 'braids' | 'ponytail' | 'pixie'

export interface Hair {
  style: HairStyle
  color: number
  saturation: number
  lightness: number
  length: number
  volume: number
  part: number
}

export const DEFAULT_HAIR: Hair = {
  style: 'short', color: 30, saturation: 0.6, lightness: 0.35, length: 0.5, volume: 0.5, part: 0.3,
}

export type ClothingContext = 'casual' | 'formal' | 'work' | 'combat' | 'athletic'

export interface ClothingOutfit {
  id: string; context: ClothingContext; name: string
  topColor: number; bottomColor: number
  hasHat: boolean; hasBackpack: boolean; hasHelmet: boolean; hasVest: boolean
  shoeType: 'sneakers' | 'boots' | 'dress' | 'sandals'
}

export const DEFAULT_OUTFITS: ClothingOutfit[] = [
  { id: 'casual_1', context: 'casual', name: 'Casual Tee', topColor: 200, bottomColor: 220, hasHat: false, hasBackpack: true, hasHelmet: false, hasVest: false, shoeType: 'sneakers' },
  { id: 'formal_1', context: 'formal', name: 'Suit', topColor: 0, bottomColor: 0, hasHat: false, hasBackpack: false, hasHelmet: false, hasVest: false, shoeType: 'dress' },
  { id: 'work_1', context: 'work', name: 'Work Uniform', topColor: 40, bottomColor: 20, hasHat: true, hasBackpack: true, hasHelmet: true, hasVest: true, shoeType: 'boots' },
  { id: 'combat_1', context: 'combat', name: 'Combat Gear', topColor: 30, bottomColor: 20, hasHat: true, hasBackpack: true, hasHelmet: true, hasVest: true, shoeType: 'boots' },
  { id: 'athletic_1', context: 'athletic', name: 'Athletic Wear', topColor: 120, bottomColor: 200, hasHat: false, hasBackpack: false, hasHelmet: false, hasVest: false, shoeType: 'sneakers' },
]

export function generateOutfit(context: ClothingContext): ClothingOutfit {
  return DEFAULT_OUTFITS.find(o => o.context === context) ?? DEFAULT_OUTFITS[0]
}

export type CulturalOrigin = 'earth_western' | 'earth_eastern' | 'earth_african' | 'earth_latin' | 'new_colony' | 'mixed'

export interface NameOptions {
  culturalOrigin: CulturalOrigin
  lengthMin: number
  lengthMax: number
  uniqueWithin: string[]
}

interface NameSyllables {
  prefixes: string[]
  suffixes: string[]
  vowels: string[]
  consonantClusters: string[]
}

const CULTURAL_SYLLABLES: Record<CulturalOrigin, NameSyllables> = {
  earth_western: {
    prefixes: ['Al', 'Ber', 'Con', 'Dan', 'Eri', 'Gar', 'Hil', 'Ivan', 'Jor', 'Kai', 'Leo', 'Max', 'Ned', 'Oli', 'Pau', 'Rex', 'Sam', 'Tom', 'Vic', 'Wes'],
    suffixes: ['ard', 'bert', 'den', 'don', 'er', 'ford', 'gard', 'hart', 'helm', 'land', 'mond', 'rich', 'rick', 'ward', 'win', 'ston', 'ton'],
    vowels: ['a', 'e', 'i', 'o', 'u'],
    consonantClusters: ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'gl', 'gr', 'pr', 'sl', 'sp', 'st', 'tr', 'wh'],
  },
  earth_eastern: {
    prefixes: ['Aki', 'Bo', 'Chen', 'Dan', 'Ei', 'Fum', 'Gu', 'Hai', 'Ito', 'Ken', 'Li', 'Mao', 'Nao', 'Oka', 'Ran', 'Sak', 'Tak', 'Wei', 'Xia', 'Yuki'],
    suffixes: ['a', 'chi', 'da', 'ei', 'fumi', 'goro', 'hei', 'hiro', 'ia', 'ji', 'ka', 'ki', 'ko', 'ma', 'na', 'ni', 'o', 'ri', 'saku', 'ta', 'to', 'umi', 'wa', 'yuki'],
    vowels: ['a', 'i', 'u', 'e', 'o'],
    consonantClusters: ['ch', 'f', 'h', 'k', 'm', 'n', 's', 'sh', 't', 'ts', 'y', 'z'],
  },
  earth_african: {
    prefixes: ['Abe', 'Amara', 'Babu', 'Chidi', 'Damar', 'Efe', 'Fatou', 'Gbolade', 'Haki', 'Ife', 'Kofi', 'Lami', 'Mosi', 'Nala', 'Obi', 'Pamoja', 'Rashida', 'Sekou', 'Tariq', 'Zara'],
    suffixes: ['a', 'abi', 'ade', 'ah', 'aka', 'ami', 'ara', 'ba', 'bi', 'di', 'dou', 'e', 'fa', 'gu', 'i', 'ia', 'ka', 'la', 'ma', 'na', 'o', 'ri', 'sha', 'ta', 'u', 'ya', 'zi'],
    vowels: ['a', 'e', 'i', 'o', 'u'],
    consonantClusters: ['b', 'd', 'f', 'g', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w', 'y', 'z'],
  },
  earth_latin: {
    prefixes: ['Aca', 'Bruno', 'Carmen', 'Diego', 'Elena', 'Fernando', 'Gabri', 'Hector', 'Isabe', 'Jorge', 'Lucia', 'Manuel', 'Natalia', 'Oscar', 'Patricia', 'Rafael', 'Sofia', 'Tomas', 'Valentina', 'Xavier'],
    suffixes: ['a', 'ana', 'ara', 'berto', 'cia', 'dora', 'e', 'ela', 'eo', 'es', 'etta', 'guez', 'ia', 'ico', 'ina', 'ino', 'ita', 'la', 'man', 'na', 'o', 'ona', 'ra', 'rio', 'ta', 'u', 'us'],
    vowels: ['a', 'e', 'i', 'o', 'u'],
    consonantClusters: ['b', 'c', 'd', 'f', 'g', 'j', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'x', 'z'],
  },
  new_colony: {
    prefixes: ['Aer', 'Bri', 'Cos', 'Dra', 'Ech', 'Fen', 'Gle', 'Hel', 'Ith', 'Jov', 'Kez', 'Lum', 'Mar', 'Neo', 'Ora', 'Pex', 'Qua', 'Rem', 'Sol', 'Tey'],
    suffixes: ['a', 'an', 'ar', 'ax', 'el', 'en', 'er', 'es', 'ian', 'ix', 'on', 'or', 'ox', 'ra', 'ri', 'ro', 's', 'ta', 'ux', 'ys'],
    vowels: ['a', 'e', 'i', 'o', 'u'],
    consonantClusters: ['X', 'Z', 'V', 'Q', 'Th', 'Sh', 'Ch', 'Ph', 'Ks', 'Ps'],
  },
  mixed: {
    prefixes: [], suffixes: [], vowels: ['a', 'e', 'i', 'o', 'u'], consonantClusters: [],
  },
}

CULTURAL_SYLLABLES.mixed.prefixes = Object.values(CULTURAL_SYLLABLES).filter(c => c !== CULTURAL_SYLLABLES.mixed).flatMap(c => c.prefixes)
CULTURAL_SYLLABLES.mixed.suffixes = Object.values(CULTURAL_SYLLABLES).filter(c => c !== CULTURAL_SYLLABLES.mixed).flatMap(c => c.suffixes)
CULTURAL_SYLLABLES.mixed.consonantClusters = Object.values(CULTURAL_SYLLABLES).filter(c => c !== CULTURAL_SYLLABLES.mixed).flatMap(c => c.consonantClusters)

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateSyllable(syllables: NameSyllables, isFirst: boolean, isLast: boolean): string {
  if (isFirst) return pickRandom(syllables.prefixes)
  if (isLast) return pickRandom(syllables.suffixes)
  const pattern = Math.random()
  if (pattern < 0.3) return pickRandom(syllables.vowels)
  if (pattern < 0.6) return pickRandom(syllables.consonantClusters) + pickRandom(syllables.vowels)
  return pickRandom(syllables.vowels) + pickRandom(syllables.consonantClusters)
}

export function generateName(options: NameOptions): string {
  const { culturalOrigin, lengthMin, lengthMax, uniqueWithin } = options
  const syllables = CULTURAL_SYLLABLES[culturalOrigin]
  let name = ''
  let attempts = 0

  do {
    name = generateSyllable(syllables, true, true)
    attempts++
  } while (name.length < lengthMin && attempts < 100)

  if (uniqueWithin.includes(name) && attempts < 100) {
    return generateName({ culturalOrigin, lengthMin, lengthMax, uniqueWithin: [name, ...uniqueWithin] })
  }
  return name
}

export type PersonalityTrait = 'brave' | 'cautious' | 'creative' | 'diligent' | 'social' | 'isolated' | 'analytical' | 'impulsive'

export interface Personality {
  traits: PersonalityTrait[]
  traitValues: Record<PersonalityTrait, number>
  modifers: Record<string, number>
}

export const DEFAULT_PERSONALITY: Personality = {
  traits: [],
  traitValues: { brave: 0.5, cautious: 0.5, creative: 0.5, diligent: 0.5, social: 0.5, isolated: 0.5, analytical: 0.5, impulsive: 0.5 },
  modifers: {},
}

export const VALID_TRAITS: PersonalityTrait[] = [
  'brave', 'cautious', 'creative', 'diligent', 'social', 'isolated', 'analytical', 'impulsive',
]

export function createPersonality(selectedTraits: PersonalityTrait[]): Personality {
  const personality: Personality = {
    ...DEFAULT_PERSONALITY,
    traits: selectedTraits.slice(0, 3),
    traitValues: {
      brave: selectedTraits.includes('brave') ? 0.7 + Math.random() * 0.3 : 0.3,
      cautious: selectedTraits.includes('cautious') ? 0.7 + Math.random() * 0.3 : 0.3,
      creative: selectedTraits.includes('creative') ? 0.7 + Math.random() * 0.3 : 0.3,
      diligent: selectedTraits.includes('diligent') ? 0.7 + Math.random() * 0.3 : 0.3,
      social: selectedTraits.includes('social') ? 0.7 + Math.random() * 0.3 : 0.3,
      isolated: selectedTraits.includes('isolated') ? 0.7 + Math.random() * 0.3 : 0.3,
      analytical: selectedTraits.includes('analytical') ? 0.7 + Math.random() * 0.3 : 0.3,
      impulsive: selectedTraits.includes('impulsive') ? 0.7 + Math.random() * 0.3 : 0.3,
    },
  }
  personality.modifers = {
    riskTolerance: personality.traitValues.brave - personality.traitValues.cautious,
    workEfficiency: 1.0 + (personality.traitValues.diligent - 0.5) * 0.4,
    creativeOutput: 1.0 + (personality.traitValues.creative - 0.5) * 0.5,
    socialBonus: personality.traitValues.social - personality.traitValues.isolated,
    inspectionDetail: 1.0 + (personality.traitValues.analytical - 0.5) * 0.5,
    riskTaking: (personality.traitValues.brave + personality.traitValues.impulsive) / 2 - 0.5,
  }
  return personality
}

export function detectTraitConflicts(traits: PersonalityTrait[]): { conflicts: string[]; warnings: string[] } {
  const conflicts: string[] = []
  const warnings: string[] = []
  if (traits.includes('brave') && traits.includes('cautious')) conflicts.push('brave/cautious: opposing behaviors')
  if (traits.includes('social') && traits.includes('isolated')) conflicts.push('social/isolated: opposing behaviors')
  if (traits.includes('diligent') && traits.includes('impulsive')) warnings.push('diligent/impulsive: inconsistent work patterns')
  return { conflicts, warnings }
}

export interface Character {
  name: string
  bodyType: BodyType
  face: FacialFeatures
  hair: Hair
  outfit: ClothingOutfit
  personality: Personality
  skills: Record<string, number>
  createdAt: number
  scale: number
}

export function createCharacter(
  name: string, bodyPreset = 1, face: Partial<FacialFeatures> = {},
  hairStyle: HairStyle = 'short', outfit: ClothingContext = 'casual', traits: PersonalityTrait[] = [],
): Character {
  const bodyType = blendBodyType(BODY_TYPE_PRESETS[bodyPreset % BODY_TYPE_PRESETS.length], {})
  return {
    name, bodyType, face: { ...DEFAULT_FACIAL_FEATURES, ...face },
    hair: { ...DEFAULT_HAIR, style: hairStyle },
    outfit: generateOutfit(outfit),
    personality: createPersonality(traits.slice(0, 3)),
    skills: { construction: 0.2, medical: 0.2, engineering: 0.2, leadership: 0.2, social: 0.2 },
    createdAt: Date.now(), scale: 5,
  }
}

export type RenderingScale = 'g1_galaxy' | 'g2_solar' | 'g3_planet' | 'g4_region' | 'g5_city' | 'g6_building' | 'g7_room'

export interface CharacterRenderConfig {
  scale: RenderingScale; lodLevel: number; visible: boolean
  showName: boolean; showRoleIndicator: boolean
  detailLevel: 'silhouette' | 'basic' | 'detailed' | 'full'
}

export function getRenderConfigForScale(scale: RenderingScale, distance: number): CharacterRenderConfig {
  let detail: CharacterRenderConfig['detailLevel']
  let lodLevel: number

  if (scale === 'g1_galaxy' || scale === 'g2_solar') { detail = 'silhouette'; lodLevel = 0 }
  else if (scale === 'g3_planet' || scale === 'g4_region') { detail = distance < 100 ? 'detailed' : 'basic'; lodLevel = distance < 100 ? 2 : 1 }
  else if (scale === 'g5_city') { detail = distance < 100 ? 'detailed' : 'basic'; lodLevel = distance < 100 ? 3 : 2 }
  else if (scale === 'g6_building') { detail = 'detailed'; lodLevel = 3 }
  else { detail = 'full'; lodLevel = 3 }

  return { scale, lodLevel, visible: lodLevel > 0, showName: detail === 'full', showRoleIndicator: detail !== 'full', detailLevel: detail }
}

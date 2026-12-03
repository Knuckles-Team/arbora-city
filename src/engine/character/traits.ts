/**
 * @file traits.ts
 * @description Eight personality traits, pick three, and their fixed modifiers.
 * Traits are plain multipliers, not a personality simulation; every result is
 * deterministic. The trait list and conflict idea come from the earlier
 * character prototype; the pairs, counts and numbers are the rows'.
 */
// spec: CITY-CHARACTER-R005, CITY-CHARACTER-R006

export const TRAITS = ['brave', 'cautious', 'creative', 'diligent', 'social', 'isolated', 'analytical', 'impulsive'] as const
export type Trait = (typeof TRAITS)[number]

/** A conflicting pair refuses with `TRAIT_CONFLICT`. */
export const TRAIT_CONFLICTS: readonly (readonly [Trait, Trait])[] = [
  ['brave', 'cautious'],
  ['social', 'isolated'],
  ['analytical', 'impulsive'],
]

/** A trait pick keeps exactly this many traits. */
export const TRAIT_COUNT = 3

/** The neutral trait a player may accept in place of a conflicting one. */
export const NEUTRAL_REPLACEMENT: Trait = 'diligent'

export interface TraitSpec { readonly traits: readonly Trait[] }

export type PickResult =
  | { ok: true; spec: TraitSpec }
  | { ok: false; code: 'TRAIT_COUNT' | 'TRAIT_UNKNOWN' | 'TRAIT_DUPLICATE' }
  | { ok: false; code: 'TRAIT_CONFLICT'; trait: Trait; other: Trait; replacement: Trait }

export function conflictOf(trait: Trait): Trait {
  for (const [a, b] of TRAIT_CONFLICTS) {
    if (a === trait) return b
    if (b === trait) return a
  }
  return trait
}

/** Pick exactly three traits for a character, refusing conflicting pairs. */
export function pickTraits(spec: TraitSpec, traits: readonly string[]): PickResult {
  if (traits.length !== TRAIT_COUNT) return { ok: false, code: 'TRAIT_COUNT' }
  if (traits.some((t) => !(TRAITS as readonly string[]).includes(t))) return { ok: false, code: 'TRAIT_UNKNOWN' }
  const picked = traits as readonly Trait[]
  if (new Set(picked).size !== picked.length) return { ok: false, code: 'TRAIT_DUPLICATE' }
  for (const [a, b] of TRAIT_CONFLICTS) {
    if (picked.includes(a) && picked.includes(b)) {
      return { ok: false, code: 'TRAIT_CONFLICT', trait: b, other: a, replacement: NEUTRAL_REPLACEMENT }
    }
  }
  return { ok: true, spec: { ...spec, traits: [...picked] } }
}

export type ModifierKey =
  | 'workSpeed' | 'buildingVariation' | 'inspectionDetail' | 'dangerousTaskShare'
  | 'conversationGain' | 'soloWork' | 'decisionSpeed' | 'errorRate'

/** The share of dangerous tasks offered with neither `brave` nor `cautious`. */
const NEUTRAL_DANGEROUS_SHARE = 0.5

export function traitModifier(traits: readonly Trait[], key: ModifierKey): number {
  const has = (t: Trait): boolean => traits.includes(t)
  switch (key) {
    case 'workSpeed': return has('diligent') ? 1.2 : 1
    case 'buildingVariation': return 1 + (has('creative') ? 0.3 : 0)
    case 'inspectionDetail': return has('analytical') ? 1.5 : 1
    case 'dangerousTaskShare': return has('brave') ? 0.7 : has('cautious') ? 0.2 : NEUTRAL_DANGEROUS_SHARE
    case 'conversationGain': return has('social') ? 1.2 : 1
    case 'soloWork': return has('isolated') ? 1.2 : 1
    case 'decisionSpeed': return has('impulsive') ? 1.15 : 1
    case 'errorRate': return has('impulsive') ? 1.1 : 1
  }
}

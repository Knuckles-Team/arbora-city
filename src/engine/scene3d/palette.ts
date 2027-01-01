/**
 * @file palette.ts
 * @description The machine-readable half of the art direction
 * (OVERSTORY-DESIGN-R012.8): the scene colour palette, where every colour
 * derives from a design token of the @knuckles-team/arbora-design-tokens package (a direct
 * copy or a declared derivative), the per-archetype vocabulary that pins the
 * building generator code, the shared trim-sheet layout, the per-family
 * material sets and the asset budgets. The token source is the package
 * payload; `scripts/design-tokens-check.mjs` verifies the provenance
 * (CITY-KIT-R001.1), so the palette can never drift from the tokens or from
 * the generators.
 */
import { kitStyle } from '../kit/style'

/** The archetypes a district can take. */
export type DistrictArchetype = 'gateway' | 'datahall' | 'workshop' | 'storehouse' | 'studio' | 'docks'

/** The street props. */
export type PropKind = 'tree' | 'streetlamp' | 'bench' | 'sign' | 'bin'

/** One scene colour and its provenance (the design tokens are the source of truth). */
export interface SceneColor {
  /** The authored hex value (lowercase). */
  hex: string
  /** The design token (a `--`-prefixed colour-group token of the @knuckles-team/arbora-design-tokens package) this colour derives from. */
  token: string
  /** `'direct'` copies the token; anything else is the declared derivative note. */
  derivation: string
}

/**
 * The scene palette (R012.8). Every entry names the token it derives from;
 * a `direct` entry must equal the token value (`scripts/design-tokens-check.mjs`
 * reads the package payload and verifies, CITY-KIT-R001.1). Nothing in the
 * scene may carry a colour that is not in this table.
 */
export const SCENE_COLORS: Record<string, SceneColor> = kitStyle.sceneColors

/** The district archetypes and their documented vocabulary (R012.8). */
export const ARCHETYPE_GUIDE: Record<
  DistrictArchetype,
  { floorH: number; parapet: boolean; windowBand: number; wall: string; roof: string; signage: string }
> = {
  gateway: {
    floorH: 3.4,
    parapet: true,
    windowBand: 0.34,
    wall: 'wall-gateway',
    roof: 'flat with a parapet rim',
    signage: 'tall core-landmark plate and double doors',
  },
  datahall: {
    floorH: 4.2,
    parapet: true,
    windowBand: 0.24,
    wall: 'wall-datahall',
    roof: 'flat with a parapet rim',
    signage: 'low band signage, wide door bays',
  },
  workshop: {
    floorH: 3.0,
    parapet: false,
    windowBand: 0.42,
    wall: 'wall-workshop',
    roof: 'flat, unrimmed',
    signage: 'painted shopfront sign and wide door',
  },
  storehouse: {
    floorH: 3.2,
    parapet: true,
    windowBand: 0.3,
    wall: 'wall-storehouse',
    roof: 'flat with a parapet rim',
    signage: 'stencilled door numbers',
  },
  studio: {
    floorH: 3.6,
    parapet: false,
    windowBand: 0.46,
    wall: 'wall-studio',
    roof: 'flat, unrimmed',
    signage: 'window displays',
  },
  docks: {
    floorH: 2.8,
    parapet: false,
    windowBand: 0.38,
    wall: 'wall-docks',
    roof: 'flat, unrimmed',
    signage: 'pier signs',
  },
}

/** The street-furniture kit the guide documents (R012.3/R012.10). */
export const PROP_KINDS: PropKind[] = ['tree', 'streetlamp', 'bench', 'sign', 'bin']

/** The shared trim sheet the whole city renders from (R012.2/R012.10). */
export const TRIM_SHEET = {
  id: 'city-trim-sheet',
  /** The authored sheet size in pixels (RGBA8). */
  sizePx: 1024,
  /** The disjoint UV bands the generators map onto (v ranges, 0–1). */
  bands: {
    'prop-band': [0.02, 0.2] as [number, number],
    'building-band': [0.25, 0.75] as [number, number],
    'road-band': [0.78, 0.98] as [number, number],
  },
}

/** The asset budgets the style guide declares per generator family (R012.10 QA). */
export const ASSET_BUDGETS: Record<'building' | 'road-tile' | 'prop', { triangles: number }> = {
  building: { triangles: 4000 },
  'road-tile': { triangles: 500 },
  prop: { triangles: 200 },
}

/** The whole-scene texture budget in bytes (R028: RGBA8, deduped per texture). */
export const TEXTURE_BUDGET_BYTES = 32 * 1024 * 1024

/**
 * The material budget (R012.2/R012.8): one authored material per family —
 * the city families share the single trim-sheet PBR material, and the
 * characters carry the shared rig's kit material (role variants through
 * the role palette).
 */
export const FAMILY_MATERIALS: Record<'building' | 'road-tile' | 'prop' | 'character', string> = {
  building: TRIM_SHEET.id,
  'road-tile': TRIM_SHEET.id,
  prop: TRIM_SHEET.id,
  character: 'character-kit',
}

/**
 * The license allowlist (R012.8): generated and third-party assets are
 * admitted only under permissive licenses — the asset lock checks every
 * entry against this list.
 */
export const LICENSE_ALLOWLIST = ['MIT', 'Apache-2.0', 'CC0-1.0', 'CC-BY-4.0', 'Unlicense'] as const

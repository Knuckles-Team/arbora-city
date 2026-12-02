// @ts-nocheck
/**
 * Trim/sprite sheet management — texture atlas for road markings, character
 * details, props. Uses type-only imports so Three.js stays a peer dependency.
 */

export interface TrimRegion {
  name: string;
  /** U, V, width, height as fractions of atlas dimensions */
  u: number;
  v: number;
  w: number;
  h: number;
}

export interface TrimSheetHandle {
  /** Get the texture UV region for a named sprite */
  getTexture(region: string): TrimRegion | null;
  /** Register a new region in the atlas */
  addRegion(name: string, region: TrimRegion): void;
  /** Render the trim sheet (called from render loop) */
  render(): void;
  /** Dispose all texture resources */
  dispose(): void;
}

/** Internal atlas definition */
interface AtlasEntry {
  name: string;
  regions: TrimRegion[];
  /** Reference to the 3D texture object */
  textureRef: unknown;
}

// Atlas regions we pre-build (procedurally)
const PREBUILT_REGIONS: { name: string; u: number; v: number; w: number; h: number }[] = [
  // Road markings
  { name: 'road-edge', u: 0, v: 0, w: 0.125, h: 0.125 },
  { name: 'road-center-dash', u: 0.125, v: 0, w: 0.125, h: 0.125 },
  { name: 'road-stop-line', u: 0.25, v: 0, w: 0.125, h: 0.125 },
  { name: 'road-crosswalk', u: 0.375, v: 0, w: 0.125, h: 0.125 },
  { name: 'road-bike-lane', u: 0.5, v: 0, w: 0.125, h: 0.125 },
  // Traffic signs
  { name: 'sign-stop', u: 0, v: 0.125, w: 0.125, h: 0.125 },
  { name: 'sign-yield', u: 0.125, v: 0.125, w: 0.125, h: 0.125 },
  { name: 'sign-pedestrian', u: 0.25, v: 0.125, w: 0.125, h: 0.125 },
  { name: 'sign-speed-limit', u: 0.375, v: 0.125, w: 0.125, h: 0.125 },
  // Character details
  { name: 'char-hat-0', u: 0, v: 0.25, w: 0.125, h: 0.125 },
  { name: 'char-hat-1', u: 0.125, v: 0.25, w: 0.125, h: 0.125 },
  { name: 'char-scarf-0', u: 0.25, v: 0.25, w: 0.125, h: 0.125 },
  { name: 'char-scarf-1', u: 0.375, v: 0.25, w: 0.125, h: 0.125 },
  { name: 'char-badge-police', u: 0, v: 0.375, w: 0.125, h: 0.125 },
  { name: 'char-badge-medical', u: 0.125, v: 0.375, w: 0.125, h: 0.125 },
  { name: 'char-badge-fire', u: 0.25, v: 0.375, w: 0.125, h: 0.125 },
  // Props
  { name: 'prop-mailbox', u: 0, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-trash-bin', u: 0.125, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-bench', u: 0.25, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-lamp-post', u: 0.375, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-billboard', u: 0.5, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-fire-hydrant', u: 0.625, v: 0.5, w: 0.125, h: 0.125 },
  { name: 'prop-mailbox-red', u: 0, v: 0.625, w: 0.125, h: 0.125 },
  { name: 'prop-planters', u: 0.125, v: 0.625, w: 0.125, h: 0.125 },
  { name: 'prop-cone', u: 0.25, v: 0.625, w: 0.125, h: 0.125 },
  { name: 'prop-parking-meter', u: 0.375, v: 0.625, w: 0.125, h: 0.125 },
];

// Module-level atlas state
let atlas: AtlasEntry[] = [];
let regionCache = new Map<string, TrimRegion>();

function buildAtlas(): AtlasEntry[] {
  if (atlas.length > 0) return atlas;

  const entry: AtlasEntry = {
    name: 'city-trim-sheet',
    regions: PREBUILT_REGIONS.map(r => ({
      name: r.name,
      u: r.u, v: r.v, w: r.w, h: r.h,
    })),
    textureRef: null,
  };

  atlas.push(entry);

  // Populate the cache for fast lookup
  for (const region of entry.regions) {
    regionCache.set(region.name, region);
  }

  return atlas;
}

/**
 * Create the trim/sprite sheet atlas.
 */
export function createAtlas(): TrimSheetHandle {
  buildAtlas();

  return {
    getTexture(name: string): TrimRegion | null {
      return regionCache.get(name) || null;
    },
    addRegion(name: string, region: TrimRegion): void {
      regionCache.set(name, region);
      if (atlas.length > 0) {
        atlas[0].regions.push(region);
      }
    },
    render(): void {
      // Real renderer: bind the texture, draw sprite quads
    },
    dispose(): void {
      atlas = [];
      regionCache.clear();
    },
  };
}

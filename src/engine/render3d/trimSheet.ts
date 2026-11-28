/**
 * Trim / sprite sheet management — texture atlas for road markings,
 * character details, and props.
 *
 * Generates a single texture atlas from named regions, each region
 * containing a specific visual element (road line, character detail, prop).
 * Three.js is a peer dependency; imported lazily.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { Building } from '../types.js';

// ---------------------------------------------------------------------------
// Lazy Three.js import
// ---------------------------------------------------------------------------

let _THREE: typeof import('three') | undefined;
function getThree(): typeof import('three') | undefined {
  if (!_THREE) {
    _THREE = (globalThis as any).THREE ?? null;
    if (!_THREE) {
      import('three').then(mod => { _THREE = mod; }).catch(() => { /* keep null */ });
    }
  }
  return _THREE;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AtlasRegion {
  /** Unique identifier for this region */
  name: string;
  /** X offset in atlas (pixels) */
  x: number;
  /** Y offset in atlas (pixels) */
  y: number;
  /** Width in pixels */
  width: number;
  /** Height in pixels */
  height: number;
  /** UV coordinates (0-1) */
  u: number;
  v: number;
  uWidth: number;
  uHeight: number;
}

export interface TrimAtlasState {
  /** The source canvas */
  canvas: HTMLCanvasElement;
  /** 2D rendering context */
  ctx: CanvasRenderingContext2D;
  /** Atlas texture (Three.js) */
  texture: unknown;
  /** Known regions keyed by name */
  regions: Map<string, AtlasRegion>;
  /** Current width / height of the atlas */
  width: number;
  height: number;
  /** Current write position (X) */
  nextX: number;
  /** Current write position (Y) */
  nextY: number;
  /** Row height (max height written so far on current row) */
  rowHeight: number;
  /** Whether the system is active */
  active: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ATLAS_SIZE = 1024;
const REGION_PADDING = 2;

// ---------------------------------------------------------------------------
// Predefined trim elements (road markings, character details, props)
// ---------------------------------------------------------------------------

interface TrimEntry {
  name: string;
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void;
}

const PREDEFINIED_TRIMS: TrimEntry[] = [
  // Road markings
  {
    name: 'road-dash', width: 32, height: 16,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, y + h / 2 - 2, w - 4, 4);
    },
  },
  {
    name: 'road-solid', width: 32, height: 8,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(x, y + h / 2 - 1, w, 2);
    },
  },
  {
    name: 'road-crosswalk', width: 48, height: 32,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(x + 4 + i * 7, y + 2, 4, h - 4);
      }
    },
  },
  {
    name: 'road-arrow', width: 32, height: 32,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 4);
      ctx.lineTo(x + w - 4, y + h / 2);
      ctx.lineTo(x + w / 2 + 4, y + h / 2);
      ctx.lineTo(x + w / 2 + 4, y + h - 4);
      ctx.lineTo(x + w / 2 - 4, y + h - 4);
      ctx.lineTo(x + w / 2 - 4, y + h / 2);
      ctx.lineTo(x + 4, y + h / 2);
      ctx.closePath();
      ctx.fill();
    },
  },
  // Character details
  {
    name: 'hat', width: 24, height: 12,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#333333';
      ctx.fillRect(x + 2, y + 1, w - 4, h - 3);
      ctx.fillRect(x, y + h - 4, w, 3);
    },
  },
  {
    name: 'backpack', width: 20, height: 24,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(x + 2, y, w - 4, h);
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y, w - 4, h);
    },
  },
  {
    name: 'badge', width: 20, height: 20,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 8 : 5;
        ctx.lineTo(x + w / 2 + Math.cos(angle) * r, y + h / 2 + Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.fill();
    },
  },
  // Props
  {
    name: 'cone', width: 20, height: 28,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#ff6600';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 2);
      ctx.lineTo(x + w - 2, y + h - 2);
      ctx.lineTo(x + 2, y + h - 2);
      ctx.closePath();
      ctx.fill();
      // White stripe
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 4, y + h * 0.5, w - 8, 3);
    },
  },
  {
    name: 'bin', width: 20, height: 28,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#4a7a4a';
      ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
      ctx.fillStyle = '#3a6a3a';
      ctx.fillRect(x, y + 2, w, 6);
    },
  },
  {
    name: 'lamp', width: 24, height: 40,
    draw: (ctx, x, y, w, h) => {
      // Pole
      ctx.fillStyle = '#555555';
      ctx.fillRect(x + w / 2 - 1, y + 8, 2, h - 8);
      // Head
      ctx.fillStyle = '#ffdd88';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    name: 'tree-trunk', width: 16, height: 48,
    draw: (ctx, x, y, w, h) => {
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(x + 3, y + h * 0.3, w - 6, h * 0.7);
      // Canopy hint
      ctx.fillStyle = '#2a5a2a';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.25, 8, 0, Math.PI * 2);
      ctx.fill();
    },
  },
];

// ---------------------------------------------------------------------------
// Atlas management
// ---------------------------------------------------------------------------

let _state: TrimAtlasState | null = null;

/**
 * Build the trim atlas by packing all predefined trim elements into a
 * texture atlas using a simple shelf/pack algorithm.
 */
export function createAtlas(): TrimAtlasState {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d')!;

  // Clear to transparent
  ctx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Pack each trim entry
  const regions = new Map<string, AtlasRegion>();
  let nextX = 0;
  let nextY = 0;
  let rowHeight = 0;

  for (const entry of PREDEFINIED_TRIMS) {
    const w = entry.width + REGION_PADDING * 2;
    const h = entry.height + REGION_PADDING * 2;

    // Check if it fits on the current row
    if (nextX + w > ATLAS_SIZE) {
      nextX = 0;
      nextY += rowHeight + REGION_PADDING;
      rowHeight = 0;
    }

    if (nextY + h > ATLAS_SIZE) {
      // Overflow — would need a larger atlas in production
      console.warn(`Trim atlas overflow for ${entry.name}, skipping`);
      continue;
    }

    // Draw the trim element
    ctx.save();
    ctx.translate(nextX + REGION_PADDING, nextY + REGION_PADDING);
    entry.draw(ctx, 0, 0, entry.width, entry.height);
    ctx.restore();

    // Compute UV coordinates
    const u = nextX / ATLAS_SIZE;
    const v = nextY / ATLAS_SIZE;
    const uWidth = w / ATLAS_SIZE;
    const uHeight = h / ATLAS_SIZE;

    regions.set(entry.name, {
      name: entry.name,
      x: nextX, y: nextY,
      width: w, height: h,
      u, v, uWidth, uHeight,
    });

    nextX += w;
    rowHeight = Math.max(rowHeight, h);
  }

  const THREE = getThree();
  let texture: unknown = null;
  if (THREE) {
    try {
      texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
    } catch {
      texture = null;
    }
  }

  _state = {
    canvas, ctx, texture, regions,
    width: ATLAS_SIZE, height: ATLAS_SIZE,
    nextX, nextY, rowHeight,
    active: true,
  };

  return _state;
}

/**
 * Get the UV region for a named trim element.
 *
 * @param region — the name of the region (e.g. "road-dash")
 * @returns The AtlasRegion, or null if not found
 */
export function getTexture(region: string): AtlasRegion | null {
  if (!_state || !_state.active) return null;
  return _state.regions.get(region) ?? null;
}

/**
 * Add a custom trim element to the atlas at runtime.
 */
export function addTrim(name: string, drawFn: (ctx: CanvasRenderingContext2D) => void, size: { w: number; h: number }): void {
  if (!_state || !_state.active) return;

  const { ctx, width, height, regions } = _state;
  const w = size.w + REGION_PADDING * 2;
  const h = size.h + REGION_PADDING * 2;

  // Find position
  let x = _state.nextX;
  let y = _state.nextY;

  if (x + w > width) {
    x = 0;
    y += _state.rowHeight + REGION_PADDING;
  }
  if (y + h > height) {
    return; // overflow
  }

  // Draw
  ctx.save();
  ctx.translate(x + REGION_PADDING, y + REGION_PADDING);
  drawFn(ctx);
  ctx.restore();

  // Register
  regions.set(name, {
    name,
    x, y,
    width: w, height: h,
    u: x / width, v: y / height,
    uWidth: w / width, uHeight: h / height,
  });

  _state.nextX = x + w;
  _state.rowHeight = Math.max(_state.rowHeight, h);

  // Update texture if using Three.js
  const THREE = getThree();
  if (THREE && _state.texture instanceof THREE.CanvasTexture) {
    _state.texture.needsUpdate = true;
  }
}

// ---------------------------------------------------------------------------
// Render / dispose
// ---------------------------------------------------------------------------

/**
 * Render the atlas (update the Three.js texture if available).
 */
export function render(): void {
  if (!_state || !_state.active) return;

  const THREE = getThree();
  if (THREE && _state.texture && _state.texture instanceof THREE.CanvasTexture) {
    _state.texture.needsUpdate = true;
  }
}

/**
 * Dispose of all trim atlas resources.
 */
export function dispose(): void {
  if (!_state) return;

  _state.canvas.width = 0;
  _state.canvas.height = 0;
  _state.regions.clear();
  _state.texture = null;
  _state.active = false;
  _state = null;
}

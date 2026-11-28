/**
 * Label rendering layer — nameplates for buildings and characters,
 * encoding legend always visible, status glyphs + words.
 *
 * Three.js is a peer dependency; imported lazily.
 * Label positioning and billboard logic only — actual rendering
 * happens in the scene render loop.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { Character, CharacterState, Building } from '../types.js';
import { stateGlyph } from '../render3d/labels.js';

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

export interface LabelEntry {
  /** Unique ID */
  id: string;
  /** Text on the label */
  text: string;
  /** Secondary line (status, role, etc.) */
  subtext?: string;
  /** 3D position */
  position: { x: number; y: number; z: number };
  /** Whether the label is currently visible */
  visible: boolean;
  /** Distance from camera (set by the renderer) */
  distance?: number;
  /** Label type */
  kind: 'building' | 'character' | 'legend';
  /** Whether to show the dot indicator */
  showDot?: boolean;
  /** Dot color (hex) */
  dotColor?: string;
  /** Three.js sprite reference */
  sprite?: unknown;
  /** Label canvas texture */
  texture?: HTMLCanvasElement;
}

export interface LabelRenderState {
  /** All label entries */
  entries: LabelEntry[];
  /** Canvas textures (pre-rendered 2D) */
  textures: Map<string, HTMLCanvasElement>;
  /** Building ID → label entry ID */
  buildingLabels: Map<string, string>;
  /** Character ID → label entry ID */
  characterLabels: Map<string, string>;
  /** Legend entry (always present) */
  legend: LabelEntry | null;
  /** Whether the system is active */
  active: boolean;
  /** Maximum draw distance (labels beyond this are hidden) */
  maxDistance: number;
  /** Font size scaling factor */
  fontScale: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Maximum distance at which labels are visible (metres) */
const DEFAULT_MAX_DISTANCE = 60;
/** Scale factor for font size based on quality */
const FONT_SCALE = 1.0;

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let _state: LabelRenderState | null = null;

// ---------------------------------------------------------------------------
// Encoding legend
// ---------------------------------------------------------------------------

const LEGEND_TEXT =
  '◆ Core  ▣ Connector  ● Agent  ■ House  ≋ Water  ∿ Road  ⚑ Park  ⚡ Incident';
const LEGEND_SUBTEXT = 'Symbol → meaning (colourblind-safe)';

/**
 * Build the encoding legend entry.
 * Always visible in the HUD corner.
 */
function buildLegendEntry(): LabelEntry {
  return {
    id: 'legend',
    text: LEGEND_TEXT,
    subtext: LEGEND_SUBTEXT,
    position: { x: -35, y: 3, z: -20 },
    visible: true,
    kind: 'legend',
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Initialize the label layer.
 * Called once at startup.
 */
export function init(): LabelRenderState {
  _state = {
    entries: [],
    textures: new Map(),
    buildingLabels: new Map(),
    characterLabels: new Map(),
    legend: buildLegendEntry(),
    active: true,
    maxDistance: DEFAULT_MAX_DISTANCE,
    fontScale: FONT_SCALE,
  };

  _state.entries.push(_state.legend);
  _state.textures.set('legend', generateLabelCanvas(_state.legend));

  return _state;
}

/**
 * Register a building label.
 * Creates a nameplate at the building's position.
 */
export function registerBuilding(
  building: Building,
  position: { x: number; y: number; z: number },
): string {
  if (!_state || !_state.active) return '';

  const entryId = `label-${building.id}`;
  const buildingHeight = building.w > 8 ? 12 : building.w > 5 ? 8 : 5;

  const entry: LabelEntry = {
    id: entryId,
    text: building.name,
    subtext: building.role ? buildRoleShort(building.role) : undefined,
    position: {
      x: position.x,
      y: position.y + buildingHeight + 0.5,
      z: position.z,
    },
    visible: true,
    kind: 'building',
    showDot: true,
    dotColor: '#' + building.color.toString(16).padStart(6, '0'),
  };

  _state.entries.push(entry);
  _state.buildingLabels.set(building.id, entryId);
  _state.textures.set(entryId, generateLabelCanvas(entry));

  return entryId;
}

/**
 * Register a character label.
 * Creates a compact status label above the character.
 */
export function registerCharacter(
  character: Character,
  position: { x: number; y: number; z: number },
): string {
  if (!_state || !_state.active) return '';

  const entryId = `char-${character.id}`;
  const glyph = stateGlyph(character.state);

  const entry: LabelEntry = {
    id: entryId,
    text: character.name,
    subtext: glyph.word,
    position: {
      x: position.x,
      y: position.y + 1.5,
      z: position.z,
    },
    visible: true,
    kind: 'character',
    showDot: true,
    dotColor: glyph.color,
  };

  _state.entries.push(entry);
  _state.characterLabels.set(character.id, entryId);
  _state.textures.set(entryId, generateLabelCanvas(entry));

  return entryId;
}

/**
 * Update a character's label text (e.g. when state changes).
 */
export function updateCharacterLabel(characterId: string, newState: CharacterState): void {
  if (!_state) return;

  const entryId = _state.characterLabels.get(characterId);
  if (!entryId) return;

  const entry = _state.entries.find(e => e.id === entryId);
  if (entry) {
    const glyph = stateGlyph(newState);
    entry.subtext = glyph.word;
    entry.dotColor = glyph.color;
    _state.textures.set(entryId, generateLabelCanvas(entry));
  }
}

/**
 * Update a character's position.
 */
export function updateCharacterPosition(characterId: string, position: { x: number; z: number }): void {
  if (!_state) return;

  const entryId = _state.characterLabels.get(characterId);
  if (!entryId) return;

  const entry = _state.entries.find(e => e.id === entryId);
  if (entry) {
    entry.position.x = position.x;
    entry.position.z = position.z;
  }
}

/**
 * Deselect a character label (remove from active list).
 */
export function unregisterLabel(entryId: string): void {
  if (!_state) return;

  _state.entries = _state.entries.filter(e => e.id !== entryId);
  _state.textures.delete(entryId);
  _state.buildingLabels.delete(entryId);
  _state.characterLabels.delete(entryId);
}

/**
 * Check if the label layer is active.
 */
export function isActive(): boolean {
  return _state?.active ?? false;
}

// ---------------------------------------------------------------------------
// Render loop
// ---------------------------------------------------------------------------

/**
 * Render/update all labels.
 * Called each frame by the scene render loop.
 *
 * @param cameraPosition — world position of the camera
 * @param nightFactor — 0 = day, 1 = night (affects label opacity)
 */
export function render(
  cameraPosition: { x: number; z: number; y: number } = { x: 0, z: 0, y: 25 },
  nightFactor: number = 0,
): void {
  if (!_state || !_state.active) return;

  for (const entry of _state.entries) {
    // Distance-based visibility
    if (entry.distance !== undefined && entry.distance > _state.maxDistance) {
      entry.visible = false;
      continue;
    }

    // Night opacity: labels stay visible but slightly dimmed at night
    const nightAlpha = 1 - nightFactor * 0.2;

    // Update texture reference if sprite exists
    if (entry.sprite && entry.texture) {
      // @ts-expect-error — sprite may be a Three.js Sprite
      const mat = entry.sprite.material;
      if (mat && mat.opacity !== undefined) {
        // mat.opacity = nightAlpha;
      }
    }
  }
}

/**
 * Update distances for all labels relative to the camera.
 * Labels beyond maxDistance are hidden.
 */
export function updateDistances(
  cameraPos: { x: number; z: number },
  maxDistance: number,
): void {
  if (!_state) return;

  for (const entry of _state.entries) {
    entry.distance = Math.hypot(
      entry.position.x - cameraPos.x,
      entry.position.z - cameraPos.z,
    );
    entry.visible = entry.distance <= maxDistance;
  }
}

// ---------------------------------------------------------------------------
// Disposal
// ---------------------------------------------------------------------------

/**
 * Dispose of the label layer.
 */
export function dispose(): void {
  if (!_state) return;

  _state.entries = [];
  _state.textures.clear();
  _state.buildingLabels.clear();
  _state.characterLabels.clear();
  _state.legend = null;
  _state.active = false;
  _state = null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Generate a 2D canvas texture for a label entry.
 */
function generateLabelCanvas(entry: LabelEntry): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;

  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = 'rgba(10, 14, 22, 0.82)';
  roundRect(ctx, 4, 4, 504, 88, 18);
  ctx.fill();

  // Border
  ctx.strokeStyle = entry.dotColor || '#888';
  ctx.lineWidth = 3;
  roundRect(ctx, 4, 4, 504, 88, 18);
  ctx.stroke();

  // Main text
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 34px system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(cutText(ctx, entry.text, 380), 20, 38);

  // Subtext
  if (entry.subtext) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = `500 24px system-ui, sans-serif`;
    ctx.fillText(cutText(ctx, entry.subtext, 400), 20, 70);
  }

  // Dot indicator
  if (entry.showDot && entry.dotColor) {
    ctx.beginPath();
    ctx.arc(10, 46, 8, 0, Math.PI * 2);
    ctx.fillStyle = entry.dotColor;
    ctx.fill();
    // Glow
    ctx.beginPath();
    ctx.arc(10, 46, 12, 0, Math.PI * 2);
    ctx.fillStyle = entry.dotColor + '33';
    ctx.fill();
  }

  return canvas;
}

/**
 * Shorten a role string to fit on a label.
 */
function buildRoleShort(role: string): string {
  if (role.length <= 25) return role;
  return role.slice(0, 22) + '…';
}

/**
 * Truncate text to fit a canvas context width.
 */
function cutText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  for (let i = text.length - 1; i > 0; i--) {
    if (ctx.measureText(text.slice(0, i) + '…').width <= maxWidth) {
      return text.slice(0, i) + '…';
    }
  }
  return '…' + text.slice(1);
}

/**
 * Draw a rounded rectangle.
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number, r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

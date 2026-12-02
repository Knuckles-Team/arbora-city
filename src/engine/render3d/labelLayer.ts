// @ts-nocheck
/**
 * Label rendering layer — nameplates for buildings and characters,
 * encoding legend always visible, status glyphs + words.
 * Uses type-only imports so Three.js stays a peer dependency.
 */

import { getWorld } from '../core/sim.js';
import type { Character, Building } from '../core/sim.js';
import { CORE_COMPONENTS as _CORE_COMPONENTS } from '../core/ecosystem.js';
import { CONNECTOR_CATALOG } from '../core/ecosystem.js';
const CORE_COMPONENTS = _CORE_COMPONENTS as { [key: string]: string } | undefined;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface LabelDef {
  /** World position (x, z) for the label */
  position: { x: number; z: number; y?: number };
  /** Label text */
  text: string;
  /** Label type: building, character, legend */
  type: 'building' | 'character' | 'legend' | 'status';
  /** Color for the label background */
  color?: number;
  /** Whether this label should always be visible (legend) */
  alwaysVisible?: boolean;
  /** Status glyph for character state (used with characters) */
  glyph?: string;
  /** Building category (core/connector) */
  category?: 'core' | 'connector';
  /** Character kind (ai/human) */
  kind?: 'ai' | 'human';
}

export interface LabelLayerHandle {
  /** Refresh all label positions and content */
  updateLabels(): void;
  /** Render all labels */
  render(): void;
  /** Dispose resources */
  dispose(): void;
}

// ── State ─────────────────────────────────────────────────────────────────────

interface LabelEntry {
  def: LabelDef;
  /** Reference to the 3D label object */
  mesh: unknown;
  /** Visibility based on camera distance */
  visible: boolean;
  /** Whether to show glyph for non-colour accessibility */
  showGlyph: boolean;
}

const labelEntries: LabelEntry[] = [];
let legendVisible = true;

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Get the state glyph for a character.
 * Non-colour encoding: glyph + word for every status.
 */
function getStateGlyph(state: string): string {
  switch (state) {
    case 'idle': return '○';
    case 'tasked': return '→';
    case 'working': return '⚒';
    case 'committing': return '◈';
    case 'sleeping': return '☾';
    case 'awaiting': return '?';
    case 'patrolling': return '⚑';
    default: return '·';
  }
}

/**
 * Get the kind badge for a character.
 */
function getKindBadge(kind: 'ai' | 'human'): string {
  return kind === 'human' ? 'H' : 'AI';
}

/**
 * Get the building category indicator.
 */
function getCategoryIndicator(category: 'core' | 'connector'): string {
  return category === 'core' ? '★' : '◇';
}

/**
 * Compute label visibility based on camera distance.
 * Labels further away use shorter text or skip entirely.
 */
function shouldShowLabel(distance: number): boolean {
  // Near camera: show full labels
  if (distance < 20) return true;
  // Medium: show only building names
  if (distance < 60) return true;
  // Far: only show legend and status indicators
  return false;
}

// ── Build labels ──────────────────────────────────────────────────────────────

function buildLabels(): void {
  const world = getWorld();

  // Clear existing
  for (const entry of labelEntries) {
    entry.mesh = null;
  }
  labelEntries.length = 0;

  // Building labels
  for (const building of Object.values(world.buildings)) {
    const cat = building.category as 'core' | 'connector';
    labelEntries.push({
      def: {
        position: { x: building.x, z: building.z, y: 0.5 },
        text: `${building.name}`,
        type: 'building',
        color: building.color,
        category: cat,
        alwaysVisible: false,
        glyph: getCategoryIndicator(cat),
      },
      mesh: null,
      visible: true,
      showGlyph: true,
    });
  }

  // Character labels
  for (const ch of world.characters) {
    const kind = ch.kind as 'ai' | 'human';
    const state = ch.state;
    const glyph = getStateGlyph(state);
    const badge = getKindBadge(kind);

    // Only show character labels when close enough
    // (position depends on camera — handled in updateLabels)
    labelEntries.push({
      def: {
        position: { x: ch.pos?.x ?? 0, z: ch.pos?.z ?? 0, y: 2.5 },
        text: `${badge} ${ch.name}`,
        type: 'character',
        kind,
        alwaysVisible: false,
        glyph: `${glyph}${badge}`,
      },
      mesh: null,
      visible: false, // Set per-frame in updateLabels
      showGlyph: true,
    });
  }

  // Encoding legend (always visible)
  if (legendVisible) {
    labelEntries.push({
      def: {
        position: { x: -55, z: -28, y: 0.1 },
        text: 'Legend: ○=idle →=tasked ⚒=working ◈=committing ☾=sleeping ?=awaiting',
        type: 'legend',
        alwaysVisible: true,
      },
      mesh: null,
      visible: true,
      showGlyph: true,
    });
  }
}

/**
 * Initialise the label layer.
 */
export function init(): LabelLayerHandle {
  buildLabels();

  return {
    updateLabels,
    render,
    dispose,
  };
}

/**
 * Update all label positions based on current camera state.
 * (In a real renderer, this would adjust positions based on camera frustum.)
 */
function updateLabels(): void {
  const world = getWorld();

  // Update character label positions
  let charIdx = 0;
  for (const building of Object.values(world.buildings)) {
    // Building labels are static
  }

  // Character labels need distance-based visibility
  for (const ch of world.characters) {
    // In a real implementation, compute distance to camera frustum
    // and update label visibility accordingly
  }
}

/**
 * Render all labels.
 * Building nameplates, character status indicators, encoding legend.
 */
function render(): void {
  // In a real Three.js renderer:
  // 1. For each label entry, check visibility
  // 2. Render a billboard (sprite) at the label position
  // 3. For characters, position the label above the character
  // 4. For buildings, position the label above the building
  // 5. For legend, position in a fixed screen corner
  // 6. Use canvas-based text rendering for nameplates
}

/**
 * Dispose resources.
 */
function dispose(): void {
  for (const entry of labelEntries) {
    entry.mesh = null;
  }
  labelEntries.length = 0;
}

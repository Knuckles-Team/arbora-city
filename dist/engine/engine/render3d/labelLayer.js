/**
 * Label rendering layer — nameplates for buildings and characters,
 * encoding legend always visible, status glyphs + words.
 * Uses type-only imports so Three.js stays a peer dependency.
 */
import { getWorld } from '../sim.js';
const labelEntries = [];
let legendVisible = true;
// ── Helpers ───────────────────────────────────────────────────────────────────
/**
 * Get the state glyph for a character.
 * Non-colour encoding: glyph + word for every status.
 */
function getStateGlyph(state) {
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
function getKindBadge(kind) {
    return kind === 'human' ? 'H' : 'AI';
}
/**
 * Get the building category indicator.
 */
function getCategoryIndicator(category) {
    return category === 'core' ? '★' : '◇';
}
/**
 * Compute label visibility based on camera distance.
 * Labels further away use shorter text or skip entirely.
 */
function shouldShowLabel(distance) {
    // Near camera: show full labels
    if (distance < 20)
        return true;
    // Medium: show only building names
    if (distance < 60)
        return true;
    // Far: only show legend and status indicators
    return false;
}
// ── Build labels ──────────────────────────────────────────────────────────────
function buildLabels() {
    const world = getWorld();
    // Clear existing
    for (const entry of labelEntries) {
        entry.mesh = null;
    }
    labelEntries.length = 0;
    // Building labels
    for (const building of Object.values(world.buildings)) {
        const cat = building.category;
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
        const kind = ch.kind;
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
export function init() {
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
function updateLabels() {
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
function render() {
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
function dispose() {
    for (const entry of labelEntries) {
        entry.mesh = null;
    }
    labelEntries.length = 0;
}
//# sourceMappingURL=labelLayer.js.map
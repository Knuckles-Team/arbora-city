/**
 * render3d.ts — 3D renderer entry point.
 *
 * Composes the scene, buildings, characters, roads, traffic, labels,
 * picking, river, trimSheet, and windowEmissive modules into a single
 * public API that the mountCity() harness calls every frame.
 *
 * Three.js is a *peer* dependency — imported lazily so the engine
 * can load without it. The bundler injects Three.js at build time.
 */
// ---------------------------------------------------------------------------
// Lazy Three.js import gate
// ---------------------------------------------------------------------------
let _THREE;
const getThree = () => {
    if (!_THREE) {
        _THREE = globalThis.THREE ?? null;
        if (!_THREE) {
            import('three').then(mod => { _THREE = mod; }).catch(() => { });
        }
    }
    return _THREE;
};
import { createScene, computeNightFactor } from './render3d/scene.js';
import { tickBuildings } from './render3d/buildings.js';
// ---------------------------------------------------------------------------
// Optional submodule imports (lazy so absent Three.js never crashes us)
// ---------------------------------------------------------------------------
/** Characters renderer — Three.js-based animated pawns on roads. */
let tickCharacters = null;
try {
    tickCharacters = require('./render3d/characters.js').tickCharacters;
}
catch { /* optional */ }
/** Road rendering — lane markings, junctions, signage. */
let tickRoads = null;
try {
    tickRoads = require('./render3d/roads.js').tickRoads;
}
catch { /* optional */ }
/** Traffic simulation — vehicles moving along roads. */
let tickTraffic = null;
try {
    tickTraffic = require('./render3d/traffic.js').tickTraffic;
}
catch { /* optional */ }
/** Floating labels (building names, character names). */
let tickLabels = null;
try {
    tickLabels = require('./render3d/labels.js').tickLabels;
}
catch { /* optional */ }
/** Raycasting / picking. */
let pickBuilding = null;
let pickCharacter = null;
try {
    const picking = require('./render3d/picking.js');
    pickBuilding = picking.pickBuilding;
    pickCharacter = picking.pickCharacter;
}
catch { /* optional */ }
/** River / water surface animation. */
let tickRiver = null;
try {
    tickRiver = require('./render3d/river.ts').tickRiver;
}
catch { /* optional */ }
/** Trim-sheet generator for building textures. */
let trimSheet = null;
try {
    trimSheet = require('./render3d/trimSheet.js').default;
}
catch { /* optional */ }
/** Window emissive maps per building. */
let updateWindowEmissive = null;
try {
    updateWindowEmissive = require('./render3d/windowEmissive.js').updateWindowEmissive;
}
catch { /* optional */ }
// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
/**
 * Create a 3D renderer that wraps the scene module and all
 * render3d sub-modules.
 */
export function create(container, world, opts = {}) {
    const { quality = 'medium', reducedMotion = false } = opts;
    // 1. Build the Three.js scene (with WebGPU → WebGL2 → 2D fallback)
    const sceneObj = createScene(container, world, { quality, reducedMotion });
    // 2. Capture Three.js internals from the closure
    const THREE = getThree();
    let renderer = null;
    let scene = null;
    let camera = null;
    let raycaster = null;
    if (THREE) {
        try {
            // The scene module stores renderer/camera/scene on the canvas element
            // via custom properties for cross-module access
            const canvas = container.querySelector('canvas');
            renderer = canvas._renderer ?? null;
            scene = canvas._scene ?? null;
            camera = canvas._camera ?? null;
            if (camera && renderer) {
                raycaster = new THREE.Raycaster();
            }
        }
        catch { /* Three.js may not be ready yet */ }
    }
    let selectedId = null;
    let speechBubbles = [];
    return {
        // ---- Core lifecycle ---------------------------------------------------
        render(dt) {
            const nf = computeNightFactor(world.clock, world.timeScale);
            // Scene-level render (lights, water, weather)
            sceneObj.render(dt);
            // Sub-module ticks
            tickBuildings?.(world.buildings, nf, world.characters, dt);
            tickCharacters?.(world.characters, world, nf, dt);
            tickRoads?.(world, nf);
            tickTraffic?.(world, dt);
            tickLabels?.(world, selectedId);
            tickRiver?.(world, dt);
            updateWindowEmissive?.(world, nf);
            // Decay flash
            for (const b of Object.values(world.buildings)) {
                if (b.flash > 0)
                    b.flash = Math.max(0, b.flash - dt * 0.8);
            }
        },
        focus(x, z) {
            sceneObj.focus(x, z);
        },
        overview() {
            sceneObj.overview();
        },
        setSelected(hit) {
            selectedId = hit?.id ?? null;
            sceneObj.setSelected(hit);
        },
        say(characterId, text) {
            // Register a speech bubble (UI layer renders it)
            speechBubbles.push({ characterId, text, removed: false });
            setTimeout(() => {
                const b = speechBubbles.find(s => s.characterId === characterId && !s.removed);
                if (b)
                    b.removed = true;
            }, 4000);
        },
        onResize(w, h) {
            sceneObj.onResize(w, h);
        },
        dispose() {
            sceneObj.dispose();
            selectedId = null;
            speechBubbles = [];
        },
        // ---- Inspectors (for dev / test) ---------------------------------------
        get renderer() { return renderer; },
        get scene() { return scene; },
        get camera() { return camera; },
        get raycaster() { return raycaster; },
        get nightFactor() {
            return computeNightFactor(world.clock, world.timeScale);
        },
        // ---- Picking ------------------------------------------------------------
        pickAt(clientX, clientY) {
            if (!raycaster || !camera || !renderer)
                return null;
            const canvas = container.querySelector('canvas');
            if (!canvas)
                return null;
            const rect = canvas.getBoundingClientRect();
            const ndc = {
                x: ((clientX - rect.left) / rect.width) * 2 - 1,
                y: -((clientY - rect.top) / rect.height) * 2 + 1,
            };
            // Try building hit first
            const bHit = pickBuilding?.(ndc, camera, renderer, canvas);
            if (bHit)
                return bHit;
            // Then character hit
            return pickCharacter?.(ndc, camera, renderer, canvas) ?? null;
        },
    };
}
// ---------------------------------------------------------------------------
// Re-exports
// ---------------------------------------------------------------------------
export { computeNightFactor } from './render3d/scene.js';
//# sourceMappingURL=render3d.js.map
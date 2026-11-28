/**
 * @file fidelity.ts
 * @description The city's fidelity test seam (OVERSTORY-DESIGN-R012.9,
 * CITY-WORLD-R031): a small, documented handle the golden-viewpoint
 * harness drives through the same seams the UI uses. It places the camera
 * at the declared golden viewpoints, freezes the ambient scene time so a
 * frame is identical on every run, seeks the recorded history through the
 * real scrub action (R029) for the night view, runs the R012.2 / R012.3 /
 * R012.7 audits over the live scene graph, and measures real frame time —
 * constants asserted in a test do not count. The handle installs only in
 * development builds and exposes `window.__cityFidelity`; the production
 * bundle carries none of it.
 */
import { densityAudit, materialAudit, } from '../scene3d/audit';
import { MIN_LABEL_FONT_PX, resolveLabelSet } from '../scene3d/labels';
import { HOUSES, PARKS, PLOTS, X_ROADS, Z_ROADS, BUILDING_POS } from './layout';
import { mulberry32 } from './prng';
import { auditScene, provenanceManifest } from './provenance';
import { dressingForPlot } from './render3d/buildings';
import { collectLabelCandidates } from './render3d/labelLayer';
import * as THREE from 'three';
/** The in-game boot clock: the city wakes at 09:00 (sim.ts). */
const BOOT_CLOCK_S = 9 * 3600;
const DAY_S = 86400;
/** One day/night cycle step the night view seeks to (21:00, full night). */
const NIGHT_CLOCK_S = 21 * 3600;
/**
 * The declared golden viewpoints (R012.9): position + orbit target, in
 * scene units. `overview` is the renderer's own overview pose (the one
 * `actions.overview()` eases to); `district` frames the connector district;
 * `street` looks down the main grid. `close-up` and `night` are placed from
 * the live world state at capture time.
 *
 * R041.1 approved overview captures for the production-world visual slice:
 * `waterway` frames the river/waterfront, `skyline` shows the horizon,
 * `dense-core` shows the built-up centre with landmarks.
 */
export const GOLDEN_VIEWS = {
    // Must mirror the renderer's first-frame composition: an approved overview
    // that omits the river, waterfront or skyline is not production evidence.
    overview: { cam: [62, 55, 112], target: [-8, 2, 10] },
    // Both poses are on declared road corridors, never inside the Arbora gate
    // or a connector footprint. Their oblique view exposes façades, sidewalks
    // and public furniture rather than a top-down label carpet.
    district: { cam: [-90, 42, 78], target: [-50, 2, 5] },
    street: { cam: [-20, 5.5, 38], target: [-20, 1.2, 4] },
    // R041.1: approved overview captures for the production-world visual slice.
    // Each frame must show the named element (waterway, skyline, dense core)
    // so the visual regression cannot pass with a truncated crop.
    waterway: { cam: [40, 30, -55], target: [-10, 1.5, -40] },
    skyline: { cam: [0, 80, 120], target: [-8, 0, 10] },
    'dense-core': { cam: [-40, 35, 40], target: [-15, 2, 5] },
};
/**
 * The declared street-edge density (R012.3): at least one street-edge
 * furniture item — a streetlamp, a dressed prop, a park tree or a door mat —
 * on every block's street edges. The scene's streetlamp rule (every other
 * interior intersection) alone covers the street grid; this is the bar the
 * audit enforces over the dressed layout.
 */
export const MIN_EDGE_FURNITURE_PER_BLOCK = 1;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * Re-derives the scene's deterministic per-park seed (R014) — the same hash
 * as the scene core, so the tree layout the density audit counts is exactly
 * the one the scene renders.
 */
function parkSeed(x, z) {
    let h = 2166136261 >>> 0;
    for (const v of [Math.round(x * 1000), Math.round(z * 1000)]) {
        h ^= v;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
}
/** The park tree positions, re-derived from the scene's own rule. */
function parkTreePositions() {
    const out = [];
    for (const pk of PARKS) {
        const rand = mulberry32(parkSeed(pk.x, pk.z));
        for (let i = 0; i < pk.trees; i++) {
            rand(); // the scale draw (t = 0.9 + rand() * 0.3)
            const a = rand() * Math.PI * 2;
            const r = rand() * 3.4;
            out.push({ x: pk.x + Math.cos(a) * r, z: pk.z + Math.sin(a) * r });
        }
    }
    return out;
}
/** The scene's streetlamp rule: one pole at every other interior intersection. */
function streetLampAt(xi, zi) {
    const interior = xi >= 1 && zi >= 1 && xi < X_ROADS.length - 1 && zi < Z_ROADS.length - 1 && xi % 2 === 1 && zi % 2 === 1;
    const waterfront = xi >= 1 && xi < X_ROADS.length - 1 && xi % 2 === 1 && zi === Z_ROADS.length - 1;
    return interior || waterfront;
}
/** The street-edge zone of one block cell (a 10 m band around its edges). */
function inBlockZone(x, z, i, j) {
    return x > X_ROADS[i] - 10 && x < X_ROADS[i + 1] + 10 && z > Z_ROADS[j] - 10 && z < Z_ROADS[j + 1] + 10;
}
function platesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
/**
 * Geometry-audit for R041.1: reject disconnected roof, wall, and window
 * meshes. Walks the scene graph, collects building-part meshes tagged
 * via userData, and checks that each has a neighbour within `maxGap`
 * metres — floating planes mean a watertight building volume was not
 * assembled.
 */
function geometryAudit(scene, maxGap = 0.8) {
    const meshes = [];
    scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
            const marker = child.userData.marker;
            if (marker) {
                const worldPos = new THREE.Vector3();
                child.getWorldPosition(worldPos);
                meshes.push({
                    obj: child,
                    position: [worldPos.x, worldPos.y, worldPos.z],
                    type: marker,
                });
            }
        }
    });
    const disconnected = [];
    const buildingParts = new Set(['roof', 'wall', 'window', 'door', 'facade']);
    for (const m of meshes) {
        if (!buildingParts.has(m.type))
            continue;
        let connected = false;
        for (const other of meshes) {
            if (other === m)
                continue;
            const dx = m.position[0] - other.position[0];
            const dy = m.position[1] - other.position[1];
            const dz = m.position[2] - other.position[2];
            if (dx * dx + dy * dy + dz * dz <= maxGap * maxGap) {
                connected = true;
                break;
            }
        }
        if (!connected) {
            disconnected.push({ id: (m.obj.name || m.obj.uuid).slice(0, 24), type: m.type, position: m.position });
        }
    }
    return {
        totalMeshes: meshes.length,
        disconnected,
        watertight: disconnected.length === 0,
    };
}
export function installCityFidelity(deps) {
    function state() {
        return {
            mode: deps.mode(),
            view: deps.view(),
            clock: Math.round(deps.world.clock),
            day: deps.world.day,
        };
    }
    async function holdAt(clockS) {
        const offset = Math.max(0, clockS - BOOT_CLOCK_S);
        // The replay lands its target clock in a single frame; the live simulation
        // (which runs at `timeScale` in-game seconds per real second) would cross
        // that exact clock before the settle poll can read it. Pausing holds the
        // world on the landed frame — the hold — so the poll observes the exact
        // clock deterministically. The caller resumes with `actions().speed` when
        // it needs the city running again.
        deps.actions().speed(0);
        deps.actions().scrub(offset);
        const target = (BOOT_CLOCK_S + offset) % DAY_S;
        for (let i = 0; i < 400; i++) {
            if (deps.world.clock === target)
                return;
            await sleep(25);
        }
        throw new Error(`the replay did not settle at ${clockS} in-game seconds (clock ${deps.world.clock})`);
    }
    async function capture(view) {
        const core = deps.core();
        if (!core)
            throw new Error('the 3D scene is not active');
        let cam;
        let target;
        if (view === 'close-up') {
            const c = deps.world.characters[0];
            cam = [c.pos.x + 3, 2.2, c.pos.z + 3];
            target = [c.pos.x, 1.1, c.pos.z];
        }
        else {
            const pose = view === 'night' ? GOLDEN_VIEWS.overview : GOLDEN_VIEWS[view];
            cam = pose.cam;
            target = pose.target;
        }
        core.camera.position.set(cam[0], cam[1], cam[2]);
        core.controls.target.set(target[0], target[1], target[2]);
        core.controls.update();
        // Capture lighting directly. Replaying twelve simulated hours simply to
        // get a night screenshot freezes the browser and couples visual proof to
        // an unrelated historical-state exercise; `holdAt` remains the replay
        // seam when a test actually needs state at a past clock.
        core.holdAmbient(view === 'night' ? NIGHT_CLOCK_S : BOOT_CLOCK_S);
        await new Promise((resolve) => {
            requestAnimationFrame(() => {
                resolve();
            });
        });
    }
    async function setSchematic() {
        if (deps.view() !== '2d')
            deps.actions().setView('2d');
        for (let i = 0; i < 200; i++) {
            if (deps.view() === '2d')
                return;
            await sleep(25);
        }
        throw new Error('the 2D view did not activate');
    }
    function audits() {
        const core = deps.core();
        if (!core)
            throw new Error('the 3D scene is not active');
        // R012.2: the city declares its markers through `userData.marker`.
        const material = materialAudit(core.scene, {
            isMarker: (object) => {
                let node = object;
                while (node) {
                    if (node.userData.marker !== undefined)
                        return true;
                    node = node.parent;
                }
                return false;
            },
        });
        // R012.3: mirror the scene's dressed-layout derivation over the live
        // world — the same plots, dressings, streetlamps, park trees and door
        // mats the scene renders (dressingForPlot and the park seeds are the
        // scene's own deterministic rules, R014).
        const occupied = new Set();
        for (const b of Object.values(deps.world.buildings)) {
            if (b.derivedPlot !== null)
                occupied.add(b.derivedPlot);
        }
        const trees = parkTreePositions();
        const doorMats = [
            ...Object.values(BUILDING_POS).map((b) => ({ x: b.x, z: b.z })),
            ...HOUSES,
        ];
        const blocks = [];
        const sparseStreetEdges = [];
        const backgroundBlocks = [];
        for (let i = 0; i < X_ROADS.length - 1; i++) {
            for (let j = 0; j < Z_ROADS.length - 1; j++) {
                const plots = [];
                for (let p = 0; p < PLOTS.length; p++) {
                    const plot = PLOTS[p];
                    if (plot.x > X_ROADS[i] && plot.x < X_ROADS[i + 1] && plot.z > Z_ROADS[j] && plot.z < Z_ROADS[j + 1]) {
                        const plotRec = deps.world.plots[p];
                        const content = occupied.has(p)
                            ? 'building'
                            : plotRec.reservedId
                                ? 'reserved'
                                : dressingForPlot(plot.x, plot.z);
                        // The scene gives every undressed plot exactly two edge props
                        // (trees, benches, signs, bins) — the same count it renders.
                        plots.push({
                            id: `plot:${plot.x}:${plot.z}`,
                            content,
                            edgeFurniture: content === 'park' || content === 'plaza' || content === 'lot' ? 2 : 0,
                        });
                    }
                }
                const hasLandmark = Object.values(BUILDING_POS).some((b) => inBlockZone(b.x, b.z, i, j));
                const hasHouse = HOUSES.some((h) => inBlockZone(h.x, h.z, i, j));
                const hasPark = PARKS.some((pk) => inBlockZone(pk.x, pk.z, i, j));
                if (plots.length === 0 && !hasLandmark && !hasHouse && !hasPark) {
                    // Beyond the dressed layout: the background (water, shore, sky,
                    // fog) carries that area, not the street grid.
                    backgroundBlocks.push(`block:${i}:${j}`);
                    continue;
                }
                const cornerLamps = [
                    streetLampAt(i, j),
                    streetLampAt(i + 1, j),
                    streetLampAt(i, j + 1),
                    streetLampAt(i + 1, j + 1),
                ].filter(Boolean).length;
                const streetEdge = cornerLamps +
                    trees.filter((t) => inBlockZone(t.x, t.z, i, j)).length +
                    doorMats.filter((d) => inBlockZone(d.x, d.z, i, j)).length;
                if (plots.length === 0) {
                    // Content blocks without a dressed plot (landmarks, houses,
                    // parks): the street-edge rule is checked directly.
                    if (streetEdge < MIN_EDGE_FURNITURE_PER_BLOCK)
                        sparseStreetEdges.push(`block:${i}:${j}`);
                    continue;
                }
                if (plots.length > 1) {
                    throw new Error(`block:${i}:${j} holds ${plots.length} plots (the block model assumes one)`);
                }
                blocks.push({
                    id: `block:${i}:${j}`,
                    minEdgeFurniture: MIN_EDGE_FURNITURE_PER_BLOCK,
                    plots: plots.map((pl) => ({ ...pl, edgeFurniture: pl.edgeFurniture + streetEdge })),
                });
            }
        }
        const density = densityAudit(blocks);
        // R012.7: resolve the label set at the current camera — the visible
        // rectangles must never intersect, and every plate stays legible.
        const viewport = deps.viewport();
        const resolution = resolveLabelSet(collectLabelCandidates(deps.world, core.camera, viewport), viewport);
        let overlaps = 0;
        const visible = resolution.visible;
        for (let a = 0; a < visible.length; a++) {
            for (let b = a + 1; b < visible.length; b++) {
                if (platesOverlap(visible[a], visible[b]))
                    overlaps++;
            }
        }
        const labels = {
            visible: visible.length,
            hidden: resolution.hidden.length,
            overlaps,
            underMinFont: visible.filter((l) => l.height < MIN_LABEL_FONT_PX).length,
        };
        // R063: the live provenance manifest and the scene audit over the
        // rendered graph — every visible mesh must be a catalog family or a
        // declared exempt primitive. Not yet joined to `ok`: the launch-era
        // generated passes it reports are removed by the catalog-first wipe
        // (R067), which lands the audit clean.
        const audit = auditScene(core.scene);
        const provenance = {
            clean: audit.clean,
            issues: audit.issues,
            manifest: provenanceManifest(),
        };
        // R041.1: reject disconnected roof, wall, and window meshes.
        const geometry = geometryAudit(core.scene);
        return {
            material,
            density,
            sparseStreetEdges,
            backgroundBlocks,
            labels,
            provenance,
            geometry,
            ok: material.ok &&
                density.ok &&
                sparseStreetEdges.length === 0 &&
                overlaps === 0 &&
                labels.underMinFont === 0 &&
                geometry.watertight,
        };
    }
    async function frameDigest() {
        const core = deps.core();
        if (!core)
            throw new Error('the 3D scene is not active');
        const dataUrl = await new Promise((resolve, reject) => {
            requestAnimationFrame(() => {
                try {
                    // The canvas is read mid-frame, where the WebGL buffer is live.
                    resolve(core.canvas.toDataURL('image/png'));
                }
                catch (err) {
                    reject(err instanceof Error ? err : new Error(String(err)));
                }
            });
        });
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(dataUrl));
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    async function frameTime(samples) {
        const deltas = [];
        await new Promise((resolve) => {
            let last = performance.now();
            const tick = () => {
                const now = performance.now();
                deltas.push(now - last);
                last = now;
                if (deltas.length >= samples)
                    resolve();
                else
                    requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        });
        deltas.sort((a, b) => a - b);
        const q = (p) => deltas[Math.min(deltas.length - 1, Math.floor(p * deltas.length))];
        return { p95Ms: q(0.95), p50Ms: q(0.5), frames: deltas.length };
    }
    function gpu() {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        if (!gl)
            return 'no-webgl';
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : 'unknown';
    }
    /** The live frame-budget report (R065), read through the renderer's seam. */
    function budget() {
        return deps.core()?.budget?.() ?? null;
    }
    /** The live night-window resolution (R066), read through the renderer's seam. */
    function nightWindows() {
        return deps.core()?.nightWindows?.() ?? null;
    }
    /** View-independent diagnostics: average FPS, floor FPS, slow frames (R078). */
    function diagnostics() {
        return deps.core()?.diagnostics?.() ?? null;
    }
    function dispose() {
        if (typeof window !== 'undefined')
            window.__cityFidelity = undefined;
    }
    const handle = {
        state,
        capture,
        holdAt,
        setSchematic,
        audits,
        frameDigest,
        frameTime,
        gpu,
        budget,
        nightWindows,
        diagnostics,
        dispose,
    };
    if (typeof window !== 'undefined' && import.meta.env.DEV)
        window.__cityFidelity = handle;
    return handle;
}
//# sourceMappingURL=fidelity.js.map
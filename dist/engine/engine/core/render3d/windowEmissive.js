/**
 * @file windowEmissive.ts
 * @description The window-emissive resolver (CITY-WORLD-R066, in the
 * building layer): per-building window grids resolve lit or unlit from the
 * activity schedule (R050) at frame rate, and the kit facades carry
 * per-window emissive cells — one canvas texture per building, redrawn only
 * when the schedule slot, the occupancy or the live work changes. No new
 * objects or textures are ever created per frame, so the stable object and
 * texture count contract (R048.6.1) holds with every window live.
 *
 * R103: building occupancy state modulates window emissive intensity — vacant
 * buildings are dark, construction partially lit, mature buildings full, and
 * abandoned buildings dark again.
 */
// spec: CITY-WORLD-R066, CITY-WORLD-R103
import * as THREE from 'three';
import { floorOccupancy, gridHash, resolveWindows, occupancyAt } from '../activity';
/** The building functions the kit's district archetypes read as. */
export function buildingFunctionFor(archetype) {
    switch (archetype) {
        case 'gateway':
        case 'studio':
            return 'commercial';
        case 'datahall':
            return 'computing';
        case 'workshop':
        case 'storehouse':
        case 'docks':
            return 'industrial';
        default:
            return 'public';
    }
}
/**
 * Remap one kit building's window geometry onto its occupancy texture: the
 * texture's v axis is the floor index (one row per storey) and its u axis
 * the bay index (one column per facade bay). The kit's window panels all
 * live in the sheet's window row (unit v 0.5–0.9), so the storey is read
 * from the vertex height and the bay from the panel's u span.
 */
export function remapWindowUvForOccupancy(geometry, opts) {
    const uv = geometry.getAttribute('uv');
    const pos = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const { floors, floorH, baysX, baysZ, col } = opts;
    const colU0 = col * 0.25;
    const cols = Math.max(baysX, baysZ);
    for (let i = 0; i < uv.count; i++) {
        const y = pos.getY(i);
        // The storey a window vertex belongs to: a panel's top edge sits exactly
        // on the next storey's boundary, so the floor index resolves down.
        const floorIndex = Math.min(floors - 1, Math.max(0, Math.floor((y - 1e-4) / floorH)));
        const vUnit = (uv.getY(i) - 0.25) / 0.5; // 0..1 across the building band
        const localV = (vUnit - 0.5) / 0.4; // 0..1 within the window row
        uv.setY(i, (floorIndex + localV) / floors);
        const uUnit = (uv.getX(i) - colU0) / 0.25; // 0..1 across this facade
        // The kit's window panels are axis-aligned: the panel normal picks the
        // facade's bay axis (x on the ±z facades, z on the ±x facades).
        const onZFacade = Math.abs(normal.getZ(i)) >= Math.abs(normal.getX(i));
        const bays = onZFacade ? baysX : baysZ;
        const raw = uUnit * bays;
        const bay = Math.min(bays - 1, Math.floor(raw - 1e-6));
        uv.setX(i, (bay + (raw - bay)) / cols);
    }
    uv.needsUpdate = true;
}
/** The emissive multiplier for each occupancy state (R103). */
const OCCUPANCY_MULTIPLIER = {
    vacant: 0,
    construction: 0.3,
    new: 0.7,
    mature: 1.0,
    declining: 0.3,
    abandoned: 0.0,
};
/** Look up the occupancy-state emissive multiplier (R103). */
export function occupancyMultiplier(state) {
    return OCCUPANCY_MULTIPLIER[state ?? 'mature'] ?? 1.0;
}
/**
 * One building's window-emissive state: a `cols × floors` occupancy canvas
 * in the encoding table's lit colour, resolved from the schedule (R050)
 * and the live in-flight work. Redraws are gated on change, so a building
 * at rest costs nothing per frame.
 */
export function createWindowEmissive(opts) {
    const { seed, fn, floors, cols, color, occupancyState } = opts;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, cols);
    canvas.height = Math.max(1, floors);
    const g = canvas.getContext('2d');
    if (!g)
        throw new Error('2D canvas context unavailable');
    const litHex = `#${color.toString(16).padStart(6, '0')}`;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    let lastKey;
    let anyLit = false;
    let perFloor = [];
    let fingerprint = 0;
    let occupancy = 0;
    let occState = occupancyState ?? 'mature';
    let occMult = OCCUPANCY_MULTIPLIER[occState] ?? 1.0;
    /** Mutable: set by the caller each frame so the emissive follows the model. */
    let dirty = true;
    return {
        floors,
        cols,
        fn,
        texture,
        /**
         * Update the emissive from the schedule + live work.  Also re-reads the
         * occupancy state from the caller so R103 stays in sync with the model.
         * Pass a falsy clock to skip texture work — only the occupancy flag is
         * checked.  Returns true when the texture was redrawn.
         */
        update(clockS, inFlightCalls) {
            // R103: re-read occupancy state each call so the emissive follows
            // model transitions (mature → declining → abandoned).
            if (dirty) {
                occMult = OCCUPANCY_MULTIPLIER[occState] ?? 1.0;
                dirty = false;
            }
            if (clockS === undefined)
                return false;
            const occ = occupancyAt(fn, clockS);
            // Occupancy is reported in 5% steps: the grid only redraws when a step,
            // a schedule slot or the work count actually changes.
            const key = `${Math.round(occ * 20)}:${Math.floor(clockS / 1800)}:${inFlightCalls}`;
            if (key === lastKey)
                return false;
            lastKey = key;
            const grid = resolveWindows(seed, fn, floors, cols, clockS, inFlightCalls);
            g.fillStyle = '#000';
            g.fillRect(0, 0, canvas.width, canvas.height);
            g.fillStyle = litHex;
            for (let f = 0; f < floors; f++) {
                for (let b = 0; b < cols; b++) {
                    // Texture v grows upward; the grid is floor-major from the ground.
                    if (grid[f * cols + b])
                        g.fillRect(b, canvas.height - 1 - f, 1, 1);
                }
            }
            texture.needsUpdate = true;
            anyLit = grid.some((cell) => cell === 1);
            perFloor = floorOccupancy(grid, floors, cols);
            // R103: modulate per-floor lit fraction by occupancy state multiplier.
            for (let i = 0; i < perFloor.length; i++) {
                perFloor[i] *= occMult;
            }
            fingerprint = gridHash(grid);
            occupancy = occ;
            return true;
        },
        /**
         * Set the building's occupancy state so the emissive follows the model
         * (R103).  Must be called each frame before `update`.
         */
        setOccupancyState(state) {
            if (state === occState)
                return;
            occState = state ?? 'mature';
            occMult = OCCUPANCY_MULTIPLIER[occState] ?? 1.0;
            dirty = true;
        },
        dispose() {
            texture.dispose();
        },
        // Getters required by the WindowEmissiveHandle interface.
        get anyLit() {
            return anyLit;
        },
        get perFloor() {
            return perFloor;
        },
        get fingerprint() {
            return fingerprint;
        },
        get occupancy() {
            return occupancy;
        },
        get occupancyState() {
            return occState;
        },
    };
}
//# sourceMappingURL=windowEmissive.js.map
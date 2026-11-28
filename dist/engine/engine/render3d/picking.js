/**
 * Ray picking — character and building selection, camera focus, and
 * inspector data population.
 *
 * The picking system casts a ray from the camera through the mouse position
 * and tests against all interactive meshes.  The closest hit is reported
 * back to the UI layer.
 *
 * Three.js is a peer dependency; type-only imports at module level.
 */
// ---------------------------------------------------------------------------
// Picking state
// ---------------------------------------------------------------------------
const pickTargets = [];
let selectedHit = null;
let hoveredHit = null;
/**
 * Register an interactive object for picking.
 * Called by the renderer for each building, character, road segment, etc.
 */
export function registerPickTarget(uuid, worldId, kind, bounds, priority = 10) {
    pickTargets.push({ uuid, worldId, kind, bounds, priority });
}
/**
 * Clear all pick targets (called on scene rebuild).
 */
export function clearPickTargets() {
    pickTargets.length = 0;
    selectedHit = null;
    hoveredHit = null;
}
// ---------------------------------------------------------------------------
// Ray casting (interface to Three.js)
// ---------------------------------------------------------------------------
/**
 * Cast a picking ray from the camera through the given normalized
 * device coordinates (NDC: -1..+1).
 *
 * Returns the closest intersecting pick target.  The actual raycasting
 * delegates to THREE.Raycaster when available.
 *
 * This is a type-safe interface — the Three.js implementation is
 * performed inside the scene module where THREE is available.
 */
export function pickAt(ndcX, ndcY, _camera, // Three.js PerspectiveCamera (type-only)
targets) {
    // The actual ray intersection is done in the scene module.
    // This function serves as the API entry point for the engine.
    // Returns a no-pick result — the caller (scene module) fills in
    // the actual hit from THREE.Raycaster.
    return {
        kind: null,
        id: null,
        point: { x: 0, y: 0, z: 0 },
        distance: Infinity,
    };
}
/**
 * Cast a picking ray using the current mouse position on the canvas.
 * Converts screen coordinates to NDC.
 */
export function pickAtCanvas(canvasX, canvasY, canvasWidth, canvasHeight, camera, targets) {
    const ndcX = (canvasX / canvasWidth) * 2 - 1;
    const ndcY = -(canvasY / canvasHeight) * 2 + 1;
    return pickAt(ndcX, ndcY, camera, targets);
}
// ---------------------------------------------------------------------------
// Selection handling
// ---------------------------------------------------------------------------
/**
 * Process a pick result: select the object and prepare inspector data.
 */
export function selectFromPick(result, world, onSelected) {
    if (!result.kind || !result.id) {
        selectedHit = result;
        onSelected(null);
        return { entity: null, result };
    }
    selectedHit = result;
    onSelected({ kind: result.kind, id: result.id });
    // Resolve entity
    const entity = resolveEntity(result, world);
    return { entity, result };
}
/**
 * Resolve a world entity from a pick result.
 */
function resolveEntity(result, world) {
    if (!result.id)
        return null;
    if (result.kind === "building") {
        return world.buildings[result.id] ?? null;
    }
    if (result.kind === "character") {
        return world.characters.find(c => c.id === result.id) ?? null;
    }
    return null;
}
/**
 * Focus the camera on a world position.
 * Returns a camera transform that smoothly moves toward the target.
 */
export function computeFocusTransform(targetX, targetZ, currentPos, targetDistance = 20, targetHeight = 15) {
    return {
        x: targetX + targetDistance * 0.5,
        y: Math.max(5, currentPos.y + (targetHeight - currentPos.y) * 0.3),
        z: targetZ + targetDistance * 0.5,
        lookX: targetX,
        lookY: 0,
        lookZ: targetZ,
    };
}
/**
 * Get inspector data for the currently selected hit.
 */
export function getInspectorData(world) {
    if (!selectedHit?.kind || !selectedHit.id)
        return null;
    if (selectedHit.kind === "building") {
        const b = world.buildings[selectedHit.id];
        if (!b)
            return null;
        return {
            type: "building",
            id: b.id,
            title: b.name,
            body: [
                `Role: ${b.role || "Unknown"}`,
                `Category: ${b.category}`,
                `Online: ${b.online ? "Yes" : "No"}`,
                `Visits: ${b.visits}`,
                `Fresh: ${Math.round(b.fresh)}s`,
                b.repo ? `Repo: ${b.repo}` : undefined,
                b.live ? `Live connector` : undefined,
                ...(b.tools?.length ? [`Tools: ${b.tools.join(", ")}`] : []),
                ...(b.rooms?.length ? [`Rooms: ${b.rooms.join(", ")}`] : []),
            ].filter(Boolean).join("\n"),
            color: "#" + b.color.toString(16).padStart(6, "0"),
        };
    }
    if (selectedHit.kind === "character") {
        const ch = world.characters.find(c => c.id === selectedHit.id);
        if (!ch)
            return null;
        return {
            type: "character",
            id: ch.id,
            title: ch.name,
            body: [
                `Role: ${ch.role || "Agent"}`,
                `Kind: ${ch.kind}`,
                `State: ${ch.state}`,
                `Mood: ${ch.mood}`,
                `Context: ${Math.round(ch.context)}%`,
                `Visible: ${ch.visible}`,
                ch.task ? `Task: ${ch.task.tool}` : undefined,
                `Events: ${ch.events.length}`,
            ].filter(Boolean).join("\n"),
            color: `hsl(${ch.hue * 360}, 70%, 55%)`,
        };
    }
    return null;
}
/**
 * Get currently selected hit info for the UI.
 */
export function getSelectedHit() {
    return selectedHit;
}
/**
 * Update hover state (called on mouse move, does not commit selection).
 */
export function updateHover(result) {
    hoveredHit = result.kind ? result : null;
}
/**
 * Clear selection (e.g. on right-click or Escape).
 */
export function clearSelection() {
    selectedHit = null;
}
// ---------------------------------------------------------------------------
// Hit-box helpers (for non-mesh picking, e.g. 2D fallback)
// ---------------------------------------------------------------------------
/**
 * Test whether a 2D point falls within an axis-aligned bounding box.
 * Used by the 2D canvas fallback renderer.
 */
export function pointInBounds(px, py, bounds) {
    return px >= bounds.minX && px <= bounds.maxX && py >= bounds.minY && py <= bounds.maxY;
}
/**
 * Convert world coordinates to 2D canvas coordinates given a scale and offset.
 */
export function worldToCanvas(wx, wz, scale, offsetX, offsetY) {
    return {
        x: offsetX + (wx + 70) * scale,
        y: offsetY + (wz + 35) * scale,
    };
}
/**
 * Compute the hit-box for a character (circle) in canvas coords.
 */
export function characterHitBox(cx, cz, radius, scale, offsetX, offsetY) {
    const scx = offsetX + (cx + 70) * scale;
    const scz = offsetY + (cz + 35) * scale;
    return {
        minX: scx - radius,
        maxX: scx + radius,
        minY: scz - radius,
        maxY: scz + radius,
    };
}
/**
 * Compute the hit-box for a building (rectangle) in canvas coords.
 */
export function buildingHitBox(bx, bz, bw, bd, scale, offsetX, offsetY) {
    const hw = bw / 2, hd = bd / 2;
    return {
        minX: offsetX + (bx - hw + 70) * scale,
        maxX: offsetX + (bx + hw + 70) * scale,
        minY: offsetY + (bz - hd + 35) * scale,
        maxY: offsetY + (bz + hd + 35) * scale,
    };
}
//# sourceMappingURL=picking.js.map
/**
 * @file editLayer.ts
 * @description The user edit layer over the derived city (CITY-WORLD-R040,
 * constitution R-G4). The derived layout is the default. Edits are a
 * persistent layer: regrowth respects every pin and grows only around it,
 * and any area resets to its derived form. The layer is a document the
 * served write seam stores (R032, R021); it is never browser-local state.
 */
import { cellKey, deriveCity } from './growth';
export const EDIT_LAYER_VERSION = 1;
export function emptyEditLayer() {
    return { version: EDIT_LAYER_VERSION, pins: [], roads: [], decor: [], terrain: [], zones: [] };
}
export function inArea(c, a) {
    return (c.x >= Math.min(a.x0, a.x1) &&
        c.x <= Math.max(a.x0, a.x1) &&
        c.z >= Math.min(a.z0, a.z1) &&
        c.z <= Math.max(a.z0, a.z1));
}
/** The refusal reasons, in operator-facing wording. */
export const PIN_REFUSAL = {
    occupied: 'That cell is already taken by another pinned item.',
    unknown: 'That building is not part of the city.',
};
/** Validate adding one building pin against the current layer. */
export function validatePin(layer, pin, knownIds) {
    if (!knownIds.has(pin.id))
        return { ok: false, reason: PIN_REFUSAL.unknown };
    const k = cellKey(pin.cell);
    const clash = layer.pins.some((p) => p.id !== pin.id && cellKey(p.cell) === k) || layer.decor.some((d) => cellKey(d.cell) === k);
    return clash ? { ok: false, reason: PIN_REFUSAL.occupied } : { ok: true };
}
/** Add or replace a pin; a refused pin returns the layer unchanged and the reason. */
export function pinBuilding(layer, pin, knownIds) {
    const v = validatePin(layer, pin, knownIds);
    if (!v.ok)
        return { layer, ...v };
    return { layer: { ...layer, pins: [...layer.pins.filter((p) => p.id !== pin.id), pin] }, ok: true };
}
/** Overlay the layer on a derived city. Pure. */
export function applyEditLayer(city, layer) {
    const pins = new Map(layer.pins.map((p) => [p.id, p]));
    const removed = new Set(layer.roads.filter((r) => r.kind === 'remove').map((r) => r.id));
    const buildings = city.buildings.map((b) => {
        const p = pins.get(b.id);
        if (!p)
            return { ...b, pinned: false, rotation: 0 };
        return {
            ...b,
            cell: p.cell,
            archetype: p.family
                ? { ...b.archetype, family: p.family }
                : b.archetype,
            pinned: true,
            rotation: p.rotation ?? 0,
        };
    });
    const roads = [
        ...city.roads.filter((r) => !removed.has(r.id)).map((r) => ({ ...r, drawn: false })),
        ...layer.roads
            .filter((r) => r.kind === 'add' && r.from && r.to)
            .map((r) => ({
            id: r.id,
            from: r.from,
            to: r.to,
            cls: 'lane',
            lanes: 1,
            access: false,
            drawn: true,
        })),
    ];
    return { ...city, buildings, roads, decor: layer.decor, terrain: layer.terrain };
}
/**
 * Regrow the city from the facts and the seed around the layer: pinned
 * buildings and decor are fixed first, so growth fills only the cells
 * around them and never overwrites one (R040).
 */
export function regrow(facts, seed, layer) {
    const reserved = new Map(layer.pins.map((p) => [p.id, p.cell]));
    const blocked = new Set(layer.decor.map((d) => cellKey(d.cell)));
    return applyEditLayer(deriveCity(facts, seed, { reserved, blocked }), layer);
}
/** Reset an area to its derived form: drop every edit whose cell lies in the area. */
export function resetArea(layer, area, derived) {
    const inAreaIds = new Set((derived?.buildings ?? []).filter((b) => inArea(b.cell, area)).map((b) => b.id));
    return {
        ...layer,
        pins: layer.pins.filter((p) => !inArea(p.cell, area) && !inAreaIds.has(p.id)),
        decor: layer.decor.filter((d) => !inArea(d.cell, area)),
        terrain: layer.terrain.filter((t) => !inArea(t.cell, area)),
    };
}
// ===========================================================================
// R112: Plot zone editing
// ===========================================================================
/** Set zone on a plot (R112). */
export function setPlotZone(layer, plotIndex, zone) {
    const existing = layer.zones.findIndex((z) => z.plotIndex === plotIndex);
    if (existing >= 0) {
        const updated = [...layer.zones];
        updated[existing] = { plotIndex, zone };
        return { ...layer, zones: updated };
    }
    return { ...layer, zones: [...layer.zones, { plotIndex, zone }] };
}
/** Clear zone on a plot (R112, undo). */
export function clearPlotZone(layer, plotIndex) {
    return { ...layer, zones: layer.zones.filter((z) => z.plotIndex !== plotIndex) };
}
/** Get zone for a plot. */
export function getPlotZone(layer, plotIndex) {
    const z = layer.zones.find((z) => z.plotIndex === plotIndex);
    return z?.zone;
}
//# sourceMappingURL=editLayer.js.map
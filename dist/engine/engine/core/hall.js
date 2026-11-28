/** Records one shelf holds. */
export const RECORDS_PER_SHELF = 10;
/** Shelves one wing floor holds before a floor is added. */
export const SHELVES_PER_FLOOR = 8;
/** The highest hall a single wing grows before it needs a neighbouring building. */
export const MAX_FLOORS = 12;
/** Derive the hall from the record counts. Wings follow modality name order, so the result is stable. */
export function hallFor(records) {
    const wings = [...records]
        .sort((a, b) => (a.modality < b.modality ? -1 : a.modality > b.modality ? 1 : 0))
        .map((r) => {
        const shelves = Math.ceil(Math.max(0, r.count) / RECORDS_PER_SHELF);
        const floors = Math.min(MAX_FLOORS, Math.max(1, Math.ceil(shelves / SHELVES_PER_FLOOR)));
        return { modality: r.modality, records: r.count, shelves, floors };
    });
    return {
        wings,
        shelves: wings.reduce((s, w) => s + w.shelves, 0),
        floors: wings.reduce((m, w) => Math.max(m, w.floors), 0),
    };
}
/**
 * A recall sends a clerk into the stacks and back: entrance, catalogue,
 * the wing's shelf, then back to the entrance. The shelf is a pure function
 * of the record index, so the same recall always walks the same path.
 */
export function planRecall(hall, modality, recordIndex) {
    const wing = hall.wings.find((w) => w.modality === modality);
    if (!wing)
        return [{ at: 'entrance' }, { at: 'catalogue' }, { at: 'entrance' }];
    const shelf = Math.min(wing.shelves - 1, Math.floor(recordIndex / RECORDS_PER_SHELF));
    return [
        { at: 'entrance' },
        { at: 'catalogue' },
        { at: 'stacks', wing: modality, shelf: Math.max(0, shelf) },
        { at: 'entrance' },
    ];
}
//# sourceMappingURL=hall.js.map
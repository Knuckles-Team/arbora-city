/**
 * @file catalog.ts
 * @description The versioned kit catalog at runtime (CITY-KIT-R007,
 * consumed by the catalog renderer of CITY-WORLD-R067): the startup
 * verify fetches catalog.json once and installs the pinned-path → family
 * map, so every placed model can carry its catalog family id and source
 * stage as provenance without a render-time fetch. Catalog integrity
 * (catalog, lock and disk in sync at the full family count) is gated by
 * catalog.test.ts.
 */
let byFile = new Map();
/** Install the catalog entries (the startup verify fetches catalog.json). */
export function setCatalog(entries) {
    byFile = new Map(entries.map((e) => [`city-assets/${e.file}`, { id: e.id, source: e.source }]));
}
/** The catalog family a pinned kit path belongs to; null for non-kit pins. */
export function catalogFamily(path) {
    return byFile.get(path) ?? null;
}
/** The installed family count (the debug surface and tests read it). */
export function catalogFamilyCount() {
    return byFile.size;
}
/** Test seam. */
export function clearCatalog() {
    byFile = new Map();
}
//# sourceMappingURL=catalog.js.map
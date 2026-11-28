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
/** One catalog family's provenance identity. */
export interface CatalogFamily {
    /** The catalog family id (e.g. `building.skyscraper-slab`). */
    id: string;
    /** The asset-pipeline stage that authored the family. */
    source: string;
}
/** The entry shape of catalog.json (the fields provenance records). */
export interface CatalogEntry {
    file: string;
    id: string;
    source: string;
}
/** Install the catalog entries (the startup verify fetches catalog.json). */
export declare function setCatalog(entries: CatalogEntry[]): void;
/** The catalog family a pinned kit path belongs to; null for non-kit pins. */
export declare function catalogFamily(path: string): CatalogFamily | null;
/** The installed family count (the debug surface and tests read it). */
export declare function catalogFamilyCount(): number;
/** Test seam. */
export declare function clearCatalog(): void;
//# sourceMappingURL=catalog.d.ts.map
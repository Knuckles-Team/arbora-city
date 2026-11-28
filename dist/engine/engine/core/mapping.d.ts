/**
 * @file mapping.ts
 * @description The mapping registry: graph class to city archetype
 * (CITY-MAPPING-R001, constitution R-G1). The registry is data. No branch
 * names a class, a user, a business, a product or a connector, so a new
 * connector or business grows the city with no code change.
 */
/** The forms a graph fact can take in the city. */
export type PlaceForm = 'district' | 'block' | 'building' | 'citizen' | 'workshop' | 'hall' | 'archive' | 'exchange' | 'postoffice' | 'lot';
/** One registry entry. `scale` orders forms: a district holds blocks, a block holds buildings. */
export interface Archetype {
    form: PlaceForm;
    /** The generator archetype family (matches the layout archetype vocabulary). */
    family: 'gateway' | 'datahall' | 'workshop' | 'storehouse' | 'studio' | 'docks';
    /** True when the place is a container whose children are floors, rooms or buildings. */
    container: boolean;
}
/** The one declared registry: ontology class to archetype. */
export declare const ARCHETYPE_REGISTRY: Readonly<Record<string, Archetype>>;
/** The honest fallback for a class the registry does not know. */
export declare const GENERIC_LOT: Archetype;
/** Look up a class; an unknown class is a generic lot, never an invented archetype. */
export declare function archetypeFor(cls: string): Archetype;
/** True when the registry has an entry for the class. */
export declare function isMapped(cls: string): boolean;
//# sourceMappingURL=mapping.d.ts.map
/**
 * @file hall.ts
 * @description The Hall of Records growth rule (CITY-WORLD-R038).
 * Memory is a building. New memories add shelves, then wings, then floors,
 * by declared constants. Each modality gets its own wing. The hall reads
 * counts only, never memory content (R017).
 */
import type { RecordCount } from './graphFacts';
/** Records one shelf holds. */
export declare const RECORDS_PER_SHELF = 10;
/** Shelves one wing floor holds before a floor is added. */
export declare const SHELVES_PER_FLOOR = 8;
/** The highest hall a single wing grows before it needs a neighbouring building. */
export declare const MAX_FLOORS = 12;
export interface Wing {
    modality: string;
    records: number;
    shelves: number;
    floors: number;
}
export interface Hall {
    wings: Wing[];
    /** Total shelves across wings. */
    shelves: number;
    /** The tallest wing: the building height in floors. */
    floors: number;
}
/** Derive the hall from the record counts. Wings follow modality name order, so the result is stable. */
export declare function hallFor(records: RecordCount[]): Hall;
export interface RecallStep {
    at: 'entrance' | 'stacks' | 'catalogue';
    wing?: string;
    shelf?: number;
}
/**
 * A recall sends a clerk into the stacks and back: entrance, catalogue,
 * the wing's shelf, then back to the entrance. The shelf is a pure function
 * of the record index, so the same recall always walks the same path.
 */
export declare function planRecall(hall: Hall, modality: string, recordIndex: number): RecallStep[];
//# sourceMappingURL=hall.d.ts.map
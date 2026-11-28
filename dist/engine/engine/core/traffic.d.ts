/**
 * @file traffic.ts
 * @description Activity becomes traffic (CITY-MAPPING-R002.7). Runs, tool
 * calls and tasks are vehicles and pedestrians on the derived roads, so
 * density shows throughput. Health shows as signals on the building:
 * lit windows and smoke for normal operation, fire and siren for failure,
 * scaffolding while a deploy or migration runs. Each moving element carries
 * the provenance of the event that spawned it; simulated traffic is never
 * shown as live (R010).
 */
import type { DerivedCity } from './growth';
import type { CityEvent, EventProvenance } from './events';
/** The most moving elements one road carries at once. */
export declare const MAX_PER_ROAD = 8;
export type Signal = 'windows' | 'smoke' | 'fire' | 'siren' | 'scaffold';
export interface Mover {
    id: string;
    roadId: string;
    kind: 'vehicle' | 'pedestrian';
    provenance: EventProvenance;
}
export interface Traffic {
    movers: Mover[];
    signals: Map<string, Signal[]>;
    /** Movers dropped by the per-road bound. */
    dropped: number;
}
/** Derive the traffic and the health signals from the recent events over the derived roads. */
export declare function trafficFrom(city: DerivedCity, events: CityEvent[]): Traffic;
//# sourceMappingURL=traffic.d.ts.map
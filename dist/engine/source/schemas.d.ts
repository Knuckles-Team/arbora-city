/**
 * @file schemas.ts
 * @description Zod schemas for every City host response (`/api/apps/city/*`)
 * and the pinned-asset lockfile. The host answers the strict normalized fleet
 * shape (OVERSTORY-CITY-R003/R017); the browser never sees anything else.
 */
import { z } from 'zod';
export declare const PACK_STATUSES: readonly ['served', 'registered_unpublished'];
export declare const fleetServerSchema: any;
export declare const cityFleetSchema: any;
export declare const cityStatusSchema: any;
/** Quarter-turn rotations the layout edit accepts. */
export declare const LAYOUT_ROTATIONS: readonly [0, 90, 180, 270];
/** The district archetypes the layout edit accepts (the generator's vocabulary). */
export declare const LAYOUT_ARCHETYPES: readonly ['gateway', 'datahall', 'workshop', 'storehouse', 'studio', 'docks'];
/**
 * The stored layout override document (R032): the final-state delta over the
 * derived layout — building moves and rotations, road segments added or
 * removed, district styles. The browser-side twin of the host's strict
 * whitelist; both refuse anything outside these bounds.
 */
export declare const layoutDocSchema: any;
/** The served layout read (GET /layout): the stored doc with its capture stamp. */
export declare const cityLayoutSchema: any;
/** The served layout write ack (PUT /layout): the stored doc after the write. */
export declare const layoutSavedSchema: any;
export type LayoutDoc = z.infer<typeof layoutDocSchema>;
export type CityLayout = z.infer<typeof cityLayoutSchema>;
export type LayoutSaved = z.infer<typeof layoutSavedSchema>;
/**
 * A Medulla-persisted layout document with version tracking, deterministic
 * serialization fields and world-level metadata. The browser-side twin of
 * the host's layout document — same bounds, same version.
 */
export declare const medullaLayoutDocSchema: any;
/**
 * A published layout — the layout document plus the Arbora-world metadata
 * that turns a local save into a world-change event (R021).
 */
export declare const publishedLayoutSchema: any;
/** A layout change event fired by the Medulla client (R021). */
export declare const layoutEventSchema: any;
/** A Medulla layout key (tenant-scoped KV). */
export declare const medullaLayoutKeySchema: any;
/** A Medulla layout document (with world-level metadata). */
export type MedullaLayoutDoc = z.infer<typeof medullaLayoutDocSchema>;
/** A published layout (with Arbora-world metadata, R021). */
export type PublishedLayoutIn = z.infer<typeof publishedLayoutSchema>;
/** A layout change event (R021). */
export type LayoutEvent = z.infer<typeof layoutEventSchema>;
/** A Medulla layout key (R021). */
export type MedullaLayoutKey = z.infer<typeof medullaLayoutKeySchema>;
export declare const assetsLockPinSchema: any;
export declare const assetsLockSchema: any;
/** One kit family in the versioned catalog (catalog.json, R048.1/R063). */
export declare const catalogEntrySchema: any;
/** The runtime fields of catalog.json the provenance registry consumes. */
export declare const catalogSchema: any;
export type FleetServer = z.infer<typeof fleetServerSchema>;
export type CityFleet = z.infer<typeof cityFleetSchema>;
export type CityStatus = z.infer<typeof cityStatusSchema>;
export type AssetsLockPin = z.infer<typeof assetsLockPinSchema>;
export type AssetsLock = z.infer<typeof assetsLockSchema>;
export type CatalogEntry = z.infer<typeof catalogEntrySchema>;
export type Catalog = z.infer<typeof catalogSchema>;
//# sourceMappingURL=schemas.d.ts.map
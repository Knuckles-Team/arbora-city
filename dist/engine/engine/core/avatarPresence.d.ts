import type { AvatarPresenceManager, PresenceUpdate } from './types';
/** The injected sources the manager reads time and the network through. */
export interface PresenceOptions {
    /** Milliseconds on a monotonic clock. Defaults to the page's performance clock. */
    now?: () => number;
    /** The injected request function; without one every request rejects. */
    fetchImpl?: typeof fetch;
}
/**
 * A simple zone assignment: the avatar's (x, z) maps to the nearest
 * named district using coarse grid zones (the renderer can refine this).
 */
export declare function assignZone(x: number, z: number): string;
/**
 * Create an avatar presence manager.  In sandbox mode, a synthetic other
 * visitor is spawned so the presence layer can be tested without auth.
 */
export declare function createAvatarPresenceManager(options?: PresenceOptions): AvatarPresenceManager;
/** Update avatar position and zone from camera position. */
export declare function syncAvatarPosition(manager: AvatarPresenceManager | null, camX: number, camZ: number, nowMs?: number): void;
/**
 * Populate world.avatars so both renderers can draw avatars on top of
 * the sim layer.
 */
export declare function syncAvatarsToWorld(manager: AvatarPresenceManager | null, nowMs?: number): void;
/** Re-export for tests. */
export type { PresenceUpdate };
//# sourceMappingURL=avatarPresence.d.ts.map
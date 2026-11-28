/** Where the shipped assets are served from; a pin path drops its first segment under it. */
export declare let ASSETS_BASE: string;
/** Point the engine at the host's kit directory (no trailing slash). */
export declare function setAssetsBase(base: string): void;
/** Read one JSON document under the kit directory through the pin fetcher. */
export declare function readAssetJson(relative: string): Promise<unknown>;
/** Reads the bytes behind one URL; the default goes through three's loader, never a direct network call. */
export type PinFetcher = (url: string) => Promise<ArrayBuffer>;
/** Replace how pinned bytes are read (a host with its own asset store, or a test). */
export declare function setPinFetcher(fetcher: PinFetcher): void;
/** What the lockfile promises about one pinned file. */
export interface PinExpectation {
    bytes: number;
    sha256: string;
}
/**
 * Fetch one pin, verify byte count and SHA-256 against the lockfile, and pin
 * the verified bytes so the renderer reuses them (one fetch per pin,
 * CITY-KIT-R007). One retry; a second failure emits `asset.failed`.
 */
export declare function verifyPin(path: string, expected: PinExpectation): Promise<boolean>;
/** Record a pin the lockfile lists but the page does not need yet. Nothing is fetched. */
export declare function registerLazyPin(path: string, expected: PinExpectation): void;
/** The lazy pins not yet verified (for the page's status and tests). */
export declare function lazyPinPaths(): string[];
/**
 * The verified bytes of a pin: the startup cache, or, for a registered lazy
 * pin, a fetch and verification made now because the renderer asked. An
 * unknown or failing pin answers null; there is no unverified fallback.
 */
export declare function ensurePinned(path: string): Promise<ArrayBuffer | null>;
export declare function pinBytes(path: string, buf: ArrayBuffer): void;
export declare function pinnedBytes(path: string): ArrayBuffer | null;
/** Test seam. */
export declare function clearPins(): void;
//# sourceMappingURL=assets.d.ts.map
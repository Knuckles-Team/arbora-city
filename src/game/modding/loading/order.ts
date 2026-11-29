// GAME-MODDING-LOADING-R003 — Mod load ordering

import type { ModManifest } from './discover.js';

export interface LoadOrder {
  /** Ordered list of mods to load */
  mods: ModManifest[];
  /** Parallel groups: mods that can be loaded concurrently */
  groups: ModManifest[][];
}

/**
 * Converts a topologically-sorted list into parallel load groups.
 * Mods with no dependencies can load concurrently.
 * <GAME-MODDING-LOADING-R003>
 */
export function buildLoadOrder(
  sortedMods: ModManifest[],
): LoadOrder {
  const modMap = new Map<string, ModManifest>();
  for (const mod of sortedMods) {
    modMap.set(mod.id, mod);
  }

  const loaded = new Set<string>();
  const groups: ModManifest[][] = [];
  let remaining = sortedMods.length;

  while (remaining > 0) {
    const group: ModManifest[] = [];

    for (const mod of sortedMods) {
      if (loaded.has(mod.id)) continue;

      // Check if all dependencies are loaded
      const depsLoaded = mod.dependencies.every((dep) => loaded.has(dep));
      if (depsLoaded) {
        group.push(mod);
      }
    }

    if (group.length === 0) break; // No progress — shouldn't happen if sorted correctly

    for (const mod of group) {
      loaded.add(mod.id);
    }

    groups.push(group);
    remaining -= group.length;
  }

  return { mods: sortedMods, groups };
}

/**
 * Gets the load position of a mod.
 * Returns the 0-based index or -1 if not found.
 * <GAME-MODDING-LOADING-R003>
 */
export function getLoadIndex(mods: ModManifest[], modId: string): number {
  return mods.findIndex((m) => m.id === modId);
}

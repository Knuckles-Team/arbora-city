// GAME-MODDING-LOADING-R002 — Mod dependency resolution

import type { ModManifest } from './discover.js';

/** Resolution error when dependencies cannot be satisfied */
export interface ResolutionError {
  modId: string;
  missing: string[];
  versionConflict: VersionConflict[];
}

export interface VersionConflict {
  requiredBy: string;
  requiredVersion: string;
  providedVersion: string;
}

/**
 * Resolves dependencies for a list of discovered mods.
 * Performs topological sort to determine load order.
 * Returns an error if any dependency is missing or has a version conflict.
 * <GAME-MODDING-LOADING-R002>
 */
export function resolveDependencies(
  mods: ModManifest[],
): ModManifest[] | ResolutionError {
  const modMap = new Map<string, ModManifest>();
  for (const mod of mods) {
    modMap.set(mod.id, mod);
  }

  const resolved = new Set<string>();
  const order: ModManifest[] = [];
  const visiting = new Set<string>();

  for (const mod of mods) {
    if (!resolved.has(mod.id)) {
      const result = visit(mod, modMap, resolved, visiting, order);
      if (result) return result;
    }
  }

  return order;
}

/**
 * DFS visit for cycle detection and topological ordering.
 * <GAME-MODDING-LOADING-R002>
 */
function visit(
  mod: ModManifest,
  modMap: Map<string, ModManifest>,
  resolved: Set<string>,
  visiting: Set<string>,
  order: ModManifest[],
): ResolutionError | null {
  if (resolved.has(mod.id)) return null;
  if (visiting.has(mod.id)) {
    // Circular dependency detected
    return { modId: mod.id, missing: [], versionConflict: [] };
  }

  visiting.add(mod.id);

  for (const depId of mod.dependencies) {
    const dep = modMap.get(depId);
    if (!dep) {
      return { modId: mod.id, missing: [depId], versionConflict: [] };
    }
    // Basic version check
    if (!checkVersion(dep.version, dep.gameVersion)) {
      return {
        modId: mod.id,
        missing: [],
        versionConflict: [
          {
            requiredBy: dep.id,
            requiredVersion: dep.gameVersion,
            providedVersion: dep.version,
          },
        ],
      };
    }
    const err = visit(dep, modMap, resolved, visiting, order);
    if (err) return err;
  }

  visiting.delete(mod.id);
  resolved.add(mod.id);
  order.push(mod);
  return null;
}

/**
 * Simple semver-compatible version check.
 * Supports >= prefix.
 * <GAME-MODDING-LOADING-R003>
 */
function checkVersion(provided: string, required: string): boolean {
  // Support ">=X.Y.Z" syntax
  if (required.startsWith('>=')) {
    const minVersion = required.slice(2);
    return compareVersions(provided, minVersion) >= 0;
  }
  // Exact match
  return provided === required;
}

/** Compare two semver strings: returns -1, 0, or 1 */
function compareVersions(a: string, b: string): number {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const av = aParts[i] ?? 0;
    const bv = bParts[i] ?? 0;
    if (av < bv) return -1;
    if (av > bv) return 1;
  }
  return 0;
}

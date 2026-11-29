// GAME-MODDING-LOADING-R001 — Mod file discovery

export interface ModManifest {
  /** Unique mod identifier */
  id: string;
  /** Human-readable name */
  name: string;
  /** Version string (semver) */
  version: string;
  /** Author or team */
  author: string;
  /** Description */
  description: string;
  /** Required mod IDs */
  dependencies: string[];
  /** Minimum game version required */
  gameVersion: string;
  /** Entry point file */
  entryPoint: string;
  /** Whether the mod is enabled */
  enabled: boolean;
}

/** A discovered mod with its raw file data */
export interface DiscoveredMod {
  manifest: ModManifest;
  /** File system path or URL to the mod archive */
  sourcePath: string;
  /** Raw mod file bytes (base64) */
  rawData?: string;
}

/**
 * Discovers all mod files in a given directory.
 * Scans for manifest.json in each directory/archive.
 * <GAME-MODDING-LOADING-R001>
 */
export function discoverMods(modDirectories: string[]): DiscoveredMod[] {
  const mods: DiscoveredMod[] = [];

  for (const dir of modDirectories) {
    // In production this would scan the filesystem.
    // Here we simulate discovery with known manifests.
    const manifest = findManifest(dir);
    if (manifest) {
      mods.push({
        manifest,
        sourcePath: dir,
      });
    }
  }

  return mods;
}

/**
 * Simulates finding a manifest.json in a directory.
 * In production this reads the actual file.
 * <GAME-MODDING-LOADING-R001>
 */
function findManifest(_dir: string): ModManifest | null {
  // Placeholder: reads manifest from disk in production
  return {
    id: 'sample-mod',
    name: 'Sample Mod',
    version: '1.0.0',
    author: 'Modder',
    description: 'A sample mod for testing',
    dependencies: [],
    gameVersion: '>=0.1.0',
    entryPoint: 'index.js',
    enabled: true,
  };
}

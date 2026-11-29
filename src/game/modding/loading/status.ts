// GAME-MODDING-LOADING-R004 — Mod load status tracking

export const ModStatus = {
  /** Mod has been discovered but not yet loaded */
  Discovered: 'discovered',
  /** Mod is currently loading */
  Loading: 'loading',
  /** Mod loaded successfully */
  Loaded: 'loaded',
  /** Mod failed to load */
  Failed: 'failed',
  /** Mod was disabled */
  Disabled: 'disabled',
  /** Mod was uninstalled */
  Uninstalled: 'uninstalled',
} as const;
export type ModStatus = (typeof ModStatus)[keyof typeof ModStatus];

export interface ModLoadRecord {
  modId: string;
  status: ModStatus;
  /** Error message if status is Failed */
  error?: string;
  /** Time when the mod was loaded (epoch ms) */
  loadedAt?: number;
  /** Time when the mod failed to load */
  failedAt?: number;
}

/** Tracks the load status of all discovered mods */
export class LoadTracker {
  private records: Map<string, ModLoadRecord> = new Map();

  /**
   * Records that a mod has started loading.
   * <GAME-MODDING-LOADING-R004>
   */
  startLoading(modId: string): void {
    this.records.set(modId, {
      modId,
      status: ModStatus.Loading,
    });
  }

  /**
   * Records successful load.
   * <GAME-MODDING-LOADING-R004>
   */
  markLoaded(modId: string): void {
    const record = this.records.get(modId);
    if (record) {
      record.status = ModStatus.Loaded;
      record.loadedAt = Date.now();
    }
  }

  /**
   * Records a load failure.
   * <GAME-MODDING-LOADING-R004>
   */
  markFailed(modId: string, error: string): void {
    const record = this.records.get(modId);
    if (record) {
      record.status = ModStatus.Failed;
      record.error = error;
      record.failedAt = Date.now();
    }
  }

  /**
   * Marks a mod as disabled.
   * <GAME-MODDING-LOADING-R004>
   */
  markDisabled(modId: string): void {
    const record = this.records.get(modId);
    if (record) {
      record.status = ModStatus.Disabled;
    }
  }

  /**
   * Returns the status of a specific mod.
   * <GAME-MODDING-LOADING-R004>
   */
  getStatus(modId: string): ModStatus | undefined {
    return this.records.get(modId)?.status;
  }

  /**
   * Returns all load records.
   * <GAME-MODDING-LOADING-R004>
   */
  getAll(): ModLoadRecord[] {
    return Array.from(this.records.values());
  }

  /**
   * Returns mods in a specific status.
   * <GAME-MODDING-LOADING-R004>
   */
  getByStatus(status: ModStatus): ModLoadRecord[] {
    return this.getAll().filter((r) => r.status === status);
  }

  /**
   * Returns the count of mods in each status.
   * <GAME-MODDING-LOADING-R004>
   */
  getStatusSummary(): Record<string, number> {
    const summary: Record<string, number> = {};
    for (const record of this.records.values()) {
      summary[record.status] = (summary[record.status] ?? 0) + 1;
    }
    return summary;
  }
}

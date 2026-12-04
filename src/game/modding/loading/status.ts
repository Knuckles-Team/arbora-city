// CITY-PACKAGE-R007.2 — Mod load status tracking
/**
 * @file status.ts
 * @description The mod load status tracker. Every transition goes through the
 * explicit status machine of `statusMachine.ts` — `Discovered -> Loading ->
 * Loaded | Failed | Disabled | Uninstalled` — so no record carries an
 * implicit state machine. `startLoading` creates the record in Discovered,
 * then applies Start; the public getters read the machine's state.
 */
import {
  transitionModLoadStatus,
  type ModLoadEvent,
  type ModLoadState,
} from './statusMachine'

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

const STATE_TO_STATUS: Record<ModLoadState, ModStatus> = {
  Discovered: 'discovered',
  Loading: 'loading',
  Loaded: 'loaded',
  Failed: 'failed',
  Disabled: 'disabled',
  Uninstalled: 'uninstalled',
}

const STATUS_TO_STATE: Record<ModStatus, ModLoadState> = {
  discovered: 'Discovered',
  loading: 'Loading',
  loaded: 'Loaded',
  failed: 'Failed',
  disabled: 'Disabled',
  uninstalled: 'Uninstalled',
}

function applyEvent(record: ModLoadRecord, event: ModLoadEvent): ModLoadState {
  const next = transitionModLoadStatus(STATUS_TO_STATE[record.status], event)
  record.status = STATE_TO_STATUS[next]
  return next
}

/** Tracks the load status of all discovered mods */
export class LoadTracker {
  private records: Map<string, ModLoadRecord> = new Map();

  /**
   * Records that a mod has started loading. A fresh record is born in
   * Discovered, then Starts — a second start of a record that is Loading is
   * a no-op; any other terminal state raises IllegalModLoadTransition.
   * <CITY-PACKAGE-R007.2>
   */
  startLoading(modId: string): void {
    let record = this.records.get(modId);
    if (!record) {
      record = { modId, status: ModStatus.Discovered };
      this.records.set(modId, record);
    }
    applyEvent(record, 'Start');
  }

  /**
   * Records successful load.
   * <CITY-PACKAGE-R007.2>
   */
  markLoaded(modId: string): void {
    const record = this.records.get(modId);
    if (!record) return;
    applyEvent(record, 'Loaded');
    record.loadedAt = Date.now();
  }

  /**
   * Records a load failure.
   * <CITY-PACKAGE-R007.2>
   */
  markFailed(modId: string, error: string): void {
    const record = this.records.get(modId);
    if (!record) return;
    applyEvent(record, 'Fail');
    record.error = error;
    record.failedAt = Date.now();
  }

  /**
   * Marks a mod as disabled.
   * <CITY-PACKAGE-R007.2>
   */
  markDisabled(modId: string): void {
    const record = this.records.get(modId);
    if (!record) return;
    applyEvent(record, 'Disable');
  }

  /**
   * Marks a mod as uninstalled.
   * <CITY-PACKAGE-R007.2>
   */
  markUninstalled(modId: string): void {
    const record = this.records.get(modId);
    if (!record) return;
    applyEvent(record, 'Uninstall');
  }

  /**
   * Returns the status of a specific mod.
   * <CITY-PACKAGE-R007.2>
   */
  getStatus(modId: string): ModStatus | undefined {
    return this.records.get(modId)?.status;
  }

  /**
   * Returns all load records.
   * <CITY-PACKAGE-R007.2>
   */
  getAll(): ModLoadRecord[] {
    return Array.from(this.records.values());
  }

  /**
   * Returns mods in a specific status.
   * <CITY-PACKAGE-R007.2>
   */
  getByStatus(status: ModStatus): ModLoadRecord[] {
    return this.getAll().filter((r) => r.status === status);
  }

  /**
   * Returns the count of mods in each status.
   * <CITY-PACKAGE-R007.2>
   */
  getStatusSummary(): Record<string, number> {
    const summary: Record<string, number> = {};
    for (const record of this.records.values()) {
      summary[record.status] = (summary[record.status] ?? 0) + 1;
    }
    return summary;
  }
}

// GAME-SERVERLIST-FILTERS-R005 — Apply filter preset

/** Applies saved filter presets */
export class FilterPresetApplier {
  /** Apply a filter preset to a server list */
  apply<T extends Record<string, unknown>>(
    servers: T[],
    preset: { filters: Record<string, unknown> },
    filterFn: (servers: T[], filters: Record<string, unknown>) => T[],
  ): T[] {
    return filterFn(servers, preset.filters);
  }
}

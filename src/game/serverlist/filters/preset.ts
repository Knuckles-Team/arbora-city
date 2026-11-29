// GAME-SERVERLIST-FILTERS-R004 — Filter presets

export interface FilterPreset {
  id: string;
  name: string;
  /** Saved filter options */
  filters: Record<string, unknown>;
  createdAt: number;
}

/** Manages saved filter presets */
export class FilterPresetManager {
  private presets = new Map<string, FilterPreset>();

  /** Save a preset */
  save(name: string, filters: Record<string, unknown>): FilterPreset {
    const preset: FilterPreset = {
      id: `preset-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      name,
      filters,
      createdAt: Date.now(),
    };
    this.presets.set(preset.id, preset);
    return preset;
  }

  /** Get a preset by ID */
  get(id: string): FilterPreset | undefined { return this.presets.get(id); }
  /** Get all presets */
  getAll(): FilterPreset[] { return Array.from(this.presets.values()); }
  /** Delete a preset */
  delete(id: string): boolean { return this.presets.delete(id); }
  get count(): number { return this.presets.size; }
}

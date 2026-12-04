// CITY-NPC-R016.4

import type { SpawnPoint, SpawnDefinition } from './define.js';

export interface SelectionContext {
  origin: { x: number; y: number; z: number };
  radius: number;
  preferredType?: string;
}

export class SpawnPointSelector {
  select(
    definition: SpawnDefinition,
    context: SelectionContext
  ): SpawnPoint | null {
    const candidates = this.filterCandidates(definition, context);
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  private filterCandidates(
    definition: SpawnDefinition,
    context: SelectionContext
  ): SpawnPoint[] {
    return definition.points.filter((p) => {
      if (!p.enabled) return false;
      if (p.reserved) return false;

      if (context.preferredType && p.type !== context.preferredType) {
        return false;
      }

      if (context.radius > 0) {
        const dist = Math.sqrt(
          (p.position.x - context.origin.x) * (p.position.x - context.origin.x) +
            (p.position.y - context.origin.y) * (p.position.y - context.origin.y) +
            (p.position.z - context.origin.z) * (p.position.z - context.origin.z)
        );
        if (dist > context.radius) return false;
      }
      return true;
    });
  }

  selectBest(
    definition: SpawnDefinition,
    context: SelectionContext
  ): SpawnPoint | null {
    const candidates = this.filterCandidates(definition, context);
    if (candidates.length === 0) return null;
    if (context.origin) {
      candidates.sort((a, b) => {
        const da = this.distance(a.position, context.origin);
        const db = this.distance(b.position, context.origin);
        return da - db;
      });
    }
    return candidates[0];
  }

  private distance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number {
    return Math.sqrt(
      (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z)
    );
  }

  getAllAvailable(definition: SpawnDefinition): SpawnPoint[] {
    return definition.points.filter((p) => p.enabled && !p.reserved);
  }
}

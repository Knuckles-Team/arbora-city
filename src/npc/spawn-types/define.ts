// GAME-NPC-SPAWN-TYPES-R001

export interface SpawnPoint {
  id: string;
  position: Vec3;
  type: SpawnType;
  enabled: boolean;
  reserved: boolean;
}

export type SpawnType = 'random' | 'fixed' | 'dynamic' | 'regional';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SpawnDefinition {
  points: SpawnPoint[];
  maxSpawned: number;
  spawnRadius: number;
}

const spawnPoints = new Map<string, SpawnDefinition>();

export function defineSpawnDefinition(id: string, config: Omit<SpawnDefinition, 'points'>): SpawnDefinition {
  if (spawnPoints.has(id)) {
    throw new Error(`Spawn definition '${id}' already exists`);
  }
  const def: SpawnDefinition = { ...config, points: [] };
  spawnPoints.set(id, def);
  return def;
}

export function addSpawnPoint(defId: string, point: SpawnPoint): void {
  const def = spawnPoints.get(defId);
  if (!def) {
    throw new Error(`Spawn definition '${defId}' not found`);
  }
  point.id = `${defId}-${def.points.length}`;
  def.points.push(point);
}

export function getSpawnDefinition(id: string): SpawnDefinition | undefined {
  return spawnPoints.get(id);
}

export function removeSpawnDefinition(id: string): boolean {
  return spawnPoints.delete(id);
}

export function clearAllSpawnDefinitions(): void {
  spawnPoints.clear();
}

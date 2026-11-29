// <GAME-UI-DEATH-R003>
// Respawn option — restarts the player at spawn point

export interface RespawnConfig {
  spawnX: number;
  spawnY: number;
  spawnZ: number;
}

/**
 * Creates a respawn handler that resets the player to spawn.
 */
export function createRespawn(config: Partial<RespawnConfig> = {}): {
  respawn: () => { x: number; y: number; z: number };
} {
  return {
    respawn: () => ({
      x: config.spawnX ?? 0,
      y: config.spawnY ?? 0,
      z: config.spawnZ ?? 0,
    }),
  };
}

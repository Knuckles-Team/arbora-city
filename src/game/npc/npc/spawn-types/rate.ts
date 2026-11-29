// GAME-NPC-SPAWN-TYPES-R003

export interface SpawnRateConfig {
  maxPerSecond: number;
  burstLimit: number;
  cooldownMs: number;
}

export interface SpawnRateState {
  spawnsSinceLastTick: number;
  lastSpawnTime: number;
  burstAccumulator: number;
}

export class SpawnRateLimiter {
  private rates = new Map<string, { config: SpawnRateConfig; state: SpawnRateState }>();

  register(id: string, config: SpawnRateConfig): void {
    this.rates.set(id, {
      config,
      state: {
        spawnsSinceLastTick: 0,
        lastSpawnTime: 0,
        burstAccumulator: 0,
      },
    });
  }

  allowSpawn(id: string, now: number = Date.now()): boolean {
    const entry = this.rates.get(id);
    if (!entry) return false;

    const { config, state } = entry;
    const elapsedMs = now - state.lastSpawnTime;

    if (elapsedMs < config.cooldownMs) {
      return false;
    }

    // A completed cooldown opens a fresh rate window.
    if (config.cooldownMs > 0 && state.lastSpawnTime > 0) {
      state.burstAccumulator = 0;
      state.spawnsSinceLastTick = 0;
    }

    state.burstAccumulator++;
    if (state.burstAccumulator > config.burstLimit) {
      return false;
    }

    if (state.spawnsSinceLastTick >= config.maxPerSecond) {
      if (now - state.lastSpawnTime >= 1000) {
        state.spawnsSinceLastTick = 0;
      } else {
        return false;
      }
    }

    state.spawnsSinceLastTick++;
    state.lastSpawnTime = now;
    return true;
  }

  tick(id: string, now: number = Date.now()): void {
    const entry = this.rates.get(id);
    if (!entry) return;
    if (now - entry.state.lastSpawnTime >= 1000) {
      entry.state.spawnsSinceLastTick = 0;
      entry.state.burstAccumulator = 0;
      entry.state.lastSpawnTime = now;
    }
  }

  reset(id: string): void {
    const entry = this.rates.get(id);
    if (entry) {
      entry.state.spawnsSinceLastTick = 0;
      entry.state.burstAccumulator = 0;
      entry.state.lastSpawnTime = 0;
    }
  }
}

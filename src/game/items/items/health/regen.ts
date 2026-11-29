// GAME-ITEMS-HEALTH-R003 — Health regeneration over time
// spec: GAME-ITEMS-HEALTH-R003

export interface RegenConfig {
  /** How many health points regenerated per tick. */
  pointsPerTick: number;
  /** Tick interval in milliseconds. */
  tickIntervalMs: number;
  /** Maximum health cap that regeneration can reach. */
  maxHealthCap: number;
}

const DEFAULT_REGEN: RegenConfig = {
  pointsPerTick: 1,
  tickIntervalMs: 1000,
  maxHealthCap: 100,
};

export function getDefaultRegenConfig(): Readonly<RegenConfig> {
  return { ...DEFAULT_REGEN };
}

/**
 * Apply one tick of health regeneration.
 * Returns the new health value and whether regeneration occurred.
 */
export function applyRegen(
  currentHealth: number,
  maxHealth: number,
  config: RegenConfig = DEFAULT_REGEN,
): { newHealth: number; regenerated: boolean; amount: number } {
  if (currentHealth >= config.maxHealthCap || currentHealth >= maxHealth) {
    return { newHealth: currentHealth, regenerated: false, amount: 0 };
  }

  const healed = Math.min(config.pointsPerTick, config.maxHealthCap - currentHealth, maxHealth - currentHealth);
  return { newHealth: currentHealth + healed, regenerated: healed > 0, amount: healed };
}

/**
 * Build a regeneration schedule: array of health values over time.
 * Useful for predicting when a player will fully heal.
 */
export function buildRegenSchedule(
  currentHealth: number,
  maxHealth: number,
  config: RegenConfig = DEFAULT_REGEN,
): Array<{ tick: number; health: number; timeMs: number }> {
  const schedule: Array<{ tick: number; health: number; timeMs: number }> = [];
  let health = currentHealth;
  let tick = 0;

  while (health < config.maxHealthCap && health < maxHealth) {
    tick++;
    const healed = Math.min(config.pointsPerTick, config.maxHealthCap - health, maxHealth - health);
    health += healed;
    schedule.push({ tick, health, timeMs: tick * config.tickIntervalMs });
  }

  return schedule;
}

/** Get estimated seconds until full regen. */
export function estimateRegenTime(currentHealth: number, maxHealth: number, config: RegenConfig = DEFAULT_REGEN): number {
  if (currentHealth >= config.maxHealthCap || currentHealth >= maxHealth) return 0;
  const ticksNeeded = Math.ceil((Math.min(config.maxHealthCap, maxHealth) - currentHealth) / config.pointsPerTick);
  return ticksNeeded * (config.tickIntervalMs / 1000);
}

// GAME-MODES-SURVIVAL-R004 — Track kills per wave

export interface WaveKillRecord {
  waveNumber: number;
  kills: number;
  timestamp: number;
}

const waveKills: Map<number, number> = new Map();
const totalKills: Map<string, number> = new Map();

/**
 * Track wave kills.
 * GAME-MODES-SURVIVAL-R004
 */
export function recordKill(waveNumber: number, playerId: string): void {
  waveKills.set(waveNumber, (waveKills.get(waveNumber) ?? 0) + 1);
  totalKills.set(playerId, (totalKills.get(playerId) ?? 0) + 1);
}

/**
 * Get kills for a specific wave.
 */
export function getWaveKills(waveNumber: number): number {
  return waveKills.get(waveNumber) ?? 0;
}

/**
 * Get a player's total kills.
 */
export function getPlayerKills(playerId: string): number {
  return totalKills.get(playerId) ?? 0;
}

/**
 * Get total kills across all waves.
 */
export function getTotalKills(): number {
  let total = 0;
  for (const count of waveKills.values()) {
    total += count;
  }
  return total;
}

/**
 * Get kills per wave summary.
 */
export function getKillsPerWave(): Array<{ wave: number; kills: number }> {
  return Array.from(waveKills.entries())
    .map(([wave, kills]) => ({ wave, kills }))
    .sort((a, b) => a.wave - b.wave);
}

/**
 * Reset kill tracking (for testing).
 */
export function resetKills(): void {
  waveKills.clear();
  totalKills.clear();
}

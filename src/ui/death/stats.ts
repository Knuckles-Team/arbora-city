// <GAME-UI-DEATH-R002>
// Display death statistics

export interface DeathStats {
  kills: number;
  deaths: number;
  timeAlive: number;
  distanceTraveled: number;
  missionProgress: number;
}

/**
 * Formats death statistics for display.
 */
export function formatDeathStats(stats: DeathStats): string {
  const lines: string[] = [];
  lines.push(`Kills: ${stats.kills}`);
  lines.push(`Deaths: ${stats.deaths}`);
  lines.push(`Time Alive: ${stats.timeAlive}s`);
  lines.push(`Distance: ${stats.distanceTraveled.toFixed(0)}m`);
  lines.push(`Mission Progress: ${stats.missionProgress}%`);
  return lines.join('\n');
}

/**
 * Creates a default death stats object for testing.
 */
export function createDefaultDeathStats(): DeathStats {
  return {
    kills: 0,
    deaths: 1,
    timeAlive: 0,
    distanceTraveled: 0,
    missionProgress: 0,
  };
}

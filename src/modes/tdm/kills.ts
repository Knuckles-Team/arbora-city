// GAME-MODES-TDM-R003 — Track kills per team in TDM mode

import { getTDMMatchState } from './start.ts';

/**
 * Record a kill for a player in TDM mode.
 * GAME-MODES-TDM-R003
 */
export function recordTeamKill(killerId: string, victimId: string): void {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return;

  const killer = state.redTeam.get(killerId) ?? state.blueTeam.get(killerId);
  if (!killer) return;

  killer.kills += 1;

  const victim = state.redTeam.get(victimId) ?? state.blueTeam.get(victimId);
  if (victim) {
    victim.deaths += 1;
    victim.alive = false;
    victim.respawnTimer = 2000; // 2 second respawn
  }
}

/**
 * Get the total kill count for a team.
 */
export function getTeamKills(team: 'red' | 'blue'): number {
  const state = getTDMMatchState();
  if (!state) return 0;

  const teamMap = team === 'red' ? state.redTeam : state.blueTeam;
  let total = 0;
  for (const player of teamMap.values()) {
    total += player.kills;
  }
  return total;
}

/**
 * Get the kill difference between teams.
 * Positive means red leads, negative means blue leads.
 */
export function getKillDifference(): number {
  return getTeamKills('red') - getTeamKills('blue');
}

/**
 * Get the top scorer on a specific team.
 */
export function getTeamTopScorer(team: 'red' | 'blue'): { playerId: string; playerName: string; kills: number } | null {
  const state = getTDMMatchState();
  if (!state) return null;

  const teamMap = team === 'red' ? state.redTeam : state.blueTeam;
  let top: { playerId: string; playerName: string; kills: number } | null = null;

  for (const player of teamMap.values()) {
    if (!top || player.kills > top.kills) {
      top = {
        playerId: player.playerId,
        playerName: player.playerName,
        kills: player.kills,
      };
    }
  }

  return top;
}

/**
 * Reset all kill counts (for testing or new match).
 */
export function resetKillCounts(): void {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return;

  for (const player of state.redTeam.values()) {
    player.kills = 0;
    player.deaths = 0;
  }
  for (const player of state.blueTeam.values()) {
    player.kills = 0;
    player.deaths = 0;
  }
}

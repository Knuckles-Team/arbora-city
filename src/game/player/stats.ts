// spec: GAME-PLAYER-STATS-R001
// spec: GAME-PLAYER-STATS-R002
// spec: GAME-PLAYER-STATS-R003
// spec: GAME-PLAYER-STATS-R004
// spec: GAME-PLAYER-STATS-R005
// spec: GAME-PLAYER-STATS-R006
// spec: GAME-PLAYER-STATS-R007
// spec: GAME-PLAYER-STATS-R008

import { type PlayerId, type StatKey, type StatValue } from './types.js';

interface PlayerStatsRecord {
  playerId: PlayerId;
  stats: Map<StatKey, StatValue>;
  playTimeSeconds: number;
  updatedAt: number;
}

const records: Map<PlayerId, PlayerStatsRecord> = new Map();

export function recordStat(playerId: PlayerId, key: StatKey, value: StatValue): void {
  let record = records.get(playerId);
  if (!record) {
    record = { playerId, stats: new Map(), playTimeSeconds: 0, updatedAt: Date.now() };
    records.set(playerId, record);
  }
  record.stats.set(key, value);
  record.updatedAt = Date.now();
}

export function queryStat(playerId: PlayerId, key: StatKey): StatValue | null {
  const record = records.get(playerId);
  if (!record) return null;
  return record.stats.get(key) ?? null;
}

export function queryAllStats(playerId: PlayerId): Map<StatKey, StatValue> {
  const record = records.get(playerId);
  if (!record) return new Map();
  return new Map(record.stats);
}

export function calculateWinRate(playerId: PlayerId): number {
  const record = records.get(playerId);
  if (!record) return 0;
  const wins = record.stats.get('wins') ?? 0;
  const losses = record.stats.get('losses') ?? 0;
  const total = wins + losses;
  if (total === 0) return 0;
  return Math.round((wins / total) * 100);
}

export function showStatBreakdown(playerId: PlayerId): StatValue[] {
  const record = records.get(playerId);
  if (!record) return [];
  return Array.from(record.stats.values());
}

export function trackPlayTime(playerId: PlayerId, seconds: number): void {
  const record = records.get(playerId);
  if (!record) return;
  record.playTimeSeconds += seconds;
  record.updatedAt = Date.now();
}

export function getPlayerPlayTime(playerId: PlayerId): number {
  const record = records.get(playerId);
  if (!record) return 0;
  return record.playTimeSeconds;
}

export function rankPlayers(statKey: StatKey): PlayerId[] {
  const entries: { id: PlayerId; value: StatValue }[] = [];
  for (const record of records.values()) {
    const value = record.stats.get(statKey);
    if (value !== undefined && value !== null) {
      entries.push({ id: record.playerId, value });
    }
  }
  entries.sort((a, b) => b.value - a.value);
  return entries.map((e) => e.id);
}

export function generateCareerSummary(playerId: PlayerId): Record<string, StatValue> {
  const record = records.get(playerId);
  if (!record) return {};
  const summary: Record<string, StatValue> = {};
  for (const [key, value] of record.stats) {
    summary[key] = value;
  }
  summary['playTimeSeconds'] = record.playTimeSeconds;
  return summary;
}

export function resetStats(playerId: PlayerId): void {
  records.delete(playerId);
}

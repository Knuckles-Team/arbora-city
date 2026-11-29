// <GAME-PLAYER-STATS-EXPLORATION-R001>-R001
// <GAME-PLAYER-STATS-EXPLORATION-R002>-R002
// <GAME-PLAYER-STATS-EXPLORATION-R003>-R003
// <GAME-PLAYER-PLAYER-STATS-EXPLORATION-R004>-R004

import { PlayerId, Position } from './types.js';

interface ExplorationStats {
  distanceTraveled: number;
  areasExplored: string[];
  totalMapAreas: number;
  lastPosition: Position | null;
}

const explorationStats: Map<PlayerId, ExplorationStats> = new Map();

export function recordDistance(playerId: PlayerId, newPosition: Position): void {
  const stats = getOrInit(playerId);
  if (stats.lastPosition) {
    const dx = newPosition.x - stats.lastPosition.x;
    const dy = newPosition.y - stats.lastPosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    stats.distanceTraveled += distance;
  }
  stats.lastPosition = { x: newPosition.x, y: newPosition.y };
}

export function getDistanceTraveled(playerId: PlayerId): number {
  const stats = explorationStats.get(playerId);
  return stats?.distanceTraveled ?? 0;
}

export function recordAreaExplored(playerId: PlayerId, areaId: string): void {
  const stats = getOrInit(playerId);
  if (!stats.areasExplored.includes(areaId)) {
    stats.areasExplored.push(areaId);
  }
}

export function getAreasExplored(playerId: PlayerId): string[] {
  const stats = explorationStats.get(playerId);
  return stats?.areasExplored ?? [];
}

export function addMapArea(playerId: PlayerId, areaId: string): void {
  const stats = getOrInit(playerId);
  if (!stats.areasExplored.includes(areaId)) {
    stats.totalMapAreas++;
  }
}

export function setTotalMapAreas(playerId: PlayerId, total: number): void {
  const stats = getOrInit(playerId);
  stats.totalMapAreas = total;
}

export function getMapCoverage(playerId: PlayerId): number {
  const stats = explorationStats.get(playerId);
  if (!stats || stats.totalMapAreas === 0) return 0;
  return Math.round((stats.areasExplored.length / stats.totalMapAreas) * 100);
}

export function getExplorationStats(playerId: PlayerId): {
  distanceTraveled: number;
  areasExplored: string[];
  mapCoverage: number;
} {
  const stats = explorationStats.get(playerId);
  return {
    distanceTraveled: stats?.distanceTraveled ?? 0,
    areasExplored: stats?.areasExplored ?? [],
    mapCoverage: getMapCoverage(playerId),
  };
}

function getOrInit(playerId: PlayerId): ExplorationStats {
  if (!explorationStats.has(playerId)) {
    explorationStats.set(playerId, {
      distanceTraveled: 0,
      areasExplored: [],
      totalMapAreas: 0,
      lastPosition: null,
    });
  }
  return explorationStats.get(playerId)!;
}

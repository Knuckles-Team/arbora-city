// GAME-AI-COVER-R002
// Cover selection: Find best cover point for an AI agent

import type { CoverPoint, CoverEvaluationParams, CoverSelectionResult } from './cover.js';

export function selectBestCover(points: CoverPoint[], params: CoverEvaluationParams): CoverSelectionResult {
  if (points.length === 0) {
    return { selectedCover: null, distance: 0, coverQuality: 0, status: 'exposed' };
  }

  let best: CoverPoint | null = null;
  let bestScore = -Infinity;

  for (const point of points) {
    if (!point.reachable) continue;

    const distance = calcDistance(params.currentPos, point.position);
    if (distance > params.maxMoveDistance) continue;

    let score = point.protection * 100 - distance * 0.5;
    if (point.lineOfSightBlocked) score += 50;

    if (params.preferredCoverType && point.type !== params.preferredCoverType) {
      score *= 0.7;
    }

    for (const threat of params.threats) {
      const threatDist = calcDistance(point.position, threat.position);
      if (threatDist < 15) {
        score += 30; // Closer to threats = higher priority
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = point;
    }
  }

  return {
    selectedCover: best,
    distance: best ? calcDistance(params.currentPos, best.position) : 0,
    coverQuality: best ? best.protection : 0,
    status: best ? 'movingToCover' : 'exposed',
  };
}

export function evaluateCoverSituational(
  points: CoverPoint[],
  params: CoverEvaluationParams,
): CoverSelectionResult[] {
  const results: CoverSelectionResult[] = [];

  for (const point of points) {
    if (!point.reachable) continue;

    const distance = calcDistance(params.currentPos, point.position);
    if (distance > params.maxMoveDistance) continue;

    let score = point.protection * 100 - distance * 0.5;

    results.push({
      selectedCover: point,
      distance,
      coverQuality: point.protection,
      status: 'movingToCover',
    });
  }

  results.sort((a, b) => b.coverQuality - a.coverQuality);
  return results;
}

export function isExposed(pos: { x: number; y: number; z: number }): boolean {
  return pos.x === 0 && pos.y === 0 && pos.z === 0;
}

function calcDistance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

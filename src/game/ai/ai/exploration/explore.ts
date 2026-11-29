// GAME-AI-EXPLORATION-R002
// Exploration core: Explore areas and discover points

import type { TerrainType, ExplorationZone, ExplorationPoint, ExplorationState, ExplorationResult } from './types.js';

const EXPLORE_RADIUS = 20;
const MIN_DISTANCE_BETWEEN_POINTS = 10;

export function exploreZone(
  zone: ExplorationZone,
  agentPos: { x: number; z: number },
  agentId: string,
): ExplorationResult {
  const discoveredPoints: string[] = [];
  const completedPoints: string[] = [];
  let nextTarget: string | undefined;

  for (const [id, point] of zone.points) {
    if (!point.discovered) {
      const dist = calcDistance(agentPos.x, agentPos.z, point.position.x, point.position.z);
      if (dist <= EXPLORE_RADIUS) {
        point.discovered = true;
        point.discoveredBy = agentId;
        point.lastVisited = Date.now();
        discoveredPoints.push(id);
      }
    }

    if (point.discovered && !point.explored && point.lastVisited < Date.now() - 5000) {
      point.explored = true;
      completedPoints.push(id);
    }
  }

  // Find next unexplored point
  for (const [id, point] of zone.points) {
    if (point.discovered && !point.explored) {
      nextTarget = id;
      break;
    }
  }

  // If no more points, return to base
  const newState: ExplorationState = nextTarget ? 'investigating' : 'returning';

  return { discoveredPoints, completedPoints, nextTarget, newState };
}

export function generatePoints(
  bounds: { minX: number; minZ: number; maxX: number; maxZ: number },
  count: number,
): ExplorationPoint[] {
  const points: ExplorationPoint[] = [];
  const usedPositions: { x: number; z: number }[] = [];

  for (let i = 0; i < count; i++) {
    let attempts = 0;
    while (attempts < 50) {
      const x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
      const z = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);

      const tooClose = usedPositions.some((p) =>
        calcDistance(x, z, p.x, p.z) < MIN_DISTANCE_BETWEEN_POINTS
      );

      if (!tooClose) {
        const point: ExplorationPoint = {
          id: `explore-point-${i}`,
          position: { x, y: 0, z },
          terrain: pickTerrain(x, z),
          discovered: false,
          explored: false,
          lastVisited: 0,
          discoveredBy: '',
        };
        points.push(point);
        usedPositions.push({ x, z });
        break;
      }
      attempts++;
    }
  }

  return points;
}

export function calcZoneSafety(zone: ExplorationZone): number {
  if (zone.lastThreatTime > Date.now() - 30000) {
    return Math.max(0, 50 - Math.floor((Date.now() - zone.lastThreatTime) / 3000));
  }
  return Math.min(100, zone.safetyLevel);
}

function calcDistance(x1: number, z1: number, x2: number, z2: number): number {
  const dx = x1 - x2;
  const dz = z1 - z2;
  return Math.sqrt(dx * dx + dz * dz);
}

function pickTerrain(x: number, z: number): TerrainType {
  const hash = (x * 73856093 + z * 19349663) % 100;
  if (hash < 30) return 'open';
  if (hash < 50) return 'urban';
  if (hash < 70) return 'forested';
  if (hash < 85) return 'indoor';
  return 'water';
}

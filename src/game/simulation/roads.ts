// GAME-SIMULATION-R003 — Grid road placement (every 8th row and column)

import { TILE_MAP_SIZE } from '../types/tile.js';

const ROAD_INTERVAL = 8;

/**
 * Place road tiles on every 8th row and column.
 * Returns true if the road grid is connected.
 */
export function placeRoads(zones: Uint8Array): boolean {
  let roadCount = 0;
  const size = TILE_MAP_SIZE;

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const index = i * size + j;
      // Road tiles on every 8th row OR column
      if (i % ROAD_INTERVAL === 0 || j % ROAD_INTERVAL === 0) {
        zones[index] = 3; // Road
        roadCount++;
      }
    }
  }

  // Verify connectivity: all road tiles should be reachable from one point
  // Using BFS from the first road tile found at (0, 0)
  if (roadCount > 0) {
    const visited = new Uint8Array(size * size);
    const queue: number[] = [0]; // Start at (0, 0)
    visited[0] = 1;
    let head = 0;

    while (head < queue.length) {
      const current = queue[head++];
      const cx = current % size;
      const cy = Math.floor(current / size);

      // Check 4 neighbors
      const neighbors = [
        [cx - 1, cy],
        [cx + 1, cy],
        [cx, cy - 1],
        [cx, cy + 1],
      ];

      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          const nIdx = ny * size + nx;
          if (!visited[nIdx] && zones[nIdx] === 3) {
            visited[nIdx] = 1;
            queue.push(nIdx);
          }
        }
      }
    }

    // Check all road tiles were visited
    for (let i = 0; i < size * size; i++) {
      if (zones[i] === 3 && !visited[i]) return false;
    }
  }

  return true;
}

/**
 * Whether (x, y) is a grid intersection: both its column and its row lie on
 * the road grid for the given interval (GAME-SIMULATION-R003).
 */
export function isOnRoadGrid(x: number, y: number, interval: number = ROAD_INTERVAL): boolean {
  return x >= 0 && y >= 0 && x % interval === 0 && y % interval === 0;
}

/** Check if a position is on a road tile. */
export function isRoad(zones: Uint8Array, x: number, y: number): boolean {
  const index = y * TILE_MAP_SIZE + x;
  return zones[index] === 3;
}

/** Get the next road tile index in the given direction from (x, y). */
export function nextRoadPosition(
  zones: Uint8Array,
  x: number,
  y: number,
  dx: number,
  dy: number,
): { x: number; y: number } | null {
  let nx = x + dx;
  let ny = y + dy;

  // Search up to ROAD_INTERVAL tiles in the given direction
  for (let step = 0; step < ROAD_INTERVAL; step++) {
    if (nx < 0 || nx >= TILE_MAP_SIZE || ny < 0 || ny >= TILE_MAP_SIZE) return null;
    const index = ny * TILE_MAP_SIZE + nx;
    if (zones[index] === 3) return { x: nx, y: ny };
    nx += dx;
    ny += dy;
  }

  return null;
}

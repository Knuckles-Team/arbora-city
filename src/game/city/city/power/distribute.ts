// GAME-CITY-POWER-R002

import { TileMap, tileIndex } from '../../../types/tile.js';
import { PowerGrid, PowerSource } from './generate.js';

/** Distribution route from a power source to a block. */
export interface DistributionRoute {
  /** Source power plant ID. */
  sourceId: number;
  /** Destination tile index (block center). */
  destinationIndex: number;
  /** Assigned power capacity. */
  assignedCapacity: number;
  /** Whether the route is active. */
  active: boolean;
}

/** City block power state. */
export interface PowerBlock {
  /** Block tile index (center). */
  tileIndex: number;
  /** Power demand for this block. */
  demand: number;
  /** Power received from grid. */
  received: number;
  /** Whether the block has power. */
  powered: boolean;
}

/**
 * Distribute power from sources to city blocks.
 * Allocates power proportionally based on demand.
 * @param grid - The power grid state.
 * @param map - The city tile map.
 * @param blockDemand - Demand per block tile index.
 * @param blockCount - Number of blocks.
 * @param spacing - Road grid spacing for block centers.
 * @returns Array of active power blocks.
 */
export function distributePower(
  grid: PowerGrid,
  map: TileMap,
  blockDemand: Float32Array,
  blockCount: number,
  spacing: number = 16,
): PowerBlock[] {
  const blocks: PowerBlock[] = [];
  let remaining = grid.totalOutput;

  // Distribute based on demand ratio
  for (let i = 0; i < blockCount; i++) {
    const demand = blockDemand[i] || 1;
    const poweredShare = grid.totalDemand > 0 ? (demand / grid.totalDemand) * remaining : 0;
    const received = Math.min(demand, poweredShare);

    blocks.push({
      tileIndex: i * spacing, // Simplified: linear block indices
      demand,
      received,
      powered: received >= demand * 0.5, // Partial power at 50%+ demand
    });

    remaining -= received;
  }

  return blocks;
}

/**
 * Update block power states based on grid status.
 * @param grid - The power grid.
 * @param blocks - All power blocks.
 */
export function updateBlocks(grid: PowerGrid, blocks: PowerBlock[]): void {
  for (const block of blocks) {
    if (grid.blackoutActive) {
      // During blackout, no power reaches blocks
      block.received = 0;
      block.powered = false;
    } else {
      block.powered = block.received >= block.demand * 0.5;
    }
  }
}

/**
 * Get blocks that are currently without power.
 */
export function getUnpoweredBlocks(grid: PowerGrid, blocks: PowerBlock[]): PowerBlock[] {
  if (grid.blackoutActive) {
    return blocks;
  }
  return blocks.filter(b => !b.powered);
}

/**
 * Get the number of powered blocks.
 */
export function getPoweredBlockCount(grid: PowerGrid, blocks: PowerBlock[]): number {
  if (grid.blackoutActive) return 0;
  return blocks.filter(b => b.powered).length;
}

/**
 * Assign a specific power amount to a block.
 * @param block - The block to assign power to.
 * @param amount - Power amount to assign.
 */
export function assignPower(block: PowerBlock, amount: number): void {
  block.received = amount;
  block.powered = amount >= block.demand * 0.5;
}

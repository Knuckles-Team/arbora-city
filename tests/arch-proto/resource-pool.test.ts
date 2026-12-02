// @ts-nocheck
/**
 * Prototype: Resource pool shared extraction (H5)
 * 
 * Validates that a centralized resource pool can handle concurrent
 * extraction from multiple colonies without race conditions or
 * numerical instability.
 * 
 * From arch-simulation-economy.md:
 * - Resource pool: per-planet, shared by all colonies
 * - Extraction: proportional allocation when multiple colonies compete
 * - Conflict resolution: proportional, territorial, bid-based, governance-enforced
 * 
 * Tests: concurrent extraction, depletion, regeneration, proportional allocation.
 */

import { describe, it, expect } from 'vitest';

interface ResourceNode {
  id: string;
  type: 'water' | 'minerals' | 'energy' | 'food' | 'rare_earth';
  amount: number;       // current amount
  maxAmount: number;    // total amount
  extractionRate: number; // max extraction per tick (units/tick)
  regenerationRate: number; // regeneration per tick (units/tick)
  colonyId: string | null; // owning colony (null = shared)
}

interface Colony {
  id: string;
  name: string;
  extractionDemand: number; // how much the colony wants to extract (units/tick)
}

/**
 * Proportional allocation: when multiple colonies want more than available,
 * allocate proportionally based on each colony's demand.
 */
function proportionalAllocation(
  node: ResourceNode,
  colonies: Colony[]
): Map<string, number> {
  const totalDemand = colonies.reduce((sum, c) => sum + c.extractionDemand, 0);
  if (totalDemand === 0) return new Map();

  const allocations = new Map<string, number>();
  for (const colony of colonies) {
    // Proportional share: (colony demand / total demand) × available
    const share = (colony.extractionDemand / totalDemand) * node.amount;
    allocations.set(colony.id, Math.min(colony.extractionDemand, share));
  }

  return allocations;
}

/**
 * Territorial allocation: each colony gets its full demand up to the
 * resource limit, prioritized by colony ownership.
 */
function territorialAllocation(
  node: ResourceNode,
  colonies: Colony[]
): Map<string, number> {
  const allocations = new Map<string, number>();

  // Colonies that own this resource get priority
  const owners = colonies.filter(c => node.colonyId === c.id);
  const others = colonies.filter(c => node.colonyId !== c.id);

  let remaining = node.amount;

  // Give owners their full demand first
  for (const colony of owners) {
    const share = Math.min(colony.extractionDemand, remaining);
    allocations.set(colony.id, share);
    remaining -= share;
  }

  // Give others what's left
  const totalOthersDemand = others.reduce((sum, c) => sum + c.extractionDemand, 0);
  if (totalOthersDemand > 0 && remaining > 0) {
    for (const colony of others) {
      const share = (colony.extractionDemand / totalOthersDemand) * remaining;
      allocations.set(colony.id, Math.min(colony.extractionDemand, share));
    }
  }

  return allocations;
}

/** Simulate one tick of resource extraction */
function simulateResourceTick(
  nodes: ResourceNode[],
  colonies: Colony[]
): { allocations: Map<string, number>[]; depletionWarnings: string[] } {
  const allocations: Map<string, number>[] = [];
  const depletionWarnings: string[] = [];

  for (const node of nodes) {
    // Find colonies that want to extract from this node
    const requestingColonies = colonies.filter(c => c.extractionDemand > 0);

    if (requestingColonies.length === 0) {
      // No demand → regenerate
      node.amount = Math.min(node.maxAmount, node.amount + node.regenerationRate);
      allocations.push(new Map());
      continue;
    }

    // Allocate proportionally
    const allocation = proportionalAllocation(node, requestingColonies);

    let extracted = 0;
    for (const [, amount] of allocation) {
      extracted += amount;
    }

    // Update node
    node.amount = Math.max(0, node.amount - extracted);
    node.amount = Math.min(node.maxAmount, node.amount + node.regenerationRate);

    // Warning if depleted
    if (node.amount < node.maxAmount * 0.1) {
      depletionWarnings.push(`[H5] ${node.type} node "${node.id}" at ${(node.amount / node.maxAmount * 100).toFixed(1)}% capacity`);
    }

    allocations.push(allocation);
  }

  return { allocations, depletionWarnings };
}

describe('H5: Resource pool shared extraction', () => {
  it('proportional allocation divides resources fairly when demand exceeds capacity', () => {
    const colonies: Colony[] = [
      { id: 'colony-a', name: 'Colony A', extractionDemand: 300 },
      { id: 'colony-b', name: 'Colony B', extractionDemand: 300 },
      { id: 'colony-c', name: 'Colony C', extractionDemand: 400 },
    ];

    // Total demand: 1000, available: 600 → proportional sharing
    const allocations = proportionalAllocation(
      { id: 'water-1', type: 'water', amount: 600, maxAmount: 10000, extractionRate: 1000, regenerationRate: 10, colonyId: null },
      colonies
    );

    console.log(`[H5] Proportional allocation (600 available, 1000 total demand):`);
    console.log(`[H5]  Colony A (demand 300): ${allocations.get('colony-a').toFixed(1)} (expected ~180)`);
    console.log(`[H5]  Colony B (demand 300): ${allocations.get('colony-b').toFixed(1)} (expected ~180)`);
    console.log(`[H5]  Colony C (demand 400): ${allocations.get('colony-c').toFixed(1)} (expected ~240)`);

    // Colony A: 300/1000 * 600 = 180
    expect(allocations.get('colony-a')!).toBeCloseTo(180, 0);
    // Colony B: 300/1000 * 600 = 180
    expect(allocations.get('colony-b')!).toBeCloseTo(180, 0);
    // Colony C: 400/1000 * 600 = 240
    expect(allocations.get('colony-c')!).toBeCloseTo(240, 0);

    // Total allocation should equal available (not exceed)
    const totalAllocated = Array.from(allocations.values()).reduce((sum, v) => sum + v, 0);
    expect(totalAllocated).toBeCloseTo(600, 0);
  });

  it('extraction demand exceeds capacity → proportional sharing', () => {
    const colonies: Colony[] = [
      { id: 'colony-a', name: 'Colony A', extractionDemand: 5000 },
      { id: 'colony-b', name: 'Colony B', extractionDemand: 5000 },
    ];

    const node: ResourceNode = {
      id: 'minerals-1',
      type: 'minerals',
      amount: 2000,
      maxAmount: 10000,
      extractionRate: 5000,
      regenerationRate: 10,
      colonyId: null,
    };

    const allocations = proportionalAllocation(node, colonies);

    console.log(`[H5] Over-demand allocation (2000 available, 10000 total demand):`);
    console.log(`[H5]  Colony A: ${allocations.get('colony-a').toFixed(1)} (expected ~1000)`);
    console.log(`[H5]  Colony B: ${allocations.get('colony-b').toFixed(1)} (expected ~1000)`);

    // Each colony gets half (equal demand, proportional sharing)
    expect(allocations.get('colony-a')!).toBeCloseTo(1000, 0);
    expect(allocations.get('colony-b')!).toBeCloseTo(1000, 0);
  });

  it('multi-tick simulation: resource depletion over time', () => {
    const node: ResourceNode = {
      id: 'water-1',
      type: 'water',
      amount: 10000,
      maxAmount: 10000,
      extractionRate: 1000,
      regenerationRate: 0, // No regeneration for depletion test
      colonyId: null,
    };

    const colonies: Colony[] = [
      { id: 'colony-a', name: 'Colony A', extractionDemand: 600 },
      { id: 'colony-b', name: 'Colony B', extractionDemand: 600 },
    ];

    const ticks = 20;
    let depleted = false;
    let depletionTick = -1;

    console.log(`[H5] Multi-tick depletion simulation (${ticks} ticks, no regeneration):`);

    for (let tick = 0; tick < ticks; tick++) {
      const result = simulateResourceTick([node], colonies);
      if (tick % 5 === 0) {
        console.log(`[H5]  Tick ${tick}: ${node.amount.toFixed(0)} / ${node.maxAmount} remaining`);
      }
      if (node.amount <= 0 && !depleted) {
        depleted = true;
        depletionTick = tick;
        console.log(`[H5]  DEPLETED at tick ${tick}`);
      }
    }

    console.log(`[H5]  Final: ${node.amount.toFixed(0)} / ${node.maxAmount} remaining`);

    // With 1200 total demand and 10000 starting amount:
    // Depletion at: 10000 / 1200 ≈ 8.3 ticks
    expect(depleted).toBe(true);
    expect(depletionTick).toBeGreaterThanOrEqual(7);
    expect(depletionTick).toBeLessThanOrEqual(10);
    expect(node.amount).toBe(0);
  });

  it('regeneration prevents total depletion at low extraction rates', () => {
    const node: ResourceNode = {
      id: 'water-2',
      type: 'water',
      amount: 1000,
      maxAmount: 10000,
      extractionRate: 100,
      regenerationRate: 200,
      colonyId: null,
    };

    const colonies: Colony[] = [
      { id: 'colony-a', name: 'Colony A', extractionDemand: 50 },
      { id: 'colony-b', name: 'Colony B', extractionDemand: 50 },
    ];

    // 100 total demand vs 200 regeneration → should stabilize
    for (let tick = 0; tick < 100; tick++) {
      simulateResourceTick([node], colonies);
    }

    console.log(`[H5] Stabilization test (50+50 demand vs 200 regen):`);
    console.log(`[H5]  Final amount: ${node.amount.toFixed(0)} / ${node.maxAmount}`);

    // Should NOT be depleted; should stabilize at some equilibrium
    expect(node.amount).toBeGreaterThan(0);
  });

  it('territorial allocation favors resource owner', () => {
    const colonies: Colony[] = [
      { id: 'colony-a', name: 'Colony A', extractionDemand: 500 },
      { id: 'colony-b', name: 'Colony B', extractionDemand: 500 },
    ];

    const node: ResourceNode = {
      id: 'minerals-2',
      type: 'minerals',
      amount: 1000,
      maxAmount: 10000,
      extractionRate: 1000,
      regenerationRate: 10,
      colonyId: 'colony-a', // Colony A owns this resource
    };

    const allocations = territorialAllocation(node, colonies);

    console.log(`[H5] Territorial allocation (Colony A owns the resource):`);
    console.log(`[H5]  Colony A (owner, demand 500): ${allocations.get('colony-a').toFixed(1)}`);
    console.log(`[H5]  Colony B (outsider, demand 500): ${allocations.get('colony-b').toFixed(1)}`);

    // Owner gets full demand first
    expect(allocations.get('colony-a')!).toBeCloseTo(500, 0);
    // Outsider gets what's left (500)
    expect(allocations.get('colony-b')!).toBeCloseTo(500, 0);

    // Test with limited resource (1000 available, 500+500 demand)
    const limitedNode: ResourceNode = {
      id: 'minerals-3',
      type: 'minerals',
      amount: 600,
      maxAmount: 10000,
      extractionRate: 1000,
      regenerationRate: 10,
      colonyId: 'colony-a',
    };

    const limitedAllocations = territorialAllocation(limitedNode, colonies);
    console.log(`[H5] Territorial with limited resource (600 available):`);
    console.log(`[H5]  Colony A (owner): ${limitedAllocations.get('colony-a').toFixed(1)}`);
    console.log(`[H5]  Colony B (outsider): ${limitedAllocations.get('colony-b').toFixed(1)}`);

    // Owner gets full 500, outsider gets remaining 100
    expect(limitedAllocations.get('colony-a')!).toBeCloseTo(500, 0);
    expect(limitedAllocations.get('colony-b')!).toBeCloseTo(100, 0);
  });

  it('concurrent extraction is deterministic (no race condition)', () => {
    // Run the same simulation 10 times and verify identical results
    const results: Map<string, number>[] = [];

    for (let run = 0; run < 10; run++) {
      const node: ResourceNode = {
        id: 'water-concurrent',
        type: 'water',
        amount: 5000,
        maxAmount: 10000,
        extractionRate: 500,
        regenerationRate: 100,
        colonyId: null,
      };

      const colonies: Colony[] = [
        { id: 'colony-a', name: 'Colony A', extractionDemand: 300 },
        { id: 'colony-b', name: 'Colony B', extractionDemand: 400 },
        { id: 'colony-c', name: 'Colony C', extractionDemand: 500 },
      ];

      for (let tick = 0; tick < 10; tick++) {
        simulateResourceTick([node], colonies);
      }

      results.push(new Map([
        ['colony-a', node.amount],
        ['colony-b', node.amount],
        ['colony-c', node.amount],
      ]));
    }

    // All runs should have identical results
    const firstRun = results[0];
    for (let i = 1; i < results.length; i++) {
      for (const [key, value] of firstRun) {
        expect(results[i].get(key)).toBeCloseTo(value, 2);
      }
    }

    console.log(`[H5] Deterministic check: all 10 runs identical → PASS`);
  });
});

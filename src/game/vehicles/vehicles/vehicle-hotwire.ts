// spec: GAME-VEHICLE-HOTWIRE-R001
// spec: GAME-VEHICLE-HOTWIRE-R002
// spec: GAME-VEHICLE-HOTWIRE-R003
// spec: GAME-VEHICLE-HOTWIRE-R004
// spec: GAME-VEHICLE-HOTWIRE-R005
// Hotwire system — initiation, progress, completion, failure, tool usage.

import type { InteractionResult, VehicleHotwireSystem } from './interfaces.js';

/**
 * Vehicle hotwire system implementation.
 * R001 — Initiate hotwire.
 * R002 — Track hotwire progress.
 * R003 — Complete hotwire.
 * R004 — Fail hotwire.
 * R005 — Use hotwire tool.
 */
export class VehicleHotwireSystemImpl implements VehicleHotwireSystem {
  private states: Map<string, HotwireState> = new Map();

  /** R001: Initiate hotwire. The game initiates a hotwire interaction. */
  initiate(vehicleId: string): InteractionResult {
    this.states.set(vehicleId, {
      inProgress: true,
      progress: 0,
      succeeded: false,
      failed: false,
      toolBonus: 0,
      baseChance: 0.35,
    });
    return { success: true, message: 'Hotwire started' };
  }

  /** R002: Track hotwire progress. The game tracks hotwire progress over time. */
  updateProgress(vehicleId: string, delta: number): boolean {
    const state = this.states.get(vehicleId);
    if (!state || !state.inProgress) return false;

    // 10% progress per second.
    const progressRate = 0.1;
    state.progress += progressRate * delta;

    if (state.progress >= 1) {
      return true;
    }
    return false;
  }

  /** R003: Complete hotwire. The game completes a hotwire and starts the vehicle. */
  complete(vehicleId: string): InteractionResult {
    const state = this.states.get(vehicleId);
    if (!state) {
      return { success: false, message: 'No active hotwire' };
    }

    if (state.failed) {
      return { success: false, message: 'Hotwire failed' };
    }

    // Check success: progress >= 1 AND random roll < baseChance + toolBonus.
    const successThreshold = state.baseChance + state.toolBonus;
    const roll = Math.random();

    if (state.progress >= 1 && roll < successThreshold) {
      state.succeeded = true;
      state.inProgress = false;
      return { success: true, message: 'Hotwire successful, vehicle started' };
    }

    state.failed = true;
    state.inProgress = false;
    return { success: false, message: 'Hotwire failed' };
  }

  /** R004: Fail hotwire. The game fails a hotwire attempt. */
  fail(vehicleId: string): InteractionResult {
    const state = this.states.get(vehicleId);
    if (!state) {
      return { success: false, message: 'No active hotwire' };
    }
    state.failed = true;
    state.inProgress = false;
    return { success: false, message: 'Hotwire failed' };
  }

  /** R005: Use hotwire tool. The game uses a hotwire tool to improve success chance. */
  useTool(vehicleId: string, toolBonus: number): void {
    const state = this.states.get(vehicleId);
    if (state) {
      state.toolBonus += toolBonus;
    }
  }
}

interface HotwireState {
  inProgress: boolean;
  progress: number;
  succeeded: boolean;
  failed: boolean;
  toolBonus: number;
  baseChance: number;
}

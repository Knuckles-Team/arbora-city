// spec: GAME-VEHICLE-DAMAGE-R001
// spec: GAME-VEHICLE-DAMAGE-R002
// spec: GAME-VEHICLE-DAMAGE-R003
// spec: GAME-VEHICLE-DAMAGE-R004
// spec: GAME-VEHICLE-DAMAGE-R005
// Vehicle damage system — apply, visualize, affect handling, smoke, destroy.

import type {
  VehicleDamageSystem,
  VehicleDamage,
} from './interfaces.js';

/**
 * Vehicle damage system implementation.
 * R001 — Apply vehicle damage.
 * R002 — Visualize damage.
 * R003 — Affect handling with damage.
 * R004 — Smoke from damage.
 * R005 — Destroy vehicle.
 */
export class VehicleDamageSystemImpl implements VehicleDamageSystem {
  private states: Map<string, VehicleDamage> = new Map();
  private panelNames = [
    'hood',
    'roof',
    'trunk',
    'front-bumper',
    'rear-bumper',
    'door-left-front',
    'door-right-front',
    'door-left-rear',
    'door-right-rear',
    'windshield',
  ];

  /** R001: Apply vehicle damage. The game applies damage to a vehicle on collision. */
  applyDamage(vehicleId: string, amount: number): VehicleDamage {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        totalDamage: 0,
        panels: this.panelNames.map((name) => ({
          name,
          damage: 0,
          visualChange: false,
        })),
        emitsSmoke: false,
        smokeParticles: 0,
        destroyed: false,
      });
    }

    const state = this.states.get(vehicleId)!;
    state.totalDamage = Math.min(100, state.totalDamage + amount);

    // Distribute damage across panels.
    const panelIndex = Math.floor(
      Math.random() * state.panels.length,
    );
    state.panels[panelIndex].damage = Math.min(
      100,
      state.panels[panelIndex].damage + amount,
    );
    if (state.panels[panelIndex].damage > 10) {
      state.panels[panelIndex].visualChange = true;
    }

    // Smoke threshold: 30%.
    if (state.totalDamage >= 30) {
      state.emitsSmoke = true;
      state.smokeParticles = Math.floor(state.totalDamage / 10);
    }

    // Destroy threshold: 100%.
    if (state.totalDamage >= 100) {
      state.destroyed = true;
    }

    return state;
  }

  /** R002: Visualize damage. The game shows damage visually on the vehicle model. */
  getVisualization(vehicleId: string): VehicleDamage {
    return this.states.get(vehicleId) ?? {
      totalDamage: 0,
      panels: [],
      emitsSmoke: false,
      smokeParticles: 0,
      destroyed: false,
    };
  }

  /** R003: Affect handling with damage. The game degrades vehicle handling as damage increases. */
  getHandlingDegradation(vehicleId: string): number {
    const state = this.states.get(vehicleId);
    if (!state) return 1;

    // Linear degradation: 100% damage = 0 handling.
    return Math.max(0, 1 - state.totalDamage / 100);
  }

  /** R004: Smoke from damage. The game generates smoke from a damaged vehicle. */
  shouldEmitSmoke(vehicleId: string): boolean {
    const state = this.states.get(vehicleId);
    return state ? state.emitsSmoke : false;
  }

  /** R005: Destroy vehicle. The game destroys a vehicle when damage exceeds threshold. */
  isDestroyed(vehicleId: string): boolean {
    const state = this.states.get(vehicleId);
    return state ? state.destroyed : false;
  }
}

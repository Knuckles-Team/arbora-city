// spec: GAME-VEHICLE-HORN-R001
// spec: GAME-VEHICLE-HORN-R002
// spec: GAME-VEHICLE-HORN-R003
// Vehicle horn system — activate, deactivate, duration.

/**
 * Vehicle horn system implementation.
 * R001 — Activate vehicle horn.
 * R002 — Deactivate vehicle horn.
 * R003 — Set horn duration.
 */
export class VehicleHornSystemImpl {
  private states: Map<string, HornState> = new Map();

  /** R001: Activate vehicle horn. The game activates the vehicle horn sound. */
  activate(vehicleId: string): void {
    const state = this.ensureState(vehicleId);
    state.active = true;
    state.activatedAt = Date.now();
  }

  /** R002: Deactivate vehicle horn. The game stops the vehicle horn sound. */
  deactivate(vehicleId: string): void {
    const state = this.ensureState(vehicleId);
    state.active = false;
  }

  /** R003: Set horn duration. The game sets the maximum horn duration. */
  setDuration(vehicleId: string, durationMs: number): void {
    const state = this.ensureState(vehicleId);
    state.maxDuration = durationMs;
  }

  /** Check if horn is currently active (including auto-expiry). */
  isActive(vehicleId: string): boolean {
    const state = this.ensureState(vehicleId);
    if (!state.active) return false;
    if (state.maxDuration > 0) {
      const elapsed = Date.now() - state.activatedAt;
      if (elapsed >= state.maxDuration) {
        state.active = false;
        return false;
      }
    }
    return state.active;
  }

  private ensureState(vehicleId: string): HornState {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        active: false,
        activatedAt: 0,
        maxDuration: 3000, // 3 seconds default.
      });
    }
    return this.states.get(vehicleId)!;
  }
}

interface HornState {
  active: boolean;
  activatedAt: number;
  maxDuration: number;
}

// spec: GAME-VEHICLE-RADIO-R001
// spec: GAME-VEHICLE-RADIO-R002
// spec: GAME-VEHICLE-RADIO-R003
// spec: GAME-VEHICLE-RADIO-R004
// Vehicle radio system — channel, play, static, volume.

import type { VehicleRadio, VehicleRadioSystem } from './interfaces.js';

/**
 * Vehicle radio system implementation.
 * R001 — Set radio channel.
 * R002 — Play radio channel.
 * R003 — Add radio static.
 * R004 — Set radio volume.
 */
export class VehicleRadioSystemImpl implements VehicleRadioSystem {
  private states: Map<string, VehicleRadio> = new Map();

  /** R001: Set radio channel. The game sets the vehicle radio channel. */
  setChannel(vehicleId: string, channel: number): void {
    this.ensureState(vehicleId).channel = channel;
  }

  /** R002: Play radio channel. The game plays a radio channel audio stream. */
  playChannel(vehicleId: string, playing: boolean): void {
    this.ensureState(vehicleId).playing = playing;
  }

  /** R003: Add radio static. The game adds static noise to radio audio. */
  setStaticLevel(vehicleId: string, level: number): void {
    this.ensureState(vehicleId).staticLevel = level;
  }

  /** R004: Set radio volume. The game sets the radio volume level. */
  setVolume(vehicleId: string, volume: number): void {
    this.ensureState(vehicleId).volume = Math.max(0, Math.min(1, volume));
  }

  /** Get current radio state. */
  getRadioState(vehicleId: string): VehicleRadio {
    return this.ensureState(vehicleId);
  }

  private ensureState(vehicleId: string): VehicleRadio {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        channel: 0,
        channelCount: 10,
        playing: false,
        staticLevel: 0,
        volume: 0.7,
      });
    }
    return this.states.get(vehicleId)!;
  }
}

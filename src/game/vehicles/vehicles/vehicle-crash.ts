// spec: CITY-DRIVING-R003.5
// spec: CITY-DRIVING-R003.5
// spec: CITY-DRIVING-R008.3
// Vehicle crash system — detect, damage calculation, sound.

import type { CrashEvent } from './interfaces.js';

import { dcos } from '../../../engine/arch/detmath'
/**
 * Vehicle crash system implementation.
 * R001 — Detect vehicle crash.
 * R002 — Calculate crash damage.
 * R003 — Play crash sound.
 */
export class VehicleCrashSystemImpl {
  private impactThreshold = 5; // speed units at which a crash is detected.

  /** R001: Detect vehicle crash. The game detects a vehicle crash event. */
  detect(impactSpeed: number, _impactAngle: number): boolean {
    return impactSpeed >= this.impactThreshold;
  }

  /** R002: Calculate crash damage. The game calculates damage based on crash impact. */
  calculateDamage(impactSpeed: number, impactAngle: number): number {
    // Damage scales with impact speed and angle (head-on is worst).
    const angleFactor = dcos(impactAngle); // 1 = head-on, 0 = glancing.
    const damage = impactSpeed * 2 * (0.5 + 0.5 * angleFactor);
    return Math.min(100, Math.max(0, damage));
  }

  /** R003: Play crash sound. The game plays a crash sound effect. */
  playSound(_impactSpeed: number): boolean {
    // In a real implementation this plays an audio clip.
    return true;
  }

  /** Get a full crash event from speed and angle. */
  getCrashEvent(impactSpeed: number, impactAngle: number): CrashEvent {
    return {
      impactSpeed,
      impactAngle,
      position: { x: 0, y: 0, z: 0 },
      damage: this.calculateDamage(impactSpeed, impactAngle),
      soundRequired: impactSpeed >= this.impactThreshold,
    };
  }
}

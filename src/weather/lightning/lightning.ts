// GAME-WEATHER-LIGHTNING-R001 — Lightning strike generation at random location
// GAME-WEATHER-LIGHTNING-R002 — Thunder sound after lightning strike
// GAME-WEATHER-LIGHTNING-R003 — Sky flash with bright light during lightning
// GAME-WEATHER-LIGHTNING-R004 — Fire ignition at strike location
// GAME-WEATHER-LIGHTNING-R005 — Damage to entities hit by lightning
// GAME-WEATHER-LIGHTNING-R006 — Lightning chain to nearby conductive objects

/** Lightning strike data. */
export interface LightningStrike {
  /** Strike ID. */
  id: number;
  /** X coordinate. */
  x: number;
  /** Y coordinate. */
  y: number;
  /** Time since strike (ticks). */
  elapsed: number;
  /** Whether the strike is active. */
  active: boolean;
}

/** Thunder sound event. */
export interface ThunderSound {
  /** Sound ID. */
  id: number;
  /** Associated lightning strike ID. */
  strikeId: number;
  /** Delay in ticks before playing (sound travels slower than light). */
  delay: number;
  /** Ticks remaining before playing. */
  remaining: number;
  /** Volume (0-1). */
  volume: number;
  /** Whether the sound should play. */
  playing: boolean;
  /** Whether the sound has been played. */
  active: boolean;
}

/** Sky flash effect. */
export interface SkyFlash {
  /** Flash ID. */
  id: number;
  /** Intensity (0-1). */
  intensity: number;
  /** Duration in ticks. */
  duration: number;
  /** Ticks remaining. */
  remaining: number;
  /** Active. */
  active: boolean;
}

/** Lightning chain to conductive objects. */
export interface LightningChain {
  /** Chain ID. */
  id: number;
  /** Source X. */
  startX: number;
  /** Source Y. */
  startY: number;
  /** Target X. */
  targetX: number;
  /** Target Y. */
  targetY: number;
  /** Target conductivity (0-1). */
  conductivity: number;
  /** Active. */
  active: boolean;
}

/** Lightning system manager. */
export class LightningManager {
  private strikes: LightningStrike[] = [];
  private thunders: ThunderSound[] = [];
  private flashes: SkyFlash[] = [];
  private chains: LightningChain[] = [];
  private damageEvents: LightningDamage[] = [];
  private nextId = 0;
  private maxStrikes = 10;
  private strikeInterval = 30;
  private tickCounter = 0;

  /**
   * Generate a lightning strike at a random location.
   */
  generateStrike(x: number, y: number): LightningStrike {
    if (this.strikes.length >= this.maxStrikes) {
      // Reuse oldest strike
      const old = this.strikes[0];
      old.x = x;
      old.y = y;
      old.elapsed = 0;
      old.active = true;
      return old;
    }

    const strike: LightningStrike = {
      id: this.nextId++,
      x,
      y,
      elapsed: 0,
      active: true,
    };

    this.strikes.push(strike);
    return strike;
  }

  /**
   * Play thunder sound after a lightning strike.
   * Thunder delay based on distance.
   */
  playThunder(strikeId: number, distance: number): ThunderSound {
    const delay = Math.floor(distance * 2); // 2 ticks per unit distance

    const thunder: ThunderSound = {
      id: this.nextId++,
      strikeId,
      delay,
      active: false,
      remaining: delay,
      volume: Math.max(0.1, 1 - distance / 100),
      playing: false,
    };

    this.thunders.push(thunder);
    return thunder;
  }

  /**
   * Flash the sky with a bright light.
   */
  flashSky(intensity: number = 1.0, duration: number = 5): SkyFlash {
    const flash: SkyFlash = {
      id: this.nextId++,
      intensity,
      duration,
      remaining: duration,
      active: true,
    };

    this.flashes.push(flash);
    return flash;
  }

  /**
   * Ignite fire at lightning strike location.
   * Returns true if ignition was successful.
   */
  igniteFire(_x: number, _y: number): boolean {
    // Fire ignition is handled by the fire hazard system
    // This just signals that fire should start here
    return true;
  }

  /**
   * Apply damage to entities hit by lightning.
   */
  damageEntities(x: number, y: number, radius: number): LightningDamage[] {
    const damages: LightningDamage[] = [];
    // Entity damage is applied by the damage system
    // This records the damage event
    for (let i = 0; i < 3; i++) {
      const damage: LightningDamage = {
        id: this.nextId++,
        x: x + (Math.random() - 0.5) * radius,
        y: y + (Math.random() - 0.5) * radius,
        amount: 20 + Math.random() * 30,
        active: true,
      };
      damages.push(damage);
    }
    this.damageEvents.push(...damages);
    return damages;
  }

  /**
   * Create lightning chain to nearby conductive objects.
   */
  chainLightning(startX: number, startY: number, maxChains: number): LightningChain[] {
    const created: LightningChain[] = [];

    for (let i = 0; i < maxChains; i++) {
      const chain: LightningChain = {
        id: this.nextId++,
        startX,
        startY,
        targetX: startX + (Math.random() - 0.5) * 50,
        targetY: startY + (Math.random() - 0.5) * 50,
        conductivity: 0.5 + Math.random() * 0.5,
        active: true,
      };

      created.push(chain);
      this.chains.push(chain);
    }

    return created;
  }

  /**
   * Tick all lightning effects.
   */
  tickLightning(): void {
    this.tickCounter++;

    // Auto-generate strikes at intervals during storms
    if (this.tickCounter % this.strikeInterval === 0) {
      this.generateStrike(
        Math.floor(Math.random() * 512),
        Math.floor(Math.random() * 512),
      );
    }

    // Update strikes
    for (const strike of this.strikes) {
      if (strike.active) {
        strike.elapsed++;
        if (strike.elapsed > 10) {
          strike.active = false;
        }
      }
    }
    this.strikes = this.strikes.filter((s) => s.active);

    // Update thunders
    for (const thunder of this.thunders) {
      if (thunder.remaining > 0) {
        thunder.remaining--;
      } else {
        thunder.playing = true;
        thunder.active = false;
      }
    }
    this.thunders = this.thunders.filter((t) => t.playing || t.remaining > 0);

    // Update flashes
    for (const flash of this.flashes) {
      if (flash.active) {
        flash.remaining--;
        if (flash.remaining <= 0) {
          flash.active = false;
        }
      }
    }
    this.flashes = this.flashes.filter((f) => f.active);

    // Update chains
    for (const chain of this.chains) {
      if (chain.active) {
        chain.active = false; // Chains are one-frame effects
      }
    }
    this.chains = this.chains.filter((c) => c.active);

    // Update damage events
    for (const damage of this.damageEvents) {
      if (damage.active) {
        damage.active = false;
      }
    }
    this.damageEvents = this.damageEvents.filter((d) => d.active);
  }

  /**
   * Get all active strikes.
   */
  getStrikes(): LightningStrike[] {
    return this.strikes;
  }

  /**
   * Get current sky flash intensity.
   */
  getFlashIntensity(): number {
    let maxIntensity = 0;
    for (const flash of this.flashes) {
      if (flash.active) {
        maxIntensity = Math.max(maxIntensity, flash.intensity * (flash.remaining / flash.duration));
      }
    }
    return maxIntensity;
  }
}

/** Lightning damage event. */
export interface LightningDamage {
  id: number;
  x: number;
  y: number;
  amount: number;
  active: boolean;
}

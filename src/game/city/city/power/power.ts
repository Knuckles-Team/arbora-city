// GAME-CITY-POWER-R001 — Power generation for the city grid
// GAME-CITY-POWER-R002 — Power distribution to city blocks
// GAME-CITY-POWER-R003 — Power blackout trigger
// GAME-CITY-POWER-R004 — Power restoration after blackout
// GAME-CITY-POWER-R005 — Darken areas during power outage
// GAME-CITY-POWER-R006 — Blackout caused by specific events

/** Power grid state. */
export const PowerState = {
  Online: 'online',
  Blackout: 'blackout',
  Restoring: 'restoring',
} as const;
export type PowerState = (typeof PowerState)[keyof typeof PowerState];

/** City block powered state. */
export interface CityBlock {
  id: number;
  x: number;
  y: number;
  powered: boolean;
  /** Block name or identifier. */
  name: string;
}

/** Power system manager. */
export class PowerManager {
  private state: PowerState = PowerState.Online;
  private blocks: CityBlock[] = [];
  private nextBlockId = 0;
  private blackoutCause: string | null = null;
  private blackoutTime: number = 0;

  /**
   * Generate power for the city grid.
   * Returns true if power is generated successfully.
   */
  generate(): boolean {
    this.state = PowerState.Online;
    this.blackoutCause = null;

    // Power all blocks
    for (const block of this.blocks) {
      block.powered = true;
    }

    return true;
  }

  /**
   * Distribute power to city blocks.
   */
  distribute(): void {
    if (this.state !== PowerState.Online) return;

    for (const block of this.blocks) {
      block.powered = true;
    }
  }

  /**
   * Add a city block to the power grid.
   */
  addBlock(x: number, y: number, name: string): CityBlock {
    const block: CityBlock = {
      id: this.nextBlockId++,
      x,
      y,
      powered: true,
      name,
    };
    this.blocks.push(block);
    return block;
  }

  /**
   * Trigger a power blackout event.
   */
  triggerBlackout(): void {
    this.state = PowerState.Blackout;
    this.blackoutTime = Date.now();

    // Darken all blocks
    for (const block of this.blocks) {
      block.powered = false;
    }
  }

  /**
   * Cause a blackout due to a specific event.
   */
  causeBlackout(cause: string): void {
    this.blackoutCause = cause;
    this.triggerBlackout();
  }

  /**
   * Restore power after a blackout.
   */
  restorePower(): boolean {
    if (this.state !== PowerState.Blackout) return false;

    this.state = PowerState.Restoring;

    // Simulate restoration over time
    setTimeout(() => {
      this.state = PowerState.Online;
      this.distribute();
    }, 1000); // 1 second for MVP

    return true;
  }

  /**
   * Darken an area during power outage.
   * Updates lighting state for a specific block.
   */
  darkenBlock(blockId: number): boolean {
    const block = this.blocks.find((b) => b.id === blockId);
    if (!block) return false;

    block.powered = false;
    return true;
  }

  /**
   * Get current power state.
   */
  getState(): PowerState {
    return this.state;
  }

  /**
   * Get all city blocks.
   */
  getBlocks(): CityBlock[] {
    return this.blocks;
  }

  /**
   * Check if a block is powered.
   */
  isBlockPowered(blockId: number): boolean {
    return this.blocks.find((b) => b.id === blockId)?.powered ?? false;
  }

  /**
   * Get the blackout cause if active.
   */
  getBlackoutCause(): string | null {
    return this.blackoutCause;
  }

  /**
   * Get blackout duration in milliseconds.
   */
  getBlackoutDuration(): number {
    if (this.state === PowerState.Blackout) {
      return Date.now() - this.blackoutTime;
    }
    return 0;
  }
}

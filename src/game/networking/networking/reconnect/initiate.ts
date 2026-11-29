// <GAME-NETWORKING-RECONNECT-R001>
import { ExponentialBackoff } from './backoff.js';

/** Initiates reconnection attempts with backoff, up to a limit. */
export class ReconnectInitiator {
  private tries = 0;
  private readonly backoff: ExponentialBackoff;
  private readonly maxTries: number;
  constructor(maxTries = 5, backoff = new ExponentialBackoff()) { this.maxTries = maxTries; this.backoff = backoff; }
  /** Delay before the next attempt in ms, or null when attempts are exhausted. */
  nextAttempt(): number | null {
    if (this.tries >= this.maxTries) return null;
    this.tries += 1;
    return this.backoff.next();
  }
  succeeded(): void { this.tries = 0; this.backoff.reset(); }
}

// <GAME-NETWORKING-NAT-R008>
import type { P2PConnection } from './p2p.js';

/** Handles a dropped peer connection, retrying a bounded number of times. */
export class ConnectionDropHandler {
  private attempts = 0;
  private readonly maxAttempts: number;
  constructor(maxAttempts = 3) { this.maxAttempts = maxAttempts; }
  /** Returns true when a retry should be made, false once attempts are exhausted (the connection is then closed). */
  onDrop(conn: P2PConnection): boolean {
    if (this.attempts >= this.maxAttempts) { conn.close(); return false; }
    this.attempts += 1;
    return true;
  }
  reset(): void { this.attempts = 0; }
}

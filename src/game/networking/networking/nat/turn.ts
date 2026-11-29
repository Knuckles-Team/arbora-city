// <GAME-NETWORKING-NAT-R006>
import type { IceCandidate } from './gather.js';
import type { P2PConnection } from './p2p.js';

/** Falls back to a TURN relay candidate when a direct connection fails. */
export class TurnRelay {
  private readonly relayAddress: string;
  private readonly relayPort: number;
  constructor(relayAddress: string, relayPort: number) { this.relayAddress = relayAddress; this.relayPort = relayPort; }
  /** The relay candidate used for fallback. */
  candidate(): IceCandidate { return { address: this.relayAddress, port: this.relayPort, kind: 'relay', priority: 0 }; }
  /** Re-connect a failed direct connection through the relay; returns true when a fallback was started. */
  fallback(conn: P2PConnection): boolean {
    if (conn.state !== 'failed') return false;
    conn.connect(this.candidate());
    return true;
  }
}

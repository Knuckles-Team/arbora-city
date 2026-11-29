// <GAME-NETWORKING-NAT-R005>
import type { IceCandidate } from './gather.js';

export type P2PState = 'idle' | 'connecting' | 'connected' | 'failed' | 'closed';

/** A peer-to-peer connection established over a selected candidate pair. */
export class P2PConnection {
  private current: P2PState = 'idle';
  private remote: IceCandidate | null = null;
  get state(): P2PState { return this.current; }
  get remoteCandidate(): IceCandidate | null { return this.remote; }
  /** Begin connecting over a candidate; the attempt resolves through `complete`. */
  connect(remote: IceCandidate): void {
    if (this.current === 'connecting' || this.current === 'connected') return;
    this.remote = remote;
    this.current = 'connecting';
  }
  complete(success: boolean): void {
    if (this.current === 'connecting') this.current = success ? 'connected' : 'failed';
  }
  close(): void { this.current = 'closed'; }
}

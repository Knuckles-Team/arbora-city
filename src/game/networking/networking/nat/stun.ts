// <GAME-NETWORKING-NAT-R001>
/** Result of a STUN binding request. */
export interface StunResult { publicAddress: string; publicPort: number; }

/** Discovers the public address of this peer through an injected STUN binding transport. */
export class StunDiscoverer {
  private readonly bind: () => Promise<StunResult>;
  private cached: StunResult | null = null;
  constructor(bind: () => Promise<StunResult>) { this.bind = bind; }
  /** Discover (and cache) the public address. */
  async discover(): Promise<StunResult> {
    if (!this.cached) this.cached = await this.bind();
    return this.cached;
  }
  /** Forget the cached address so the next call re-queries. */
  invalidate(): void { this.cached = null; }
}

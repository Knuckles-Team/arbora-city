// <GAME-NETWORKING-NAT-PUNCH-R003>
/** Tracks open NAT holes to remote peers and expires idle ones. */
export class HolepunchOpener {
  private readonly holes = new Map<string, number>();
  private readonly ttlMs: number;
  constructor(ttlMs = 30000) { this.ttlMs = ttlMs; }
  open(peerId: string, now = Date.now()): void { this.holes.set(peerId, now); }
  isOpen(peerId: string, now = Date.now()): boolean {
    const at = this.holes.get(peerId);
    if (at === undefined) return false;
    if (now - at > this.ttlMs) { this.holes.delete(peerId); return false; }
    return true;
  }
}

// <GAME-NETWORKING-NAT-R002>
/** A local or reflexive transport address candidate. */
export interface IceCandidate { address: string; port: number; kind: 'host' | 'srflx' | 'relay'; priority: number; }

const KIND_PRIORITY = { host: 126, srflx: 100, relay: 0 } as const;

/** Gathers ICE candidates from local interface addresses. */
export class CandidateGatherer {
  private readonly candidates: IceCandidate[] = [];
  /** Add a candidate; duplicates by address, port and kind are ignored. */
  add(address: string, port: number, kind: IceCandidate['kind']): IceCandidate {
    const found = this.candidates.find((c) => c.address === address && c.port === port && c.kind === kind);
    if (found) return found;
    const c: IceCandidate = { address, port, kind, priority: KIND_PRIORITY[kind] };
    this.candidates.push(c);
    return c;
  }
  /** Candidates ordered best first. */
  list(): IceCandidate[] { return [...this.candidates].sort((a, b) => b.priority - a.priority); }
}

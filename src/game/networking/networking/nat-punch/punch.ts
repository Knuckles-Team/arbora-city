// <GAME-NETWORKING-NAT-PUNCH-R002>
import type { NatType } from './detect.js';

/** Decides whether a direct punchthrough is feasible between two NAT types. */
export class PunchthroughProtocol {
  canPunch(a: NatType, b: NatType): boolean { return !(a === 'symmetric' && (b === 'symmetric' || b === 'restricted')) && !(b === 'symmetric' && a === 'restricted'); }
  /** Simultaneous-open schedule: both peers send probes at the same agreed time. */
  schedule(now: number, rttMs: number): { startAt: number; probes: number } { return { startAt: now + rttMs, probes: 5 }; }
}

// <GAME-NETWORKING-NAT-PUNCH-R001>
export type NatType = 'open' | 'full-cone' | 'restricted' | 'symmetric';

/** Detects NAT type from mapped ports observed by two STUN servers and a filtering probe. */
export class NatTypeDetector {
  detect(input: { publicPortA: number | null; publicPortB: number | null; localPort: number; unsolicitedReachable: boolean }): NatType {
    const { publicPortA, publicPortB, localPort, unsolicitedReachable } = input;
    if (publicPortA === null) return 'symmetric';
    if (publicPortB !== null && publicPortA !== publicPortB) return 'symmetric';
    if (publicPortA === localPort && unsolicitedReachable) return 'open';
    return unsolicitedReachable ? 'full-cone' : 'restricted';
  }
}

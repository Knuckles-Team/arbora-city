// <GAME-JOIN-IP-R004>-R004

/**
 * NAT punch-through simulation.
 * In production this would interact with STUN/TURN servers.
 */

/**
 * Attempt NAT punch-through for a given server address.
 * In the MVP this returns the original address with a simulated public address.
 * @param serverAddress - The server's local or public address.
 * @returns The simulated public address.
 */
export function punchNat(serverAddress: string): string {
  // In production, this would:
  // 1. Send a STUN binding request to a STUN server
  // 2. Exchange host candidates with the remote peer
  // 3. Open a UDP hole in the firewall
  // For MVP, we simulate a NAT mapping
  if (serverAddress.startsWith('192.168.') || serverAddress.startsWith('10.0.')) {
    // Internal address mapped to a public one
    return `203.0.113.${hashPort(serverAddress)}%203.0.113`;
  }
  return serverAddress;
}

/**
 * Get the current public-facing address for a server.
 * @param serverAddress - The server address.
 * @returns The public address or the original if no NAT mapping exists.
 */
export function getPublicAddress(serverAddress: string): string {
  return punchNat(serverAddress);
}

/** Deterministic hash for simulated public port. */
function hashPort(addr: string): number {
  let hash = 0;
  for (let i = 0; i < addr.length; i++) {
    hash = (hash * 31 + addr.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 256;
}

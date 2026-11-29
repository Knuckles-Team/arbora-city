// <GAME-JOIN-IP-R003>-R003

/**
 * IP blocklist management.
 * Stores blocked IP addresses in memory.
 */

const blockedIps: Set<string> = new Set();

/**
 * Add an IP address to the blocklist.
 * @param ip - The IP address or hostname to block.
 */
export function addBlockedIp(ip: string): void {
  blockedIps.add(ip);
}

/**
 * Remove an IP address from the blocklist.
 * @param ip - The IP address or hostname to unblock.
 */
export function removeBlockedIp(ip: string): void {
  blockedIps.delete(ip);
}

/**
 * Check if an IP address is blocked.
 * @param ip - The IP address or hostname to check.
 * @returns true if the address is blocked.
 */
export function isBlocked(ip: string): boolean {
  return blockedIps.has(ip);
}

/**
 * Get all currently blocked IPs.
 * @returns Array of blocked addresses.
 */
export function getBlockedIps(): string[] {
  return Array.from(blockedIps);
}

/**
 * Clear the entire blocklist.
 */
export function clearBlocklist(): void {
  blockedIps.clear();
}

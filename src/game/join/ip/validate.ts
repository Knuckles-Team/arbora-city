// <GAME-JOIN-IP-R002>-R002

import type { IpRestriction } from '../../types/join.js';

/** Default IP restriction settings. */
const defaultRestrictions: IpRestriction = {
  blockedIps: new Set(),
  allowedRegions: [],
  maxConnectionsPerIp: 5,
};

/** Mutable IP restriction configuration. */
let restrictions: IpRestriction = { ...defaultRestrictions };

/**
 * Validate an IP address format (IPv4 dotted-quad or hostname).
 * @param address - The address string to validate.
 * @returns true if the format is valid.
 */
export function validateAddress(address: string): boolean {
  // IPv4 dotted-quad validation
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = address.match(ipv4Regex);
  if (match) {
    for (let i = 1; i <= 4; i++) {
      const octet = parseInt(match[i], 10);
      if (octet < 0 || octet > 255) {
        return false;
      }
    }
    return true;
  }

  // Hostname validation (simplified)
  if (address.length > 253) return false;
  const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?)*$/;
  return hostnameRegex.test(address);
}

/**
 * Format an address for display (ensure port suffix).
 * @param address - The IP or hostname.
 * @param port - The port number.
 * @returns The formatted address string.
 */
export function formatAddress(address: string, port: number): string {
  return `${address}:${port}`;
}

/**
 * Set the IP restriction configuration.
 * @param config - The restriction configuration.
 */
export function setIpRestrictions(config: Partial<IpRestriction>): void {
  restrictions = { ...restrictions, ...config };
}

/**
 * Get the current IP restriction configuration.
 */
export function getIpRestrictions(): IpRestriction {
  return { ...restrictions, blockedIps: new Set(restrictions.blockedIps) };
}

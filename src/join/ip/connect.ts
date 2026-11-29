// <GAME-JOIN-IP-R001>-R001

import type { IpConnectResult } from '../../types/join.js';
import { validateAddress, formatAddress } from './validate.js';
import { isBlocked } from './blocklist.js';
import { getPublicAddress } from './punchthrough.js';

/** Currently connected WebSocket connection (mock). */
let activeConnection: { address: string; port: number; connected: boolean } | null = null;

/**
 * Establish a direct connection to a server via IP address.
 * @param address - The server IP address (hostname or dotted quad).
 * @param port - The server port.
 * @returns The connection result.
 */
export function connectDirect(address: string, port: number): IpConnectResult {
  // Validate address format
  if (!validateAddress(address)) {
    return { connected: false, serverAddress: address, port, error: 'Invalid address format' };
  }

  // Check blocklist
  if (isBlocked(address)) {
    return {
      connected: false,
      serverAddress: address,
      port,
      error: 'IP address is blocked',
    };
  }

  // Attempt NAT punch-through to get public address
  const publicAddr = getPublicAddress(address);

  // In production, this would create a WebSocket connection
  // For MVP we simulate the connection
  activeConnection = {
    address: publicAddr,
    port,
    connected: true,
  };

  // Simulate latency based on address (deterministic)
  const simulatedLatency = Math.abs(hashString(address)) % 200 + 10;

  return {
    connected: true,
    serverAddress: publicAddr,
    port,
    latencyMs: simulatedLatency,
  };
}

/**
 * Disconnect from the current server.
 */
export function disconnect(): void {
  if (activeConnection) {
    activeConnection.connected = false;
    activeConnection = null;
  }
}

/**
 * Check if currently connected.
 */
export function isConnected(): boolean {
  return activeConnection !== null && activeConnection.connected;
}

/**
 * Get the active connection info.
 */
export function getConnection(): typeof activeConnection {
  return activeConnection;
}

/** Deterministic hash for simulated latency. */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return hash;
}

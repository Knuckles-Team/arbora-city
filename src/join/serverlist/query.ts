// <GAME-JOIN-SERVERLIST-R001>-R001

import type { ServerEntry } from '../../types/join.js';

/** In-memory server list store (simulates server discovery). */
const serverList: ServerEntry[] = [
  {
    serverId: 'srv-city-001',
    name: 'Downtown Rush',
    description: 'Fast-paced city center gameplay',
    address: '198.51.100.1',
    port: 7654,
    playerCount: 12,
    maxPlayers: 32,
    gameMode: 'team_deathmatch',
    region: 'US-East',
    ping: 45,
    rating: 4.5,
    ratedBy: 128,
    favorites: ['player-001', 'player-002'],
  },
  {
    serverId: 'srv-city-002',
    name: 'Suburban Patrol',
    description: 'Law enforcement simulation',
    address: '198.51.100.2',
    port: 7654,
    playerCount: 24,
    maxPlayers: 48,
    gameMode: 'capture_flag',
    region: 'US-West',
    ping: 89,
    rating: 3.8,
    ratedBy: 64,
    favorites: ['player-003'],
  },
  {
    serverId: 'srv-city-003',
    name: 'Free for All Arena',
    description: 'No rules, just fighting',
    address: '203.0.113.50',
    port: 7654,
    playerCount: 5,
    maxPlayers: 16,
    gameMode: 'free_for_all',
    region: 'EU-West',
    ping: 120,
    rating: 4.1,
    ratedBy: 256,
    favorites: [],
  },
  {
    serverId: 'srv-city-004',
    name: 'Night Ops',
    description: 'Tactical combat at night',
    address: '203.0.113.51',
    port: 7654,
    playerCount: 30,
    maxPlayers: 32,
    gameMode: 'team_deathmatch',
    region: 'US-East',
    ping: 35,
    rating: 4.9,
    ratedBy: 512,
    favorites: ['player-001', 'player-004', 'player-005'],
  },
  {
    serverId: 'srv-city-005',
    name: 'Desert Storm',
    description: 'Desert map survival mode',
    address: '198.51.100.10',
    port: 7654,
    playerCount: 8,
    maxPlayers: 64,
    gameMode: 'survival',
    region: 'Asia-East',
    ping: 200,
    rating: 3.5,
    ratedBy: 32,
    favorites: [],
  },
];

/**
 * Query the public server list for available servers.
 * Returns a snapshot of the current server list.
 * @returns The server list (read-only).
 */
export function queryServerList(): ReadonlyArray<ServerEntry> {
  return [...serverList]; // Return a copy to prevent mutation
}

/**
 * Register a new server in the list.
 * @param server - The server to register.
 */
export function registerServer(server: ServerEntry): void {
  serverList.push(server);
}

/**
 * Remove a server from the list.
 * @param serverId - The server ID to remove.
 * @returns true if the server was found and removed.
 */
export function unregisterServer(serverId: string): boolean {
  const index = serverList.findIndex((s) => s.serverId === serverId);
  if (index === -1) return false;
  serverList.splice(index, 1);
  return true;
}

/**
 * Get a single server by ID.
 * @param serverId - The server identifier.
 * @returns The server or undefined.
 */
export function getServer(serverId: string): ServerEntry | undefined {
  return serverList.find((s) => s.serverId === serverId);
}

/**
 * Refresh the server list (poll for updates).
 * In production, this would make a network request to the server browser service.
 * @returns The refreshed server list.
 */
export function refreshServerList(): ServerEntry[] {
  // In production: fetch from /api/servers endpoint
  // For MVP, return the current list with updated timestamps
  serverList.forEach((s) => {
    s.updatedAt = Date.now();
  });
  return [...serverList];
}

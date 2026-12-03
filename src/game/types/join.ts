// spec: CITY-ONLINE-R004.5
// spec: CITY-ONLINE-R004.6
// spec: CITY-ONLINE-R004.5
// spec: CITY-ONLINE-R004.6
// spec: CITY-ONLINE-R004.1
// spec: CITY-ONLINE-R004.1
// spec: CITY-ONLINE-R004.1
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.2
// spec: CITY-ONLINE-R004.3
// spec: CITY-ONLINE-R004.2
// <CITY-ONLINE-R004.2>-R008
// <CITY-ONLINE-R004.2>-R009
// <CITY-ONLINE-R004.2>-R010
// <CITY-ONLINE-R004.2>-R001
// <CITY-ONLINE-R004.2>-R002
// <CITY-ONLINE-R004.2>-R003
// <CITY-ONLINE-R004.2>-R004
// <CITY-ONLINE-R004.2>-R005
// <CITY-ONLINE-R004.2>-R006
// <CITY-ONLINE-R004.4>-R001
// <CITY-ONLINE-R004.4>-R002
// <CITY-ONLINE-R004.4>-R003
// <CITY-ONLINE-R004.4>-R004
// <CITY-ONLINE-R004.4>-R005
// <CITY-ONLINE-R004.4>-R006
// <CITY-ONLINE-R004.3>-R001
// <CITY-ONLINE-R004.3>-R002
// <CITY-ONLINE-R004.3>-R003
// <CITY-ONLINE-R004.3>-R004
// <CITY-ONLINE-R004.3>-R005
// <CITY-ONLINE-R004.3>-R006
// <CITY-ONLINE-R004.3>-R007
// <CITY-ONLINE-R004.3>-R008

/** Player credentials for authentication. */
export interface JoinCredentials {
  playerId: string;
  playerName: string;
  token: string;
}

/** Result of an authentication check. */
export interface AuthResult {
  valid: boolean;
  playerId?: string;
  error?: string;
  rateLimitRemaining?: number;
}

/** Rate-limit entry tracking per-source requests. */
export interface RateLimitEntry {
  source: string;
  count: number;
  windowStart: number;
  windowMs: number;
  maxRequests: number;
}

/** IP-based restriction configuration. */
export interface IpRestriction {
  blockedIps: Set<string>;
  allowedRegions: string[];
  maxConnectionsPerIp: number;
}

/** Direct IP connection result. */
export interface IpConnectResult {
  connected: boolean;
  serverAddress: string;
  port: number;
  latencyMs?: number;
  error?: string;
}

/** Lobby creation parameters. */
export interface LobbyCreateParams {
  name?: string;
  maxPlayers?: number;
  gameMode?: string;
  password?: string;
}

/** A member of a lobby. */
export interface LobbyMember {
  playerId: string;
  playerName: string;
  role: 'host' | 'member';
  joinedAt: number;
}

/** A lobby instance. */
export interface Lobby {
  lobbyId: string;
  code: string;
  link: string;
  name: string;
  maxPlayers: number;
  currentPlayers: number;
  gameMode: string;
  passwordRequired: boolean;
  hostPlayerId: string;
  hostPlayerName: string;
  createdAt: number;
  updatedAt: number;
  state: LobbyState;
  members: LobbyMember[];
}

/** Lobby lifecycle states. */
export const LobbyState = {
  Open: 'open',
  Full: 'full',
  Locked: 'locked',
  Closed: 'closed',
} as const;
export type LobbyState = (typeof LobbyState)[keyof typeof LobbyState];

/** Lobby join attempt result. */
export interface LobbyJoinResult {
  success: boolean;
  lobby?: Lobby;
  error?: string;
  requiredPassword?: boolean;
}

/** Lobby browsing filter. */
export interface LobbyFilter {
  gameMode?: string;
  minPlayers?: number;
  maxPlayers?: number;
  passwordRequired?: boolean;
}

/** Lobby update patch. */
export interface LobbyUpdatePatch {
  name?: string;
  maxPlayers?: number;
  gameMode?: string;
  password?: string;
}

/** Server entry for server list. */
export interface ServerEntry {
  serverId: string;
  name: string;
  description: string;
  address: string;
  port: number;
  playerCount: number;
  maxPlayers: number;
  gameMode: string;
  region: string;
  ping: number;
  rating: number;
  ratedBy: number;
  favorites: string[]; // player IDs who favorited
  updatedAt?: number;
}

/** Server list filter criteria. */
export interface ServerFilter {
  gameMode?: string;
  region?: string;
  minPlayers?: number;
  maxPlayers?: number;
  minRating?: number;
}

/** Server list sort criteria. */
export interface ServerSort {
  by: 'playerCount' | 'ping' | 'rating' | 'name';
  direction: 'asc' | 'desc';
}

/** Quick play state. */
export interface QuickPlayState {
  searching: boolean;
  selectedServer?: ServerEntry;
  startTime?: number;
  cancelled: boolean;
}

/** Server rating submission. */
export interface ServerRating {
  serverId: string;
  rating: number; // 1-5
  playerId: string;
}

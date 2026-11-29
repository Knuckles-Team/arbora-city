// spec: GAME-JOIN-AUTH-R001
// spec: GAME-JOIN-AUTH-R002
// spec: GAME-JOIN-AUTH-R003
// spec: GAME-JOIN-AUTH-R004
// spec: GAME-JOIN-IP-R001
// spec: GAME-JOIN-IP-R002
// spec: GAME-JOIN-IP-R003
// spec: GAME-JOIN-IP-R004
// spec: GAME-JOIN-LOBBY-R001
// spec: GAME-JOIN-LOBBY-R002
// spec: GAME-JOIN-LOBBY-R003
// spec: GAME-JOIN-LOBBY-R004
// spec: GAME-JOIN-LOBBY-R005
// spec: GAME-JOIN-LOBBY-R006
// spec: GAME-JOIN-LOBBY-R007
// <GAME-JOIN-LOBBY-R008>-R008
// <GAME-JOIN-LOBBY-R009>-R009
// <GAME-JOIN-LOBBY-R010>-R010
// <GAME-LOBBY-CREATE-R001>-R001
// <GAME-LOBBY-CREATE-R002>-R002
// <GAME-LOBBY-CREATE-R003>-R003
// <GAME-LOBBY-CREATE-R004>-R004
// <GAME-LOBBY-CREATE-R005>-R005
// <GAME-LOBBY-CREATE-R006>-R006
// <GAME-JOIN-QUICKPLAY-R001>-R001
// <GAME-JOIN-QUICKPLAY-R002>-R002
// <GAME-JOIN-QUICKPLAY-R003>-R003
// <GAME-JOIN-QUICKPLAY-R004>-R004
// <GAME-JOIN-QUICKPLAY-R005>-R005
// <GAME-JOIN-QUICKPLAY-R006>-R006
// <GAME-JOIN-SERVERLIST-R001>-R001
// <GAME-JOIN-SERVERLIST-R002>-R002
// <GAME-JOIN-SERVERLIST-R003>-R003
// <GAME-JOIN-SERVERLIST-R004>-R004
// <GAME-JOIN-SERVERLIST-R005>-R005
// <GAME-JOIN-SERVERLIST-R006>-R006
// <GAME-JOIN-SERVERLIST-R007>-R007
// <GAME-JOIN-SERVERLIST-R008>-R008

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

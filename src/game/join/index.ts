// <GAME-JOIN>-index
// Join system: IP, Lobby, QuickPlay, ServerList, Auth

export * as auth from './auth/index.js';
export * as ip from './ip/index.js';
export * as lobby from './lobby/index.js';
export * as quickplay from './quickplay/index.js';
export * as serverlist from './serverlist/index.js';

export { validateCredentials, authenticate } from './auth/validate.js';
export { checkRateLimit, recordRequest } from './auth/rate-limit.js';
export { connectDirect, disconnect, isConnected } from './ip/connect.js';
export { createLobby, getLobby, listLobbies } from './lobby/create.js';
export { joinByCode, joinByLink } from './lobby/join.js';
export { startQuickPlay, isSearching } from './quickplay/start.js';
export { cancelQuickPlay } from './quickplay/cancel.js';
export { queryServerList } from './serverlist/query.js';
export { filterServers } from './serverlist/filter.js';
export { sortServers } from './serverlist/sort.js';

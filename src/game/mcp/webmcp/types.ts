// spec: GAME-MCP-WEBMCP
// MCP WebMCP type definitions — WebSocket transport, connection management, protocol.

import type { JsonValue, JsonRpcRequest, JsonRpcResponse } from '../core/types.js';

/** WebSocket connection state */
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

/** WebMCP connection configuration */
export interface WebMcpConfig {
  url: string;
  reconnect: boolean;
  reconnectDelayMs: number;
  maxReconnectAttempts: number;
  heartbeatIntervalMs: number;
  messageTimeoutMs: number;
  maxMessageSize: number;
  compress: boolean;
}

/** WebMCP message frame */
export interface WebMcpMessage {
  type: 'request' | 'response' | 'notification' | 'error' | 'ping' | 'pong';
  id?: string;
  payload: JsonValue;
  timestamp: number;
  compressed?: boolean;
}

/** Client subscription for MCP events */
export interface ClientSubscription {
  clientId: string;
  topics: string[];
  registeredAt: number;
  lastActivity: number;
  pendingMessages: number;
}

/** WebMCP session */
export interface WebMcpSession {
  id: string;
  url: string;
  state: ConnectionState;
  config: WebMcpConfig;
  subscriptions: ClientSubscription[];
  pendingRequests: Map<string, { resolve: (value: JsonRpcResponse) => void; timeout: NodeJS.Timeout }>;
  messageBuffer: WebMcpMessage[];
  stats: {
    sent: number;
    received: number;
    errors: number;
    reconnections: number;
    droppedMessages: number;
  };
}

/** Connection events for MCP clients */
export type ConnectionEvent = 'open' | 'close' | 'error' | 'reconnect' | 'message' | 'heartbeat';

export type WebMcpHandler = (params: JsonValue) => Promise<JsonValue>;

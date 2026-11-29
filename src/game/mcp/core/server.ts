// spec: GAME-MCP-CORE-R001
// MCP server host — initializes and manages the MCP JSON-RPC server.

import type { JsonRpcRequest, JsonRpcResponse, ServerInfo, JsonValue } from './types.js';
import { createRegistry, type ToolRegistry } from './registry.js';
import { parseRequest, dispatchRequest, serializeResponse } from './jsonrpc.js';
import { registerTool } from './registry.js';

/** Default MCP server info */
const DEFAULT_SERVER_INFO: ServerInfo = {
  name: 'game-mcp-server',
  version: '0.1.0',
  capabilities: ['tools', 'notifications', 'requests'],
};

interface McpServer {
  info: ServerInfo;
  registry: ToolRegistry;
  running: boolean;
}

/**
 * Creates and initializes a new MCP server instance.
 * Hosts the JSON-RPC server infrastructure.
 * <GAME-MCP-CORE-R001>
 */
export function createServer(info?: Partial<ServerInfo>): McpServer {
  return {
    info: { ...DEFAULT_SERVER_INFO, ...info },
    registry: createRegistry(),
    running: false,
  };
}

/**
 * Starts the MCP server.
 * Enables the server to accept JSON-RPC requests.
 * <GAME-MCP-CORE-R001>
 */
export function startServer(server: McpServer): McpServer {
  server.running = true;
  return server;
}

/**
 * Stops the MCP server.
 * Disables incoming request processing.
 * <GAME-MCP-CORE-R001>
 */
export function stopServer(server: McpServer): McpServer {
  server.running = false;
  return server;
}

/**
 * Processes a JSON-RPC request string.
 * Parses, validates, routes, and serializes the response.
 * Only processes when the server is running.
 * <GAME-MCP-CORE-R001>
 */
export async function processRequest(
  server: McpServer,
  input: string,
): Promise<JsonRpcResponse> {
  if (!server.running) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32000, message: 'Server not running' },
      id: 'process',
    };
  }

  const parsed = parseRequest(input);

  // Handle parse errors directly
  if ('error' in parsed && 'jsonrpc' in parsed) {
    return parsed as JsonRpcResponse;
  }

  const request = parsed as JsonRpcRequest;
  return dispatchRequest(request, server.registry);
}

/**
 * Registers a tool with the server.
 * Shorthand for creating a registry and adding the tool.
 * <GAME-MCP-CORE-R001>
 */
export function registerToolOnServer(
  server: McpServer,
  tool: import('./types.js').McpTool,
  category?: string,
): McpServer | JsonRpcResponse {
  const result = registerTool(server.registry, tool, category);

  if ('error' in result && !('registry' in result)) {
    return result as JsonRpcResponse;
  }

  return server;
}

/**
 * Returns the server's current info and capability list.
 * <GAME-MCP-CORE-R001>
 */
export function getServerInfo(server: McpServer): ServerInfo {
  return server.info;
}

/**
 * Returns the server's running status.
 * <GAME-MCP-CORE-R001>
 */
export function isServerRunning(server: McpServer): boolean {
  return server.running;
}

/**
 * Returns a list of all registered tool names.
 * <GAME-MCP-CORE-R001>
 */
export function listRegisteredTools(server: McpServer): string[] {
  const { listTools } = require('./registry.js');
  return (listTools as (registry: ToolRegistry) => string[])(server.registry);
}

/**
 * Exports the full server state for serialization.
 * <GAME-MCP-CORE-R001>
 */
export function serializeServer(server: McpServer): string {
  return JSON.stringify({
    info: server.info,
    running: server.running,
    toolCount: server.registry.size,
  });
}

/**
 * Imports server state from a serialized string.
 * <GAME-MCP-CORE-R001>
 */
export function deserializeServer(data: string): McpServer {
  const parsed = JSON.parse(data);
  return {
    info: parsed.info,
    registry: createRegistry(),
    running: parsed.running,
  };
}

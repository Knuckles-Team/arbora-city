// spec: GAME-MCP-CORE
// MCP core type definitions and interfaces

export type JsonValue = string | number | boolean | null | object | unknown[];

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  method: string;
  params?: JsonValue;
  id: string | number;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  result?: JsonValue;
  error?: JsonRpcError;
  id: string | number | null;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: JsonValue;
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (params: JsonValue) => Promise<JsonRpcResponse>;
}

export interface McpToolCategory {
  name: string;
  tools: McpTool[];
}

export interface ServerInfo {
  name: string;
  version: string;
  capabilities: string[];
}

export type JsonRpcHandler = (request: JsonRpcRequest) => JsonRpcResponse | Promise<JsonRpcResponse>;

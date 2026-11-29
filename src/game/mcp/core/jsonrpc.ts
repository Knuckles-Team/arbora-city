// spec: GAME-MCP-CORE-R004
// JSON-RPC 2.0 protocol handling — parsing, dispatching, and serializing requests/responses.

import type {
  JsonRpcRequest,
  JsonRpcResponse,
  JsonValue,
} from './types.js';
import { getTool, type ToolRegistry } from './registry.js';
import { validateAgainstSchema } from './schema.js';

/** JSON-RPC error codes */
export const JsonRpcErrors = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
} as const;

/**
 * Parses a raw string into a JsonRpcRequest.
 * Returns the parsed request or an error response.
 * <GAME-MCP-CORE-R004>
 */
export function parseRequest(input: string): JsonRpcRequest | JsonRpcResponse {
  try {
    const parsed = JSON.parse(input);

    if (typeof parsed !== 'object' || parsed === null) {
      return {
        jsonrpc: '2.0' as const,
        error: { code: JsonRpcErrors.PARSE_ERROR, message: 'Invalid JSON' },
        id: null,
      };
    }

    if (parsed.jsonrpc !== '2.0') {
      return {
        jsonrpc: '2.0' as const,
        error: { code: JsonRpcErrors.INVALID_REQUEST, message: 'Invalid JSON-RPC version' },
        id: parsed.id ?? null,
      };
    }

    if (typeof parsed.method !== 'string') {
      return {
        jsonrpc: '2.0' as const,
        error: { code: JsonRpcErrors.INVALID_REQUEST, message: 'Method must be a string' },
        id: parsed.id ?? null,
      };
    }

    return parsed as JsonRpcRequest;
  } catch {
    return {
      jsonrpc: '2.0' as const,
      error: { code: JsonRpcErrors.PARSE_ERROR, message: 'Parse error: invalid JSON' },
      id: null,
    };
  }
}

/**
 * Serializes a JsonRpcResponse to a JSON-RPC string.
 * <GAME-MCP-CORE-R004>
 */
export function serializeResponse(response: JsonRpcResponse): string {
  return JSON.stringify(response);
}

/**
 * Dispatches a JsonRpcRequest to the appropriate tool in the registry.
 * Routes the request to the correct handler and returns the response.
 * <GAME-MCP-CORE-R004>
 */
export async function dispatchRequest(
  request: JsonRpcRequest,
  registry: ToolRegistry,
): Promise<JsonRpcResponse> {
  const tool = getTool(registry, request.method);

  if (!tool) {
    return {
      jsonrpc: '2.0' as const,
      error: {
        code: JsonRpcErrors.METHOD_NOT_FOUND,
        message: `Method not found: ${request.method}`,
      },
      id: request.id,
    };
  }

  // Validate params against the tool's input schema
  if (request.params) {
    const validation = validateAgainstSchema(
      request.params,
      tool.inputSchema as Record<string, unknown>,
    );
    if (!validation.valid) {
      return {
        jsonrpc: '2.0' as const,
        error: {
          code: JsonRpcErrors.INVALID_PARAMS,
          message: `Invalid parameters: ${validation.errors.join('; ')}`,
        },
        id: request.id,
      };
    }
  }

  try {
    const result = await tool.handler(request.params ?? null);
    if (result.error) {
      return {
        jsonrpc: '2.0' as const,
        error: result.error,
        id: request.id,
      };
    }
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return {
      jsonrpc: '2.0' as const,
      error: {
        code: JsonRpcErrors.INTERNAL_ERROR,
        message,
      },
      id: request.id,
    };
  }
}

/**
 * Creates a standard error response.
 * <GAME-MCP-CORE-R004>
 */
export function createErrorResponse(
  id: string | number,
  code: number,
  message: string,
): JsonRpcResponse {
  return {
    jsonrpc: '2.0' as const,
    error: { code, message },
    id,
  };
}

/**
 * Creates a standard success response.
 * <GAME-MCP-CORE-R004>
 */
export function createSuccessResponse(
  id: string | number,
  result: JsonValue,
): JsonRpcResponse {
  return {
    jsonrpc: '2.0' as const,
    result,
    id,
  };
}

/**
 * Handles batch JSON-RPC requests (multiple requests in one call).
 * Returns an array of responses.
 * <GAME-MCP-CORE-R004>
 */
export async function handleBatchRequest(
  requests: JsonRpcRequest[],
  registry: ToolRegistry,
): Promise<JsonRpcResponse[]> {
  const responses: JsonRpcResponse[] = [];

  for (const request of requests) {
    const response = await dispatchRequest(request, registry);
    responses.push(response);
  }

  return responses;
}

/**
 * Checks if a raw input string is a valid JSON-RPC request.
 * <GAME-MCP-CORE-R004>
 */
export function isValidRequest(input: string): boolean {
  const parsed = parseRequest(input);
  return !('error' in parsed) && !('result' in parsed);
}

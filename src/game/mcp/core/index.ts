// spec: GAME-MCP-CORE
// MCP core public API — server host, tool registry, schema generation, JSON-RPC handling.

export type {
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcError,
  JsonValue,
  McpTool,
  McpToolCategory,
  ServerInfo,
} from './types.js';

export {
  createServer,
  startServer,
  stopServer,
  processRequest,
  registerToolOnServer,
  getServerInfo,
  isServerRunning,
  listRegisteredTools,
  serializeServer,
  deserializeServer,
} from './server.js';

export {
  createRegistry,
  registerTool,
  getTool,
  getCategoryTools,
  listTools,
  unregisterTool,
  listCategories,
  getToolCount,
} from './registry.js';

export type { ToolRegistry } from './registry.js';

export {
  generateSchema,
  mapTypeToSchema,
  validateAgainstSchema,
  getTypeName,
  extractToolSchema,
} from './schema.js';

export {
  parseRequest,
  serializeResponse,
  dispatchRequest,
  createErrorResponse,
  createSuccessResponse,
  handleBatchRequest,
  isValidRequest,
  JsonRpcErrors,
} from './jsonrpc.js';

// spec: GAME-MCP-MULTIPLEXER-R001
// Tool routing — routes incoming MCP tool calls to the correct module handler.

import type { JsonRpcRequest, JsonRpcResponse } from '../core/types.js';
import type { ModuleRouter } from './types.js';
import { createRegistry, getTool } from '../core/registry.js';
import { listTools } from '../core/registry.js';

/** Default module prefix pattern: module.toolName */
const MODULE_PREFIX_SEPARATOR = '.';

interface RoutingTable {
  [toolName: string]: string;
}

interface RouterState {
  routingTable: RoutingTable;
  registry: ReturnType<typeof createRegistry>;
  defaultModule: string;
}

/**
 * Creates a new router with an empty routing table.
 * Initializes routing with the given registry as the source of truth.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function createRouter(registry: ReturnType<typeof createRegistry>): RouterState {
  return {
    routingTable: {},
    registry,
    defaultModule: 'default',
  };
}

/**
 * Maps a tool name to a module.
 * Supports both explicit mapping and module-prefix convention.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function routeTool(
  router: RouterState,
  toolName: string,
): string {
  // Check explicit routing table first
  if (router.routingTable[toolName]) {
    return router.routingTable[toolName];
  }

  // Check if tool exists in registry and extract module from category
  const tool = getTool(router.registry, toolName);
  if (tool) {
    const module = listToolCategory(router, toolName);
    return module || router.defaultModule;
  }

  // Try to infer module from prefix (e.g., "gameplay.movement" -> "gameplay")
  if (toolName.includes(MODULE_PREFIX_SEPARATOR)) {
    const parts = toolName.split(MODULE_PREFIX_SEPARATOR);
    return parts[0];
  }

  return router.defaultModule;
}

/**
 * Routes a full JSON-RPC request to the correct module.
 * Returns the module name that should handle this call.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function routeRequest(
  router: RouterState,
  request: JsonRpcRequest,
): string {
  return routeTool(router, request.method);
}

/**
 * Adds an explicit routing entry mapping a tool to a module.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function addRoute(
  router: RouterState,
  toolName: string,
  module: string,
): RouterState {
  router.routingTable[toolName] = module;
  return router;
}

/**
 * Removes a routing entry.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function removeRoute(router: RouterState, toolName: string): boolean {
  const wasPresent = toolName in router.routingTable;
  delete router.routingTable[toolName];
  return wasPresent;
}

/**
 * Clears all explicit routes, falling back to defaults.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function clearRoutes(router: RouterState): RouterState {
  router.routingTable = {};
  return router;
}

/**
 * Gets all registered routes.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function listRoutes(router: RouterState): { toolName: string; module: string }[] {
  return Object.entries(router.routingTable).map(([toolName, module]) => ({
    toolName,
    module,
  }));
}

/**
 * Sets the default module for tools without explicit routes.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function setDefaultModule(router: RouterState, module: string): RouterState {
  router.defaultModule = module;
  return router;
}

/**
 * Finds which category (module) a tool belongs to in the registry.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
function listToolCategory(registry: ReturnType<typeof createRegistry>, toolName: string): string | undefined {
  for (const [catName, cat] of registry.categories) {
    if (cat.tools.some(t => t.name === toolName)) {
      return catName;
    }
  }
  return undefined;
}

/**
 * Resolves a module name into a handler function.
 * Returns a function that can process tool calls for that module.
 * <GAME-MCP-MULTIPLEXER-R001>
 */
export function resolveModuleHandler(
  router: RouterState,
  module: string,
): ModuleRouter | null {
  if (!module) return null;

  return (toolName: string): string => {
    return routeTool(router, toolName);
  };
}

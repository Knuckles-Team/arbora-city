// spec: CITY-CONTROL-R004.5
// Tool registration — maintains an in-memory registry of MCP tools.

import type { McpTool, McpToolCategory, JsonRpcResponse } from './types.js';

/** Maximum number of tools allowed in the registry */
export const MAX_TOOLS = 128;

export interface ToolRegistry {
  tools: Map<string, McpTool>;
  categories: Map<string, McpToolCategory>;
  readonly size: number;
}

/**
 * Creates a new empty tool registry.
 * <CITY-CONTROL-R004.5>
 */
export function createRegistry(): ToolRegistry {
  return {
    tools: new Map(),
    categories: new Map(),
    get size() {
      return this.tools.size;
    },
  };
}

/**
 * Registers a tool in the registry by name and category.
 * Returns the registry with the new tool added, or an error response if the name is taken.
 * <CITY-CONTROL-R004.5>
 */
export function registerTool(
  registry: ToolRegistry,
  tool: McpTool,
  category?: string,
): { registry: ToolRegistry } | JsonRpcResponse {
  if (registry.size >= MAX_TOOLS) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32601, message: 'Maximum tool limit reached', data: { maxTools: MAX_TOOLS } },
      id: 'register',
    };
  }

  if (registry.tools.has(tool.name)) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32601, message: `Tool '${tool.name}' is already registered`, data: { tool: tool.name } },
      id: 'register',
    };
  }

  registry.tools.set(tool.name, tool);

  if (category) {
    const existing = registry.categories.get(category);
    if (existing) {
      existing.tools.push(tool);
    } else {
      registry.categories.set(category, { name: category, tools: [tool] });
    }
  }

  return { registry };
}

/**
 * Retrieves a tool by name from the registry.
 * <CITY-CONTROL-R004.5>
 */
export function getTool(registry: ToolRegistry, name: string): McpTool | undefined {
  return registry.tools.get(name);
}

/**
 * Retrieves all tools in a given category.
 * <CITY-CONTROL-R004.5>
 */
export function getCategoryTools(registry: ToolRegistry, category: string): McpTool[] {
  return registry.categories.get(category)?.tools ?? [];
}

/**
 * Lists all registered tool names.
 * <CITY-CONTROL-R004.5>
 */
export function listTools(registry: ToolRegistry): string[] {
  return Array.from(registry.tools.keys());
}

/**
 * Removes a tool from the registry by name.
 * <CITY-CONTROL-R004.5>
 */
export function unregisterTool(registry: ToolRegistry, name: string): boolean {
  const removed = registry.tools.delete(name);

  // Also remove from categories
  for (const [, cat] of registry.categories) {
    cat.tools = cat.tools.filter(t => t.name !== name);
  }

  return removed;
}

/**
 * Gets all tool names grouped by category.
 * <CITY-CONTROL-R004.5>
 */
export function listCategories(registry: ToolRegistry): string[] {
  return Array.from(registry.categories.keys());
}

/**
 * Gets tool count by category.
 * <CITY-CONTROL-R004.5>
 */
export function getToolCount(registry: ToolRegistry): Map<string, number> {
  const counts = new Map<string, number>();
  for (const [name] of registry.tools) {
    const cat = findToolCategory(registry, name);
    if (cat) {
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Finds which category a tool belongs to.
 * <CITY-CONTROL-R004.5>
 */
function findToolCategory(registry: ToolRegistry, toolName: string): string | undefined {
  for (const [catName, cat] of registry.categories) {
    if (cat.tools.some(t => t.name === toolName)) {
      return catName;
    }
  }
  return undefined;
}

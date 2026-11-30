// spec: MULTIPLEXER-R001
import { describe, it, expect } from 'vitest';
import {
  createRouter,
  routeTool,
  routeRequest,
  addRoute,
  removeRoute,
  clearRoutes,
  listRoutes,
  setDefaultModule,
  resolveModuleHandler,
} from '../../src/mcp/mcp/multiplexer/router.ts';
import { createRegistry } from '../../src/mcp/mcp/core/registry.ts';
import type { JsonRpcRequest } from '../../src/mcp/mcp/core/types.ts';

function makeRegistry(): ReturnType<typeof createRegistry> {
  return createRegistry();
}

describe('MULTIPLEXER-R001 — createRouter', () => {
  it('should create a router with empty routing table and default module', () => {
    const reg = createRegistry();
    const router = createRouter(reg);
    expect(router.routingTable).toEqual({});
    expect(router.defaultModule).toBe('default');
    expect(router.registry).toBe(reg);
  });
});

describe('MULTIPLEXER-R001 — routeTool (explicit routing)', () => {
  it('should return the explicitly routed module', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    expect(routeTool(router, 'tool.a')).toBe('module-x');
  });

  it('should return defaultModule for tools without explicit routes and no separator', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'standalone')).toBe('default');
  });
});

describe('MULTIPLEXER-R001 — routeTool (prefix inference)', () => {
  it('should infer module from prefix when no explicit route exists', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'gameplay.movement')).toBe('gameplay');
  });

  it('should use first prefix segment for multi-dot names', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'deep.nested.module.name')).toBe('deep');
  });

  it('should use prefix for double-dot names', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'a.b.c')).toBe('a');
  });
});

describe('MULTIPLEXER-R001 — routeTool (no separator)', () => {
  it('should return defaultModule for names without a separator', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'orphan')).toBe('default');
  });

  it('should return defaultModule for single-word names', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(routeTool(router, 'foo')).toBe('default');
  });
});

describe('MULTIPLEXER-R001 — routeRequest', () => {
  it('should route a request using its method name via prefix inference', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const request: JsonRpcRequest = { jsonrpc: '2.0', method: 'gameplay.movement', params: {}, id: 1 };
    expect(routeRequest(router, request)).toBe('gameplay');
  });

  it('should return defaultModule for a request without a prefix', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const request: JsonRpcRequest = { jsonrpc: '2.0', method: 'orphan', params: {}, id: 2 };
    expect(routeRequest(router, request)).toBe('default');
  });
});

describe('MULTIPLEXER-R001 — addRoute', () => {
  it('should add a routing entry', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    expect(router.routingTable['tool.a']).toBe('module-x');
  });

  it('should return the router for chaining', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const result = addRoute(router, 'tool.a', 'module-x');
    expect(result).toBe(router);
  });

  it('should overwrite existing route for the same tool', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    addRoute(router, 'tool.a', 'module-y');
    expect(router.routingTable['tool.a']).toBe('module-y');
  });

  it('should allow explicit route to shadow prefix inference', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'inventory.pickup', 'storage');
    expect(routeTool(router, 'inventory.pickup')).toBe('storage');
  });
});

describe('MULTIPLEXER-R001 — removeRoute', () => {
  it('should remove an existing route and return true', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    expect(removeRoute(router, 'tool.a')).toBe(true);
    expect(router.routingTable['tool.a']).toBeUndefined();
  });

  it('should return false for a non-existent route', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(removeRoute(router, 'tool.ghost')).toBe(false);
  });

  it('should fall back to prefix after removing an explicit route', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'storage.item', 'vault');
    expect(routeTool(router, 'storage.item')).toBe('vault');
    removeRoute(router, 'storage.item');
    expect(routeTool(router, 'storage.item')).toBe('storage');
  });
});

describe('MULTIPLEXER-R001 — clearRoutes', () => {
  it('should remove all explicit routes', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    addRoute(router, 'tool.b', 'module-y');
    clearRoutes(router);
    expect(router.routingTable).toEqual({});
  });

  it('should return the router for chaining', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    const result = clearRoutes(router);
    expect(result).toBe(router);
  });

  it('should fall back to prefix after clearing', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'physics.force', 'gravity');
    clearRoutes(router);
    expect(routeTool(router, 'physics.force')).toBe('physics');
  });
});

describe('MULTIPLEXER-R001 — listRoutes', () => {
  it('should return an empty array when no routes exist', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(listRoutes(router)).toEqual([]);
  });

  it('should list all explicit routes', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    addRoute(router, 'tool.b', 'module-y');
    const routes = listRoutes(router);
    expect(routes.length).toBe(2);
    expect(routes).toContainEqual({ toolName: 'tool.a', module: 'module-x' });
    expect(routes).toContainEqual({ toolName: 'tool.b', module: 'module-y' });
  });

  it('should reflect route removal', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.a', 'module-x');
    addRoute(router, 'tool.b', 'module-y');
    removeRoute(router, 'tool.a');
    const routes = listRoutes(router);
    expect(routes.length).toBe(1);
    expect(routes).toContainEqual({ toolName: 'tool.b', module: 'module-y' });
  });
});

describe('MULTIPLEXER-R001 — setDefaultModule', () => {
  it('should update the default module', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    setDefaultModule(router, 'core');
    expect(router.defaultModule).toBe('core');
  });

  it('should return the router for chaining', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const result = setDefaultModule(router, 'core');
    expect(result).toBe(router);
  });

  it('should affect routeTool for unknown tools', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    setDefaultModule(router, 'core');
    expect(routeTool(router, 'orphan')).toBe('core');
  });

  it('should not affect explicitly routed tools', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'explicit', 'explicit-module');
    setDefaultModule(router, 'core');
    expect(routeTool(router, 'explicit')).toBe('explicit-module');
  });
});

describe('MULTIPLEXER-R001 — resolveModuleHandler', () => {
  it('should return null for an empty module string', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    expect(resolveModuleHandler(router, '')).toBeNull();
  });

  it('should return a function for a valid module', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const handler = resolveModuleHandler(router, 'gameplay');
    expect(typeof handler).toBe('function');
  });

  it('the returned handler should delegate to routeTool', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    addRoute(router, 'tool.z', 'special');
    const handler = resolveModuleHandler(router, 'any-module');
    expect(handler!('tool.z')).toBe('special');
  });

  it('the returned handler should use prefix inference', () => {
    const reg = makeRegistry();
    const router = createRouter(reg);
    const handler = resolveModuleHandler(router, 'physics');
    expect(handler!('physics.gravity')).toBe('physics');
  });
});

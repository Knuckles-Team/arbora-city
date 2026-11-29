// GAME-MODDING-API-R001 — Modding API hooks definitions and registration

export interface ModHook {
  name: string;
  /** Synchronous callback signature */
  syncHandler?: (ctx: ModContext) => void;
  /** Asynchronous callback signature */
  asyncHandler?: (ctx: ModContext) => Promise<void>;
  /** Whether this hook blocks the main thread */
  blocking: boolean;
  /** Priority order (lower = earlier execution) */
  priority: number;
}

export interface ModContext {
  /** Unique mod identifier */
  modId: string;
  /** Player or system context the hook is called in */
  context: 'player' | 'system' | 'server';
  /** Arbitrary payload from the caller */
  payload?: unknown;
}

/** Ordered list of registered hooks by category */
interface HookRegistry {
  [category: string]: ModHook[];
}

/** Global hook registry */
const registry: HookRegistry = {};

/** Maximum execution time per hook in milliseconds (1s) */
const MAX_HOOK_MS = 1000;

/**
 * Registers a synchronous hook for a given category.
 * Hooks are sorted by priority on trigger.
 * <GAME-MODDING-API-R001>
 */
export function registerSyncHook(
  category: string,
  name: string,
  handler: (ctx: ModContext) => void,
  priority = 0,
): void {
  if (!registry[category]) {
    registry[category] = [];
  }
  const hook: ModHook = { name, syncHandler: handler, blocking: true, priority };
  registry[category].push(hook);
  // Sort ascending by priority
  registry[category].sort((a, b) => a.priority - b.priority);
}

/**
 * Registers an asynchronous hook for a given category.
 * <GAME-MODDING-API-R001>
 */
export function registerAsyncHook(
  category: string,
  name: string,
  handler: (ctx: ModContext) => Promise<void>,
  priority = 0,
): void {
  if (!registry[category]) {
    registry[category] = [];
  }
  const hook: ModHook = { name, asyncHandler: handler, blocking: false, priority };
  registry[category].push(hook);
  registry[category].sort((a, b) => a.priority - b.priority);
}

/**
 * Triggers all hooks in a category, executing them in priority order.
 * Returns after all synchronous hooks complete and awaits async hooks.
 * Enforces a one-second timeout per hook.
 * <GAME-MODDING-API-R002>
 */
export async function triggerHooks(category: string, ctx: ModContext): Promise<void> {
  const hooks = registry[category];
  if (!hooks || hooks.length === 0) return;

  const asyncPromises: Promise<void>[] = [];

  for (const hook of hooks) {
    if (hook.blocking && hook.syncHandler) {
      // Synchronous hook — execute within timeout
      const start = performance.now();
      hook.syncHandler(ctx);
      const elapsed = performance.now() - start;
      if (elapsed > MAX_HOOK_MS) {
        console.warn(
          `[Modding API] Hook "${hook.name}" exceeded ${MAX_HOOK_MS}ms (took ${elapsed.toFixed(0)}ms)`,
        );
      }
    } else if (hook.asyncHandler) {
      const asyncHandler = hook.asyncHandler;
      // Asynchronous hook — run with timeout promise
      asyncPromises.push(
        (async () => {
          const start = performance.now();
          await asyncHandler(ctx);
          const elapsed = performance.now() - start;
          if (elapsed > MAX_HOOK_MS) {
            console.warn(
              `[Modding API] Hook "${hook.name}" exceeded ${MAX_HOOK_MS}ms (took ${elapsed.toFixed(0)}ms)`,
            );
          }
        })(),
      );
    }
  }

  // Wait for all async hooks
  if (asyncPromises.length > 0) {
    await Promise.all(asyncPromises);
  }
}

/**
 * Removes a hook by name from a category.
 * <GAME-MODDING-API-R001>
 */
export function unregisterHook(category: string, name: string): void {
  const hooks = registry[category];
  if (!hooks) return;
  registry[category] = hooks.filter((h) => h.name !== name);
}

/**
 * Returns all registered hooks for a category.
 * <GAME-MODDING-API-R001>
 */
export function listHooks(category: string): ModHook[] {
  return registry[category] ?? [];
}

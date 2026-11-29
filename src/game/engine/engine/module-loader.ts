// GAME-PLATFORM-R001 — Dynamic import wrapper for engine modules
// GAME-PLATFORM-R001.1 — Timeout handling

import type { ModuleInitFn, GameError } from '../../types/index.js';

class ModuleTimeoutError extends Error {}

/**
 * Load a module with a timeout. Returns the init function or an error if it times out.
 * @param name - Module name for error messages
 * @param initFn - The module's initialization function
 * @param timeoutMs - Maximum milliseconds to wait (default 5000)
 */
export async function loadModule(
  name: string,
  initFn: ModuleInitFn,
  timeoutMs: number = 5000,
): Promise<{ ok: true; name: string } | { ok: false; error: GameError }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new ModuleTimeoutError(`Module '${name}' failed to initialize within ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    await Promise.race([initFn(), timeout]);
    return { ok: true, name };
  } catch (err) {
    if (err instanceof ModuleTimeoutError) {
      return { ok: false, error: { error: err.message, code: 'MODULE_TIMEOUT' } };
    }
    return {
      ok: false,
      error: {
        error: `Module '${name}' initialization failed: ${err instanceof Error ? err.message : String(err)}`,
        code: 'MODULE_ERROR',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Run multiple module initializations in sequence, stopping on first failure.
 * Returns the list of successfully loaded module names.
 */
export async function loadModulesInOrder(
  modules: Array<{ name: string; initFn: ModuleInitFn }>,
  timeoutMs: number = 5000,
): Promise<{ ok: true; loaded: string[] } | { ok: false; error: GameError }> {
  const loaded: string[] = [];

  for (const module of modules) {
    const result = await loadModule(module.name, module.initFn, timeoutMs);
    if (!result.ok) {
      return result;
    }
    loaded.push(module.name);
  }

  return { ok: true, loaded };
}

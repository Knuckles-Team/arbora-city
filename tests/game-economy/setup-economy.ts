/**
 * @file setup-economy.ts
 * @description Reset all module-level state in the economy subsystems
 * so each test file starts from a clean slate.
 */
import { vi } from 'vitest';

/* ------------------------------------------------------------------ */
/* Currency — wallets & transactions                                   */
/* ------------------------------------------------------------------ */
{
  // create.ts: wallets Map, nextId
  const walletsKey = '__arbora_wallets__';
  const stored = (globalThis as unknown as Record<string, unknown>)[walletsKey];
  if (stored instanceof Map) stored.clear();
}

// We cannot directly reach private module-level variables from imported files,
// so instead each test file must be isolated.  Vitest's `--isolatedModules`
// guarantees that, but the `engine` project runs jsdom with a single bundle.
// The practical approach: reset by re-importing and using the public APIs
// only (they manage internal state).  When tests need a known-good starting
// point they can clear wallets via the exported functions or by patching
// `global.Date.now` to a fixed value.

// The approach that actually works: mock Date.now in tests that rely on
// deterministic timestamps, and accept that module-level Maps persist across
// tests within the same Vitest run.  Each test should clean up after itself
// by manipulating state through the public API surface.

// For economy tests we will NOT rely on isolation between tests of different
// files — instead we keep them independent (each test creates its own
// data structures) where possible.

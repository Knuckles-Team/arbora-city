/**
 * @file debugCommands.ts
 * @description Diagnostics and sandbox-only commands, kept off the player
 * list (CITY-CONTROL-R004.4). Diagnostics report frame intervals, terrain
 * and asset queue depths, the event cursor and the active tick.
 * `selectFixture`, `markTrace` and `stepPaused` exist only when the host
 * sets `sandbox: true`; outside the sandbox they refuse `UNKNOWN_ACTION`.
 * Telemetry export is not part of this contract.
 */
// spec: CITY-CONTROL-R004.4
import { z } from 'zod'
import { rejection, type Rejection } from './playerCommands'

export interface Diagnostics {
  frame: { lastMs: number; avgMs: number }
  /** 0 while the city streams no terrain. */
  terrainQueue: number
  assetQueue: number
  eventCursor: number
  tick: number
}

export interface DebugContext {
  sandbox: boolean
  diagnostics(): Diagnostics
  /** Select a named building or character; false when no such entity exists. */
  selectFixture(name: string): boolean
  /** Place a `performance` mark. */
  markTrace(label: string): void
  /** True while the speed is 0. */
  paused(): boolean
  /** One control tick and one simulation substep. */
  stepPaused(): void
  tick(): number
}

export type DebugResult = { ok: true; value: Diagnostics | { tick: number } } | { ok: false; rejection: Rejection }

const label = z.string().min(1).max(256)
const ARGS = {
  diagnostics: z.strictObject({}),
  selectFixture: z.strictObject({ name: label }),
  markTrace: z.strictObject({ label }),
  stepPaused: z.strictObject({}),
} as const

export type DebugCommand = keyof typeof ARGS

/** The commands that exist only in the sandbox. */
export const SANDBOX_DEBUG_COMMANDS: readonly DebugCommand[] = ['selectFixture', 'markTrace', 'stepPaused']

/** The debug commands that exist for this host. */
export function debugCommands(sandbox: boolean): DebugCommand[] {
  return sandbox ? ['diagnostics', ...SANDBOX_DEBUG_COMMANDS] : ['diagnostics']
}

/** Run one debug command. */
export function runDebug(ctx: DebugContext, name: string, args: unknown = {}): DebugResult {
  if (!(debugCommands(ctx.sandbox) as string[]).includes(name)) return { ok: false, rejection: rejection('UNKNOWN_ACTION') }
  const command = name as DebugCommand
  const parsed = ARGS[command].safeParse(args)
  if (!parsed.success) return { ok: false, rejection: rejection('BAD_ARGUMENT') }
  switch (command) {
    case 'diagnostics':
      return { ok: true, value: ctx.diagnostics() }
    case 'selectFixture':
      if (!ctx.selectFixture((parsed.data as { name: string }).name)) return { ok: false, rejection: rejection('BAD_ARGUMENT') }
      return { ok: true, value: { tick: ctx.tick() } }
    case 'markTrace':
      ctx.markTrace((parsed.data as { label: string }).label)
      return { ok: true, value: { tick: ctx.tick() } }
    case 'stepPaused':
      if (!ctx.paused()) return { ok: false, rejection: rejection('PREREQUISITE_UNMET') }
      ctx.stepPaused()
      return { ok: true, value: { tick: ctx.tick() } }
  }
}

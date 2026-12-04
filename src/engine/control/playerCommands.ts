/**
 * @file playerCommands.ts
 * @description The discrete verbs an agent or a person plays with
 * (CITY-CONTROL-R004.2): one closed union in families, one typed result, a
 * refusal code from `refusals.json`, and a request id that never applies
 * twice. A verb changes city state only through `applyAction`; it never
 * calls a source write.
 */
// spec: CITY-CONTROL-R004.2
import { z } from 'zod'
import { applyAction, type CityAction } from '../core/actions'
import { simRandomState } from '../core/sim'
import type { CityActions } from '../core/types'
import type { CommandRouter } from '../runtime/systems'
import refusals from './refusals.json' with { type: 'json' }

/** Strings are bounded to 256 characters (CITY-CONTROL-R004.5). */
const text = z.string().min(1).max(256)
const id = text
const coord = z.number()

/** The argument schema of every verb, by family. */
export const VERB_ARGS = {
  world: {
    focus: z.strictObject({ x: coord, z: coord }),
    select: z.strictObject({ target: z.strictObject({ kind: z.enum(['character', 'building']), id }).nullable() }),
    survey: z.strictObject({ x: coord, z: coord }),
    claim: z.strictObject({ siteId: id }),
    place: z.strictObject({ form: id, x: coord, z: coord }),
  },
  vehicle: {
    enter: z.strictObject({ entityId: id }),
    exit: z.strictObject({}),
  },
  npc: {
    talk: z.strictObject({ npcId: id }),
    follow: z.strictObject({ npcId: id }),
    wait: z.strictObject({ npcId: id }),
    stay: z.strictObject({ npcId: id }),
    trade: z.strictObject({ npcId: id, item: id, quantity: z.number().int().min(1).max(1_000_000) }),
  },
  mission: {
    accept: z.strictObject({ missionId: id }),
    follow: z.strictObject({ missionId: id }),
    stop: z.strictObject({ missionId: id }),
  },
  save: {
    save: z.strictObject({ slot: id }),
    load: z.strictObject({ slot: id }),
  },
  audio: {
    mute: z.strictObject({ muted: z.boolean() }),
  },
  view: {
    setView: z.strictObject({ view: z.enum(['3d', '2d']) }),
    overview: z.strictObject({}),
  },
} as const

type VerbTable = typeof VERB_ARGS
export type CommandFamily = keyof VerbTable

/** One discrete verb: a closed union over every family and verb. */
export type PlayerCommand = {
  [F in CommandFamily]: {
    [V in keyof VerbTable[F]]: {
      requestId: string
      family: F
      verb: V
      args: VerbTable[F][V] extends z.ZodType ? z.infer<VerbTable[F][V]> : never
    }
  }[keyof VerbTable[F]]
}[CommandFamily]

export type RefusalCode = keyof typeof refusals

export interface Rejection {
  code: RefusalCode
  message: string
}

/** The typed result of one verb. */
export interface PlayerCommandResult {
  requestId: string
  appliedTick: number
  entityId?: string
  rejection?: Rejection
}

/** How long a request id is remembered. */
export const DEDUPE_WINDOW_MS = 300_000

export interface PlayerCommandContext {
  /** The `CityActions` the interface uses. */
  actions: CityActions
  /** The current control tick. */
  tick(): number
  /** Host milliseconds for the request-id window. */
  nowMs(): number
  /** True while the person holds continuous input (CITY-CONTROL-R004.3). */
  inputOwnedByHuman(): boolean
  /** True when the building exists and has rooms to enter. */
  canEnter(buildingId: string): boolean
  /** Called after each applied action, for the surface's log. */
  onApplied?(action: CityAction): void
}

export function rejection(code: RefusalCode): Rejection {
  return { code, message: refusals[code] }
}

/** Every `family.verb` name, in table order. */
export function verbNames(): string[] {
  const names: string[] = []
  for (const family of Object.keys(VERB_ARGS) as CommandFamily[]) {
    for (const verb of Object.keys(VERB_ARGS[family])) names.push(`${family}.${verb}`)
  }
  return names
}

type Applicable = Exclude<CityAction, { type: 'confirm' | 'setClock' | 'exportBugReport' }>

/** The `CityAction` a verb applies, or null when its game system has not landed. */
function toAction(cmd: PlayerCommand): { action: Applicable; entityId?: string } | null {
  switch (cmd.family) {
    case 'world':
      if (cmd.verb === 'focus') return { action: { type: 'focus', x: cmd.args.x, z: cmd.args.z } }
      if (cmd.verb === 'select') {
        return { action: { type: 'setSelected', hit: cmd.args.target }, entityId: cmd.args.target?.id }
      }
      return null
    case 'vehicle':
      if (cmd.verb === 'enter') return { action: { type: 'enterBuilding', buildingId: cmd.args.entityId }, entityId: cmd.args.entityId }
      return { action: { type: 'exitInterior' } }
    case 'npc':
      if (cmd.verb === 'talk') return { action: { type: 'openDialogue', npcId: cmd.args.npcId }, entityId: cmd.args.npcId }
      return null
    case 'audio':
      return { action: { type: 'setAudio', on: !cmd.args.muted } }
    case 'view':
      if (cmd.verb === 'setView') return { action: { type: 'setView', view: cmd.args.view } }
      return { action: { type: 'overview' } }
    case 'mission':
    case 'save':
      return null
  }
}

interface Remembered {
  fingerprint: string
  result: PlayerCommandResult
  atMs: number
}

/** The command handler of one runtime, with the registry router optional. */
export interface PlayerCommandOptions {
  /**
   * The command router of the game-system registry (CITY-ARCH-R014). When a
   * system registered the command's family, the command routes to that
   * system's handler; otherwise the built-in verb table applies (the
   * CITY-CONTROL-R004.2 behavior). A double registration of one family fails
   * at module load with SYSTEM_FAMILY_CONFLICT — it never reaches this path.
   */
  router?: CommandRouter
}

export function createPlayerCommands(context: PlayerCommandContext, opts: PlayerCommandOptions = {}): {
  applyPlayerCommand(cmd: unknown): PlayerCommandResult
} {
  const seen = new Map<string, Remembered>()

  const forget = (now: number): void => {
    for (const [key, entry] of seen) {
      if (now - entry.atMs < DEDUPE_WINDOW_MS) break
      seen.delete(key)
    }
  }

  function run(cmd: Record<string, unknown>, requestId: string): PlayerCommandResult {
    const tick = context.tick()
    const family = cmd.family as string
    const verb = cmd.verb as string
    const table = Object.hasOwn(VERB_ARGS, family) ? (VERB_ARGS[family as CommandFamily] as Record<string, z.ZodType>) : null
    const schema = table && Object.hasOwn(table, verb) ? table[verb] : null
    if (!schema) return { requestId, appliedTick: tick, rejection: rejection('UNKNOWN_ACTION') }
    const args = schema.safeParse(cmd.args ?? {})
    if (!args.success) return { requestId, appliedTick: tick, rejection: rejection('BAD_ARGUMENT') }
    if (context.inputOwnedByHuman()) return { requestId, appliedTick: tick, rejection: rejection('INPUT_OWNED') }
    // CITY-ARCH-R014: a family a game system registers routes to that system's handler.
    const system = opts.router?.resolve(family)
    if (system) {
      const handler = system.commands?.[family as CommandFamily]
      if (handler) {
        // The surface owns the control tick; forward it as the state it can honestly name.
        handler({ tick, timeMs: 0, rng: simRandomState() }, requestId, verb, args.data as Record<string, unknown>)
        return { requestId, appliedTick: tick }
      }
    }
    const typed = { requestId, family, verb, args: args.data } as PlayerCommand
    const mapped = toAction(typed)
    if (!mapped) return { requestId, appliedTick: tick, rejection: rejection('PREREQUISITE_UNMET') }
    if (mapped.action.type === 'enterBuilding' && !context.canEnter(mapped.action.buildingId)) {
      return { requestId, appliedTick: tick, rejection: rejection('PREREQUISITE_UNMET') }
    }
    applyAction(context.actions, mapped.action)
    context.onApplied?.(mapped.action)
    return mapped.entityId === undefined ? { requestId, appliedTick: tick } : { requestId, appliedTick: tick, entityId: mapped.entityId }
  }

  return {
    applyPlayerCommand(raw) {
      const cmd = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
      const requestId = text.safeParse(cmd.requestId)
      if (!requestId.success) {
        return { requestId: '', appliedTick: context.tick(), rejection: rejection('BAD_ARGUMENT') }
      }
      const now = context.nowMs()
      forget(now)
      const fingerprint = JSON.stringify([cmd.family, cmd.verb, cmd.args ?? {}])
      const prior = seen.get(requestId.data)
      if (prior) {
        if (prior.fingerprint === fingerprint) return prior.result
        return { requestId: requestId.data, appliedTick: context.tick(), rejection: rejection('DUPLICATE_REQUEST') }
      }
      const result = run(cmd, requestId.data)
      seen.set(requestId.data, { fingerprint, result, atMs: now })
      return result
    },
  }
}

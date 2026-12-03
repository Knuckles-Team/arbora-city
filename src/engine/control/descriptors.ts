/**
 * @file descriptors.ts
 * @description The bounded list of action descriptors the city hands its
 * host (CITY-CONTROL-R004.5): one per player verb, plus `observe` and
 * `inputBatch`, each with a zod-derived JSON schema. The host registers the
 * list with Arbora through its own transport. The city opens no socket, runs
 * no server, parses no remote-procedure frames and holds no credential.
 */
// spec: CITY-CONTROL-R004.5
import { z } from 'zod'
import { batchSchema, MAX_BATCH_SAMPLES } from './inputBatch'
import { OBSERVATION_MAX_BYTES, OBSERVE_MAX_ENTITIES, OBSERVE_RADIUS_M } from './observe'
import { DEDUPE_WINDOW_MS, VERB_ARGS, type CommandFamily } from './playerCommands'

export interface ActionDescriptor {
  name: string
  family: string
  inputSchema: Record<string, unknown>
  constraints: string
}

/** The verbs that apply today; the rest refuse until their game system lands. */
const APPLIES = new Set([
  'world.focus',
  'world.select',
  'vehicle.enter',
  'vehicle.exit',
  'npc.talk',
  'audio.mute',
  'view.setView',
  'view.overview',
])

const requestId = z.string().min(1).max(256)

function build(): readonly ActionDescriptor[] {
  const list: ActionDescriptor[] = []
  for (const family of Object.keys(VERB_ARGS) as CommandFamily[]) {
    const verbs = VERB_ARGS[family] as Record<string, z.ZodType>
    for (const verb of Object.keys(verbs)) {
      const name = `${family}.${verb}`
      const schema = z.strictObject({ requestId, family: z.literal(family), verb: z.literal(verb), args: verbs[verb] })
      list.push({
        name,
        family,
        inputSchema: z.toJSONSchema(schema) as Record<string, unknown>,
        constraints:
          `A repeated requestId within ${DEDUPE_WINDOW_MS / 1000} s returns the first result.` +
          (APPLIES.has(name) ? '' : ' Refuses PREREQUISITE_UNMET until its game system lands.'),
      })
    }
  }
  list.push({
    name: 'observe',
    family: 'observe',
    inputSchema: z.toJSONSchema(z.strictObject({})) as Record<string, unknown>,
    constraints: `At most ${OBSERVE_MAX_ENTITIES} entities within ${OBSERVE_RADIUS_M} m; the JSON stays under ${OBSERVATION_MAX_BYTES / 1024} KiB.`,
  })
  list.push({
    name: 'inputBatch',
    family: 'input',
    inputSchema: z.toJSONSchema(z.strictObject({ samples: batchSchema })) as Record<string, unknown>,
    constraints: `At most ${MAX_BATCH_SAMPLES} samples of at most 0.05 s; refuses INPUT_OWNED while the person holds input.`,
  })
  return Object.freeze(list)
}

let cached: readonly ActionDescriptor[] | null = null

/** Every player verb, `observe` and `inputBatch`, with bounded input schemas. */
export function describeActions(): readonly ActionDescriptor[] {
  cached ??= build()
  return cached
}

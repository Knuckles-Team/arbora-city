/**
 * @file queries.ts
 * @description `CityHandle.query`: the handle calls that return a value
 * (CITY-PACKAGE-R012). Both queries are served by the one NPC dialogue manager
 * the runtime builds over the mounted renderer.
 */
// spec: CITY-PACKAGE-R012
import { z } from 'zod'
import type { NpcDialogueManager, NpcInfo, NpcResponse } from './types'

export const CITY_QUERY_TYPES = ['npcNearby', 'npcDialogue'] as const
export const NPC_NEARBY_MAX = 20
export const NPC_PROMPT_MAX = 500

const querySchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('npcNearby') }),
  z.strictObject({
    type: z.literal('npcDialogue'),
    npcId: z.string().min(1).max(200),
    prompt: z.string().min(1).max(NPC_PROMPT_MAX),
  }),
])

export type CityQuery = z.infer<typeof querySchema>
export type CityQueryType = (typeof CITY_QUERY_TYPES)[number]

/** Why a query was refused. */
export type QueryRefusal = 'NOT_READY' | 'QUERY_UNKNOWN' | 'BAD_ARGUMENT'

export class QueryError extends Error {
  readonly code: QueryRefusal
  constructor(code: QueryRefusal, message: string) {
    super(message)
    this.name = 'QueryError'
    this.code = code
  }
}

/** The part of the dialogue manager the queries read. */
export type QueryManager = Pick<NpcDialogueManager, 'getAvailableNpcs' | 'requestDialogue'>

/** Answer one query through the manager; `null` means the renderer has not mounted. */
export async function answerQuery(manager: QueryManager | null, query: unknown): Promise<NpcInfo[] | NpcResponse> {
  const type = (query as { type?: unknown } | null)?.type
  if (typeof type !== 'string' || !(CITY_QUERY_TYPES as readonly string[]).includes(type)) {
    throw new QueryError('QUERY_UNKNOWN', `unknown query type: ${String(type)}`)
  }
  const parsed = querySchema.safeParse(query)
  if (!parsed.success) throw new QueryError('BAD_ARGUMENT', parsed.error.issues[0]?.message ?? 'bad query')
  if (!manager) throw new QueryError('NOT_READY', 'the city has not mounted its renderer yet')
  const q = parsed.data
  if (q.type === 'npcNearby') return manager.getAvailableNpcs().slice(0, NPC_NEARBY_MAX)
  return manager.requestDialogue(q.npcId, q.prompt)
}

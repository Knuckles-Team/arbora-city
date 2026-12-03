// spec: CITY-PACKAGE-R012
import { describe, expect, it } from 'vitest'
import { answerQuery, QueryError, type QueryManager } from '../../src/engine/core/queries'
import type { NpcInfo, NpcResponse } from '../../src/engine/core/types'

const npc = (i: number): NpcInfo => ({
  npcId: `n${i}`,
  npcName: `NPC ${i}`,
  role: 'ops',
  district: 'core',
  available: true,
  position: { x: i, z: 0 },
  state: 'idle',
})

async function refusal(p: Promise<unknown>): Promise<string> {
  try {
    await p
    return 'resolved'
  } catch (err) {
    return err instanceof QueryError ? err.code : `other: ${String(err)}`
  }
}

describe('handle queries (CITY-PACKAGE-R012)', () => {
  it('queries_reach_the_dialogue_manager_and_refuse_bad_input', async () => {
    const asked: [string, string][] = []
    const reply: NpcResponse = {
      npcId: 'n1',
      npcName: 'NPC 1',
      role: 'ops',
      district: 'core',
      response: 'hello',
      emotion: 'happy',
      gesture: 'wave',
      duration: 5,
    }
    const manager: QueryManager = {
      getAvailableNpcs: () => Array.from({ length: 30 }, (_, i) => npc(i)),
      requestDialogue: (id, prompt) => {
        asked.push([id, prompt])
        return Promise.resolve(reply)
      },
    }
    const nearby = (await answerQuery(manager, { type: 'npcNearby' })) as NpcInfo[]
    expect(nearby).toHaveLength(20)
    expect(nearby[0]).toEqual(npc(0))
    expect(await answerQuery(manager, { type: 'npcDialogue', npcId: 'n1', prompt: 'hi' })).toEqual(reply)
    expect(asked).toEqual([['n1', 'hi']])

    expect(await refusal(answerQuery(null, { type: 'npcNearby' }))).toBe('NOT_READY')
    expect(await refusal(answerQuery(manager, { type: 'weather' }))).toBe('QUERY_UNKNOWN')
    expect(await refusal(answerQuery(manager, null))).toBe('QUERY_UNKNOWN')
    expect(await refusal(answerQuery(manager, { type: 'npcDialogue', npcId: 'n1', prompt: 'x'.repeat(501) }))).toBe('BAD_ARGUMENT')
    expect(asked).toHaveLength(1)
  })
})

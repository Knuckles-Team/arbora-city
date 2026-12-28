// spec: CITY-CHARACTER-R006
// spec: CITY-CHARACTER-R005
import { describe, expect, it } from 'vitest'
import { pickTraits, traitModifier } from '../../../src/engine/character/traits.js'
import { mulberry32 } from '../../../src/engine/core/prng.js'

const spec = { traits: [] as const }

/** Work done by a worker over 100 seeded ticks, scaled by the work-speed modifier. */
function workDone(traits: Parameters<typeof traitModifier>[0], seed: number): number {
  const rnd = mulberry32(seed)
  let done = 0
  for (let i = 0; i < 100; i++) done += (0.5 + rnd()) * traitModifier(traits, 'workSpeed')
  return done
}

describe('CITY-CHARACTER-R005 pick three', () => {
  it('pick_three_and_conflicts', () => {
    const ok = pickTraits(spec, ['brave', 'creative', 'social'])
    expect(ok.ok).toBe(true)
    if (ok.ok) expect(ok.spec.traits).toEqual(['brave', 'creative', 'social'])
    expect(pickTraits(spec, ['brave', 'creative']).ok).toBe(false)
    expect(pickTraits(spec, ['brave', 'creative', 'social', 'diligent']).ok).toBe(false)
    const clash = pickTraits(spec, ['brave', 'cautious', 'creative'])
    expect(clash).toMatchObject({ ok: false, code: 'TRAIT_CONFLICT' })
    if (!clash.ok && clash.code === 'TRAIT_CONFLICT') expect([clash.trait, clash.other].sort()).toEqual(['brave', 'cautious'])
    expect(pickTraits(spec, ['social', 'isolated', 'brave'])).toMatchObject({ code: 'TRAIT_CONFLICT' })
    expect(pickTraits(spec, ['analytical', 'impulsive', 'brave'])).toMatchObject({ code: 'TRAIT_CONFLICT' })
  })
})

describe('CITY-CHARACTER-R006 fixed modifiers', () => {
  it('modifiers_are_fixed_and_deterministic', () => {
    expect(workDone(['diligent', 'brave', 'social'], 7) / workDone(['brave', 'social', 'creative'], 7)).toBeCloseTo(1.2, 10)
    expect(traitModifier(['analytical', 'brave', 'social'], 'inspectionDetail')).toBe(1.5)
    expect(traitModifier(['cautious', 'creative', 'social'], 'dangerousTaskShare')).toBeLessThan(
      traitModifier(['brave', 'creative', 'social'], 'dangerousTaskShare'),
    )
    expect(traitModifier(['brave', 'diligent', 'social'], 'dangerousTaskShare')).toBe(0.7)
    expect(traitModifier(['cautious', 'diligent', 'social'], 'dangerousTaskShare')).toBe(0.2)
    expect(traitModifier(['creative', 'brave', 'social'], 'buildingVariation')).toBeCloseTo(1.3, 10)
    expect(traitModifier(['impulsive', 'brave', 'creative'], 'decisionSpeed')).toBe(1.15)
    expect(traitModifier(['impulsive', 'brave', 'creative'], 'errorRate')).toBe(1.1)
    expect(traitModifier(['isolated', 'brave', 'creative'], 'soloWork')).toBe(1.2)
    expect(traitModifier(['social', 'brave', 'creative'], 'conversationGain')).toBe(1.2)
    expect(workDone(['diligent', 'brave', 'social'], 3)).toBe(workDone(['diligent', 'brave', 'social'], 3))
  })
})

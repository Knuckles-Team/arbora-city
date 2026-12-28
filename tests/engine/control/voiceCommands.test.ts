// spec: CITY-CONTROL-R005.2
import { describe, it, expect, beforeEach } from 'vitest'
import {
  addPhrase,
  allPhrases,
  matchPhrase,
  resetPhrases,
  NO_MATCH,
  MAX_CUSTOM_PHRASES,
} from '../../../src/engine/control/voiceCommands'

describe('overlap_threshold_and_custom_phrases', () => {
  beforeEach(() => resetPhrases())

  it('matches the built-in follow phrase', () => {
    expect(matchPhrase('follow me')).toBe('follow')
  })

  it('does not match a different command', () => {
    expect(matchPhrase('go away')).toBe(NO_MATCH)
    expect(matchPhrase('wait here right now')).toBe('wait')
  })

  it('matches with an overlap of exactly 0.8', () => {
    // pattern [a1, a2, a3, a4, a5]: 4 of 5 tokens present = 0.8
    addPhrase({ id: 'custom-overlap', patterns: ['alpha beta gamma delta epsilon'], command: 'custom' })
    expect(matchPhrase('alpha beta gamma delta')).toBe('custom')
  })

  it('adds a custom phrase and matches it', () => {
    const added = addPhrase({ id: 'run', patterns: ['run now'], command: 'run' })
    expect(added.ok).toBe(true)
    expect(matchPhrase('run now')).toBe('run')
    expect(allPhrases().some((p) => p.id === 'run')).toBe(true)
  })

  it('refuses the 33rd custom phrase', () => {
    for (let i = 0; i < MAX_CUSTOM_PHRASES; i++) {
      const added = addPhrase({ id: `custom-${i}`, patterns: [`phrase ${i}`], command: `command-${i}` })
      expect(added.ok).toBe(true)
    }
    const extra = addPhrase({ id: 'custom-too-many', patterns: ['extra'], command: 'x' })
    expect(extra.ok).toBe(false)
    if (!extra.ok) expect(extra.refusal.code).toBe('PHRASE_LIMIT')
  })

  it('refuses a duplicate id with DUPLICATE_PHRASE', () => {
    addPhrase({ id: 'follow', patterns: ['follow me'], command: 'follow' })
    // re-adding the built-in id must refuse
    const dup = addPhrase({ id: 'follow', patterns: ['come along'], command: 'follow' })
    expect(dup.ok).toBe(false)
    if (!dup.ok) expect(dup.refusal.code).toBe('DUPLICATE_PHRASE')
  })
})

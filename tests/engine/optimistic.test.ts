// Optimistic UI: preview before the engine confirms.
import { describe, it, expect } from 'vitest'
import { OptimisticAction, IllegalStateError } from '../../src/engine/core/optimistic'

describe('OptimisticAction', () => {
  it('shows the preview immediately before the engine confirms', () => {
    const action = new OptimisticAction('place piece')
    expect(action.preview()).toBeNull()
    action.apply({ kind: 'preview', x: 3 })
    expect(action.preview<{ kind: string; x: number }>()?.kind).toBe('preview')
    expect(action.state).toBe('pending')
  })

  it('becomes the real value on confirm', () => {
    const action = new OptimisticAction('place piece')
    action.apply({ kind: 'preview' })
    action.confirm()
    expect(action.state).toBe('applied')
    expect(action.preview<{ kind: string }>()?.kind).toBe('preview')
  })

  it('discards the preview on fail and forbids further apply', () => {
    const action = new OptimisticAction('place piece')
    action.apply({ kind: 'preview' })
    action.fail('refused')
    expect(action.state).toBe('failed')
    expect(action.preview()).toBeNull()
    expect(() => action.apply({ kind: 'retry' })).toThrow(IllegalStateError)
    expect(() => action.confirm()).toThrow(IllegalStateError)
  })

  it('forbids confirming before apply', () => {
    const action = new OptimisticAction('place piece')
    expect(() => action.confirm()).toThrow(IllegalStateError)
  })

  it('reset returns the action to idle', () => {
    const action = new OptimisticAction('place piece')
    action.apply({ kind: 'preview' })
    action.confirm()
    action.reset()
    expect(action.state).toBe('idle')
    expect(action.preview()).toBeNull()
  })

  it('a replaced pending preview wins over the stale one', () => {
    const action = new OptimisticAction('place piece')
    action.apply({ kind: 'stale' })
    action.apply({ kind: 'fresh' })
    expect(action.preview<{ kind: string }>()?.kind).toBe('fresh')
  })
})

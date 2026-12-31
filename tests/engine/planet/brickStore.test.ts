// spec: CITY-PLANET-R020.7
/**
 * @file brickStore.test.ts
 * @description CITY-PLANET-R020.7: each brick follows one explicit machine.
 * Every edge of the data-model table holds and every other pair refuses
 * BRICK_STATE_ILLEGAL. Then 1 million seeded random events run over a
 * two-level tree under the couplings the store applies around the machine:
 * a brick requests only from a content-holding parent (the descent of
 * CITY-PLANET-R020.4), and no brick leaves a content-holding state while a
 * descendant is in flight or drawing (a parent never retires while one of
 * its children is generating; no needed parent is evicted,
 * CITY-PLANET-R020.6). The view keeps no hole: every drawing brick holds a
 * content-holding ancestor.
 */
import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, mulberry32 } from '../../../src/engine/core/prng'
import { children, encode } from '../../../src/engine/planet/brickKey'
import { brickStep, type BrickEvent, type BrickState } from '../../../src/engine/planet/brickStore'

/** The states and events of the machine, in the order the table names them. */
const STATES: readonly BrickState[] = ['absent', 'requested', 'generating', 'ready', 'visible', 'stale', 'retiring']
const EVENTS: readonly BrickEvent[] = ['request', 'start', 'expire', 'finish', 'show', 'edit', 'retire', 'gone']

/**
 * The edge table of data-model.md, transcribed: the 18 legal edges. Every
 * other pair of the 7 by 8 matrix refuses.
 */
const EDGES: ReadonlyArray<readonly [BrickState, BrickEvent, BrickState]> = [
  ['absent', 'request', 'requested'],
  ['requested', 'start', 'generating'],
  ['requested', 'expire', 'absent'],
  ['generating', 'finish', 'ready'],
  ['generating', 'expire', 'absent'],
  ['ready', 'show', 'visible'],
  ['ready', 'edit', 'stale'],
  ['requested', 'edit', 'requested'],
  ['generating', 'edit', 'requested'],
  ['ready', 'retire', 'absent'],
  ['visible', 'edit', 'stale'],
  ['visible', 'retire', 'retiring'],
  ['stale', 'finish', 'visible'],
  ['stale', 'retire', 'retiring'],
  ['stale', 'edit', 'stale'],
  ['retiring', 'edit', 'stale'],
  ['retiring', 'show', 'visible'],
  ['retiring', 'gone', 'absent'],
]

/** The states that hold drawable content; a drawing brick's region is backed by one of these. */
const CONTENT: ReadonlySet<BrickState> = new Set(['ready', 'visible', 'stale', 'retiring'])
/** The states that draw: visible draws itself, stale keeps the old content, retiring blends out. */
const DRAWING: ReadonlySet<BrickState> = new Set(['visible', 'stale', 'retiring'])

interface BrickNode {
  state: BrickState
  /** The parent's index, or -1 for the root. */
  parent: number
  /** The ancestor indices, nearest last; the root is an ancestor of every brick. */
  ancestors: number[]
  /** Every descendant index, in flight or drawing or holding content. */
  descendants: number[]
}

/**
 * The tree the random events run over: the root and its two levels of
 * children, 73 bricks.
 */
function buildTree(): BrickNode[] {
  const nodes: BrickNode[] = []
  const keys: string[] = []
  const add = (key: string, parent: number): void => {
    const i = nodes.length
    keys.push(key)
    nodes.push({ state: 'absent', parent, ancestors: parent < 0 ? [] : [...nodes[parent].ancestors, parent], descendants: [] })
    if (parent >= 0) nodes[parent].descendants.push(i)
  }
  const rootKey = encode(0, 0, 0, 0)
  add(rootKey, -1)
  for (const key of children(rootKey)) add(key, 0)
  for (let i = 1; i <= 8; i++) {
    for (const key of children(keys[i])) add(key, i)
  }
  // The descendant lists grow child-first; one reverse pass makes them
  // transitive (a child always has a higher index than its parent).
  for (let i = nodes.length - 1; i >= 0; i--) {
    const direct = nodes[i].descendants
    const full: number[] = []
    for (const c of direct) {
      full.push(c)
      full.push(...nodes[c].descendants)
    }
    nodes[i].descendants = full
  }
  return nodes
}

describe('brick store', () => {
  // spec: CITY-PLANET-R020.7
  it('every_brick_edge_and_illegal_pair', () => {
    // Every edge of the table holds.
    const allowed = new Set(EDGES.map(([from, event]) => `${from}:${event}`))
    for (const [from, event, to] of EDGES) {
      expect(brickStep(from, event)).toBe(to)
    }
    expect(EDGES).toHaveLength(18)

    // Every other pair refuses.
    let illegal = 0
    for (const state of STATES) {
      for (const event of EVENTS) {
        if (!allowed.has(`${state}:${event}`)) {
          expect(() => brickStep(state, event)).toThrow('BRICK_STATE_ILLEGAL')
          illegal++
        }
      }
    }
    expect(illegal).toBe(38)

    // 1 million random events leave no visible region without a drawable
    // ancestor. The couplings are the store's, not the machine's: the
    // request test enforces the descent of the selection, the retire test
    // enforces the parent rule and the eviction rule.
    const nodes = buildTree()
    expect(nodes).toHaveLength(73)
    const rng = mulberry32(DEFAULT_SEED)
    let refusals = 0
    let coupled = 0
    const check = (): void => {
      for (const node of nodes) {
        if (node.ancestors.length === 0 || !DRAWING.has(node.state)) continue
        // No hole: an ancestor holds content and backs the drawing brick.
        expect(node.ancestors.some((a) => CONTENT.has(nodes[a].state))).toBe(true)
      }
    }
    for (let step = 0; step < 1_000_000; step++) {
      const i = Math.floor(rng() * nodes.length)
      const event = EVENTS[Math.floor(rng() * EVENTS.length)] as BrickEvent
      const node = nodes[i]
      if (event === 'request' && node.parent >= 0 && !CONTENT.has(nodes[node.parent].state)) {
        // The descent: a brick requests only from a content-holding parent.
        coupled++
      } else if (
        (event === 'retire' || event === 'gone' || event === 'expire') &&
        node.descendants.some((d) => nodes[d].state !== 'absent')
      ) {
        // A parent never retires while a child is generating, and no needed
        // parent is evicted: the slot stays while a descendant lives.
        coupled++
      } else {
        try {
          node.state = brickStep(node.state, event)
        } catch (error) {
          // The exhaustive phase above verified every refusing pair; here the
          // machine simply keeps its state. The first refusal pins the token.
          if (refusals === 0) expect((error as Error).message).toContain('BRICK_STATE_ILLEGAL')
          refusals++
        }
      }
      if (step % 10_000 === 9_999) check()
    }
    check()
    expect(refusals).toBeGreaterThan(0)
    expect(coupled).toBeGreaterThan(0)
  }, 120_000)
})

// spec: CITY-PLANET-R020.6, CITY-PLANET-R020.7, CITY-PLANET-R020.8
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
 *
 * CITY-PLANET-R020.8: streaming spends a fixed generation share and loses
 * detail before it stalls. A share for 40 bricks starts the 40 highest needs
 * of 64 queued and 24 wait; a brick under an active body outranks every other
 * one; and 5000 needs of a stopped camera drain in need order so the queue
 * is empty after 2 s at the 0.8 ms share.
 *
 * CITY-PLANET-R020.6: the arena keeps the view. 10000 drawn needs into a
 * 1000-slot store keep the 1000 highest needs and their parents and evict the
 * out-of-view seeds lowest need first; a needed parent never leaves; when
 * out-of-view eviction cannot raise the bound the step reports `coarsened`;
 * and the disk cache misses on a changed edit digest, keeps results of at
 * most 5 ms of CPU out, stores nothing on a refused write and drops the
 * least recently used entry first.
 */
import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, mulberry32 } from '../../../src/engine/core/prng'
import { children, decode, encode, parent } from '../../../src/engine/planet/brickKey'
import { createStreamingQueue, STREAM_QUEUE_LIMIT, type StreamPriority, type StreamRequest } from '../../../src/engine/arch/streaming'
import { brickStep, createBrickStore, planBricks, residencyStep, type BrickEvent, type BrickRecord, type BrickState } from '../../../src/engine/planet/brickStore'
import { BRICK_CACHE_BYTES, createBrickCache, type BrickCacheFs } from '../../../src/engine/planet/brickCache'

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

/** The work classes in run order, the order the queue ranks them. */
const CLASS_RANK: Readonly<Record<StreamPriority, number>> = Object.freeze({ collision: 0, context: 1, asset: 2 })

/** One queued brick request seen from the test's camera at the origin. */
function brickReq(id: number, priority: StreamPriority, x: number, z: number): StreamRequest {
  return { id, priority, position: { x, z }, recipeVersion: 1 }
}

/** The squared distance of a request from the camera at the origin. */
function distSq(r: StreamRequest): number {
  return r.position.x * r.position.x + r.position.z * r.position.z
}

/**
 * `count` seeded brick needs in need order -- the class first, then the
 * squared distance, then the id: the order the queue ranks, and so the order
 * a frame starts them.
 */
function seededNeeds(count: number): StreamRequest[] {
  const rng = mulberry32(DEFAULT_SEED)
  const needs: StreamRequest[] = []
  for (let i = 0; i < count; i++) {
    const priority: StreamPriority = i < 50 ? 'collision' : i < 2500 ? 'context' : 'asset'
    needs.push(brickReq(i + 1, priority, (rng() - 0.5) * 8000, (rng() - 0.5) * 8000))
  }
  needs.sort((a, b) => {
    const byClass = CLASS_RANK[a.priority] - CLASS_RANK[b.priority]
    if (byClass !== 0) return byClass
    const byDist = distSq(a) - distSq(b)
    if (byDist !== 0) return byDist
    return a.id - b.id
  })
  return needs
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

  // spec: CITY-PLANET-R020.8
  it('share_order_and_settle_time', () => {
    const camera = { x: 0, z: 0 }

    // The share bounds a frame: a share for 40 bricks starts the 40 highest
    // needs of 64 queued, and 24 wait.
    const queue = createStreamingQueue({ camera: () => camera, recipeVersion: () => 1, demandRadius: 1e9 })
    // One brick under an active body (collision) placed far, so only its
    // class can put it first; forty bricks in view (context) and twenty-three
    // the camera reaches within 1 s (asset) fill the queue's 64.
    const underBody = brickReq(1, 'collision', 900, 0)
    const rng = mulberry32(DEFAULT_SEED)
    const feed: StreamRequest[] = [underBody]
    for (let i = 2; i <= 41; i++) feed.push(brickReq(i, 'context', (rng() - 0.5) * 200, (rng() - 0.5) * 200))
    for (let i = 42; i <= 64; i++) feed.push(brickReq(i, 'asset', (rng() - 0.5) * 4000, (rng() - 0.5) * 4000))
    for (const r of feed) queue.request(r)
    expect(queue.size()).toBe(64)

    const started = planBricks(queue, 40 * 0.008)
    expect(started).toHaveLength(40)
    expect(queue.size()).toBe(24)
    // The brick under the body outranks every other one, though it is far.
    expect(started[0].id).toBe(underBody.id)
    expect(started[0].priority).toBe('collision')
    // It started ahead of nearer bricks: the next start is a brick in view
    // much closer than the 900 m body brick.
    expect(distSq(started[1])).toBeLessThan(distSq(underBody))
    // The share is spent before the assets: none of them started.
    expect(started.every((r) => r.priority !== 'asset')).toBe(true)

    // A stopped camera: 5000 needs drain in need order, and the queue is
    // empty after 2 s at the 0.8 ms share.
    const settle = createStreamingQueue({ camera: () => camera, recipeVersion: () => 1, demandRadius: 1e9 })
    const needs = seededNeeds(5000)
    let next = 0
    const startedAll: StreamRequest[] = []
    for (let frame = 0; frame < 120; frame++) {
      while (settle.size() < STREAM_QUEUE_LIMIT && next < needs.length) settle.request(needs[next++])
      startedAll.push(...planBricks(settle, 0.8))
    }
    expect(settle.size()).toBe(0)
    expect(startedAll.map((r) => r.id)).toEqual(needs.map((r) => r.id))
  }, 60_000)

  // spec: CITY-PLANET-R020.6
  it('budget_eviction_order_and_cache', () => {
    // --- The arena keeps the 1000 highest needs and their parents.
    // The parent-closed top set: the root cube and its levels 1 to 3 whole
    // (585 bricks), then 415 level-4 children, 1000 in all. Needs go to the
    // sorted top set, so a parent always outranks its children and the
    // admission walk finds every ancestor resident already.
    const top: string[] = [encode(0, 0, 0, 0)]
    for (let level = 0; level < 3; level++) {
      const next: string[] = []
      for (const key of top) {
        if (decode(key).level === level) next.push(...children(key))
      }
      top.push(...next)
    }
    expect(top).toHaveLength(585)
    const level4: string[] = []
    for (const key of top) {
      if (decode(key).level === 3) level4.push(...children(key))
    }
    expect(level4).toHaveLength(4096)
    const sSet = new Set(top)
    for (let i = 0; i < 415; i++) sSet.add(level4[i])
    expect(sSet).toHaveLength(1000)
    const sortedTop = [...sSet].sort()
    // The 300 seeded records sit below the top set: level-4 keys the top set
    // does not hold, out of view, needs 1 to 300 in key order.
    const seededSorted = level4.slice(415, 715).sort()
    const seededRecords: BrickRecord[] = seededSorted.map((key, i) => ({
      key, state: 'ready', revision: 0, need: i + 1, slot: -1, blend: 0,
    }))
    const store = createBrickStore({ capacity: 1000, records: seededRecords })
    expect(store.used()).toBe(300)
    expect(store.free()).toBe(700)

    // The 10000 drawn needs: the 1000 top bricks get needs 10000 to 9001 in
    // breadth-first order, so a parent always outranks its children and the
    // admission walk finds every ancestor resident already, and 9000
    // further bricks (the remaining level-4 keys and level-5 children) get
    // 9000 down to 1.
    const need = new Map<string, number>()
    const bfsTop = [...top, ...level4.slice(0, 415)]
    bfsTop.forEach((key, i) => need.set(key, 10000 - i))
    const others: string[] = level4.slice(715)
    for (const key of level4) {
      if (others.length >= 9000) break
      others.push(...children(key))
    }
    const othersSorted = others.slice(0, 9000).sort()
    expect(othersSorted).toHaveLength(9000)
    othersSorted.forEach((key, i) => need.set(key, 9000 - i))
    expect(need).toHaveLength(10000)

    const outcome = residencyStep(store, need)
    // The store keeps the 1000 highest needs and their parents, and never
    // exceeds its size.
    expect([...store.keys()].sort()).toEqual(sortedTop)
    expect(store.used()).toBe(1000)
    expect(store.free()).toBe(0)
    // Every kept brick's parent is kept: the view has no hole.
    for (const key of store.keys()) {
      if (decode(key).level > 0) expect(store.record(parent(key))).toBeDefined()
    }
    // The admitted are exactly the top set, requested from absent.
    expect(outcome.admitted.length).toBe(1000)
    expect([...outcome.admitted].sort()).toEqual(sortedTop)
    for (const key of sSet) expect(store.record(key)?.state).toBe('requested')
    // The evicted are the 300 seeds, lowest need first: out of view leaves
    // first, by the lowest screen need.
    expect(outcome.evicted).toEqual(seededSorted)
    // Out-of-view eviction raised the bound without coarsening.
    expect(outcome.coarsened).toBe(false)

    // A materialised ancestor takes the slot and the need of the brick it
    // serves: one drawn level-3 brick on a cold store materialises its
    // whole chain to the root cube.
    const cold = createBrickStore({ capacity: 10 })
    const deepKey = encode(3, 1, 2, 3)
    const coldOutcome = residencyStep(cold, new Map([[deepKey, 7]]))
    expect(coldOutcome.admitted).toEqual([deepKey])
    expect(cold.used()).toBe(4)
    expect(cold.record(parent(deepKey))?.need).toBe(7)
    expect(cold.record(parent(parent(deepKey)))?.need).toBe(7)
    expect(cold.record(encode(0, 0, 0, 0))?.need).toBe(7)

    // --- A needed parent never leaves, and the bound decides the coarsening.
    // P hosts C; both are out of view. The bound is floor(100 x 0.03) = 3,
    // the free slots are 1, so the step evicts: P is skipped as a needed
    // parent, then C and the two lowest-need fillers leave and the free
    // slots rise above the bound.
    const pKey = encode(2, 1, 2, 3)
    const cKey = children(pKey)[0] as string
    const fillerKeys: string[] = []
    for (let x = 0; x < 5 && fillerKeys.length < 97; x++) {
      for (let y = 0; y < 5 && fillerKeys.length < 97; y++) {
        for (let z = 0; z < 5 && fillerKeys.length < 97; z++) {
          fillerKeys.push(encode(5, x, y, z))
        }
      }
    }
    const fillersSorted = fillerKeys.sort()
    const protectRecords: BrickRecord[] = [
      { key: pKey, state: 'ready', revision: 0, need: 0, slot: -1, blend: 0 },
      { key: cKey, state: 'ready', revision: 0, need: 1, slot: -1, blend: 0 },
      ...fillersSorted.map((key, i) => ({ key, state: 'ready' as const, revision: 0, need: i + 2, slot: -1, blend: 0 })),
    ]
    const protectStore = createBrickStore({ capacity: 100, records: protectRecords })
    const protectOutcome = residencyStep(protectStore, new Map())
    expect(protectStore.record(pKey)).toBeDefined()
    expect(protectStore.record(cKey)).toBeUndefined()
    expect(protectOutcome.evicted).toEqual([cKey, fillersSorted[0], fillersSorted[1]])
    expect(protectOutcome.coarsened).toBe(false)

    // When out-of-view eviction cannot raise the bound, the whole view gets
    // one step coarser: 97 drawn residents fill the store, the 3 spare
    // out-of-view records leave, and the bound is still at 3.
    const hundred: string[] = []
    for (let x = 0; x < 5 && hundred.length < 100; x++) {
      for (let y = 0; y < 5 && hundred.length < 100; y++) {
        for (let z = 0; z < 5 && hundred.length < 100; z++) {
          hundred.push(encode(5, x, y, z))
        }
      }
    }
    const hundredSorted = hundred.sort()
    const coarsenStore = createBrickStore({
      capacity: 100,
      records: hundredSorted.map((key) => ({ key, state: 'ready' as const, revision: 0, need: 0, slot: -1, blend: 0 })),
    })
    const coarsenNeed = new Map<string, number>()
    for (let i = 0; i < 97; i++) coarsenNeed.set(hundredSorted[i], i + 1)
    const coarsenOutcome = residencyStep(coarsenStore, coarsenNeed)
    expect(coarsenOutcome.coarsened).toBe(true)
    expect(coarsenOutcome.evicted).toEqual(hundredSorted.slice(97))
    expect(coarsenStore.used()).toBe(97)

    // --- The disk cache keeps slow work and misses on a changed digest.
    expect(BRICK_CACHE_BYTES).toBe(2048 * 1024 * 1024)
    const fs = new FakeBrickCacheFs()
    const cache = createBrickCache({ fs })
    const data = new Uint8Array([1, 2, 3])
    expect(cache.put('k1', 'aa', 'bb', data, 10)).toBe(true)
    expect(cache.get('k1', 'aa', 'bb')).toEqual(data)
    expect(cache.get('k1', 'aa', 'cc')).toBeNull()
    expect(cache.get('k1', 'ad', 'bb')).toBeNull()
    // Results of at most 5 ms of CPU do not enter.
    expect(cache.put('k2', 'aa', 'bb', data, 5)).toBe(false)
    expect(cache.get('k2', 'aa', 'bb')).toBeNull()
    // A refused write stores nothing and leaves the view complete.
    fs.quota = true
    expect(cache.put('k3', 'aa', 'bb', data, 10)).toBe(false)
    expect(cache.bytes()).toBe(3)
    expect(cache.get('k1', 'aa', 'bb')).toEqual(data)
    fs.quota = false
    // The least recently used entry leaves first.
    const smallFs = new FakeBrickCacheFs()
    const small = createBrickCache({ fs: smallFs, maxBytes: 192 })
    const entry = (fill: number): Uint8Array => new Uint8Array(64).fill(fill)
    expect(small.put('A', 'aa', 'bb', entry(1), 10)).toBe(true)
    expect(small.put('B', 'aa', 'bb', entry(2), 10)).toBe(true)
    expect(small.put('C', 'aa', 'bb', entry(3), 10)).toBe(true)
    expect(small.get('A', 'aa', 'bb')).toEqual(entry(1))
    expect(small.put('D', 'aa', 'bb', entry(4), 10)).toBe(true)
    expect(small.get('B', 'aa', 'bb')).toBeNull()
    expect(small.get('A', 'aa', 'bb')).toEqual(entry(1))
    expect(small.get('C', 'aa', 'bb')).toEqual(entry(3))
    expect(small.get('D', 'aa', 'bb')).toEqual(entry(4))
    expect(small.bytes()).toBeLessThanOrEqual(192)
  })
})

/** The private file system of the origin, faked by the test. */
class FakeBrickCacheFs implements BrickCacheFs {
  readonly files = new Map<string, Uint8Array>()
  quota = false
  read(path: string): Uint8Array | null {
    return this.files.get(path) ?? null
  }
  write(path: string, data: Uint8Array): void {
    if (this.quota) throw new Error('quota exceeded')
    this.files.set(path, data)
  }
  remove(path: string): void {
    this.files.delete(path)
  }
}

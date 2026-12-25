// spec: CITY-CONTROL-R004.7
import { expect, test, type Page } from '@playwright/test'
import type { CityActions } from '../src/engine/core/types'
import type { InputPath } from '../src/engine/control/inputBatch'
import { createPlayerSurface, logDigest, type LogEntry } from '../src/engine/control/playerSurface'

/** The sandbox embed page at seed 42, paused from boot so time moves only by `stepPaused`. */
const PAGE = '/src/embed/index.html?source=demo&sandbox=1&speed=0&seed=42'
/** 60 control ticks forward at 3.5 m/s: 10.5 m. */
const WALK_TICKS = 60
const FOCUS = { x: 18, z: -12 }

interface HandleLike {
  getState(): { status: string }
  dispatch(action: unknown): void
  observe(): unknown
  command(cmd: unknown): unknown
  inputBatch(samples: unknown): Promise<{ accepted: number; rejection?: unknown }>
  acquireInput(): unknown
  debug(name: string, args?: unknown): { ok: boolean }
  commandLog(): LogEntry[]
}

async function mount(page: Page): Promise<{ building: string; origin: number }> {
  await page.goto(PAGE)
  await page.waitForFunction(
    () => (Reflect.get(window, 'arboraCityHandle') as HandleLike | undefined)?.getState().status === 'ready',
    undefined,
    { timeout: 90_000 },
  )
  // The fixture: the first building with rooms to enter, read from the dev server's sim module.
  const building = await page.evaluate(async () => {
    const sim = (await import(/* @vite-ignore */ '/src/engine/core/sim.ts')) as {
      world: { buildings: Record<string, { id: string; rooms: unknown[] }> }
    }
    return Object.values(sim.world.buildings).find((b) => b.rooms.length > 0)?.id ?? ''
  })
  const origin = await page.evaluate(() => (Reflect.get(window, 'arboraCityHandle') as HandleLike).commandLog().length)
  return { building, origin }
}

const step = (page: Page, n: number): Promise<void> =>
  page.evaluate((count) => {
    const h = Reflect.get(window, 'arboraCityHandle') as HandleLike
    for (let i = 0; i < count; i++) if (!h.debug('stepPaused').ok) throw new Error('stepPaused refused')
  }, n)

const forward = (n: number): unknown[] =>
  Array.from({ length: n }, () => ({ dt: 0.05, move: { x: 0, y: 1 }, look: { x: 0, y: 0 }, buttons: {} }))

async function finish(page: Page, origin: number): Promise<{ observation: unknown; digest: string; log: LogEntry[] }> {
  const { observation, log } = await page.evaluate((start) => {
    const h = Reflect.get(window, 'arboraCityHandle') as HandleLike
    return { observation: h.observe(), log: h.commandLog().slice(start) }
  }, origin)
  return { observation, log, digest: logDigest(log) }
}

/** A `CityActions` that records the actions applied to it. */
function recordingActions(calls: string[]): CityActions {
  const rec =
    (name: string) =>
    (...args: unknown[]): void => {
      calls.push(`${name}${JSON.stringify(args)}`)
    }
  return {
    dispatch: rec('dispatch'),
    onboard: rec('onboard'),
    focus: rec('focus'),
    overview: rec('overview'),
    setSelected: rec('setSelected'),
    speed: rec('speed'),
    setActivity: rec('setActivity'),
    setView: rec('setView'),
    scrub: rec('scrub'),
    setAudio: rec('setAudio'),
    enterBuilding: rec('enterBuilding'),
    exitInterior: rec('exitInterior'),
    startTour: rec('startTour'),
    layoutEdit: () => Promise.resolve({ ok: true }),
    toggleFirstPerson: rec('toggleFirstPerson'),
    openDialogue: rec('openDialogue'),
    sendDialogue: rec('sendDialogue'),
    closeDialogue: rec('closeDialogue'),
    npcDialogue: () => Promise.reject(new Error('unused')),
    npcNearby: () => [],
  }
}

// spec: CITY-CONTROL-R004.7
test('agent_and_player_routes_reach_equal_state', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  // The person: the host's action path and the keyboard.
  const person = await mount(page)
  expect(person.building).not.toBe('')
  await page.evaluate((focus) => {
    ;(Reflect.get(window, 'arboraCityHandle') as HandleLike).dispatch({ type: 'focus', x: focus.x, z: focus.z })
  }, FOCUS)
  await page.keyboard.down('KeyW')
  await step(page, WALK_TICKS)
  await page.keyboard.up('KeyW')
  await step(page, 1)
  await page.evaluate((buildingId) => {
    ;(Reflect.get(window, 'arboraCityHandle') as HandleLike).dispatch({ type: 'enterBuilding', buildingId })
  }, person.building)
  const personEnd = await finish(page, person.origin)

  // The agent: observe, command and inputBatch on a fresh page from the same seed.
  const agent = await mount(page)
  expect(agent.building).toBe(person.building)
  const first = (await page.evaluate(() => (Reflect.get(window, 'arboraCityHandle') as HandleLike).observe())) as { tick: number }
  expect(first.tick).toBe(0)
  await page.evaluate((focus) => {
    const h = Reflect.get(window, 'arboraCityHandle') as HandleLike
    if (h.acquireInput() !== null) throw new Error('input refused')
    const result = h.command({ requestId: 'agent-focus', family: 'world', verb: 'focus', args: focus }) as { rejection?: unknown }
    if (result.rejection) throw new Error(JSON.stringify(result.rejection))
  }, FOCUS)
  for (let batch = 0; batch < WALK_TICKS / 20; batch++) {
    const done = page.evaluate(
      (samples) => (Reflect.get(window, 'arboraCityHandle') as HandleLike).inputBatch(samples),
      forward(20),
    )
    await step(page, 20)
    const result = await done
    expect(result).toMatchObject({ accepted: 20 })
    expect(result.rejection).toBeUndefined()
  }
  await step(page, 1)
  const enter = { requestId: 'agent-enter', family: 'vehicle', verb: 'enter', args: { entityId: agent.building } }
  const entered = await page.evaluate((cmd) => (Reflect.get(window, 'arboraCityHandle') as HandleLike).command(cmd), enter)
  expect(entered).toMatchObject({ requestId: 'agent-enter', appliedTick: WALK_TICKS + 1, entityId: agent.building })
  const agentEnd = await finish(page, agent.origin)

  // The final observations and the tick-log digests are equal.
  expect(agentEnd.observation).toEqual(personEnd.observation)
  expect(agentEnd.log).toEqual(personEnd.log)
  expect(agentEnd.digest).toBe(personEnd.digest)
  expect(personEnd.log.map((e) => [e.tick, e.kind, e.kind === 'action' ? e.payload.type : e.payload.moveY])).toEqual([
    [0, 'action', 'focus'],
    [1, 'input', 1],
    [WALK_TICKS + 1, 'input', 0],
    [WALK_TICKS + 1, 'action', 'enterBuilding'],
  ])
  const avatar = (agentEnd.observation as { view: { avatar: { x: number; z: number } } }).view.avatar
  expect(Math.hypot(avatar.x, avatar.z)).toBeGreaterThan(10)

  // A repeated request id changes nothing.
  const again = await page.evaluate((cmd) => (Reflect.get(window, 'arboraCityHandle') as HandleLike).command(cmd), enter)
  expect(again).toEqual(entered)
  const after = await finish(page, agent.origin)
  expect(after.digest).toBe(agentEnd.digest)
  expect(after.observation).toEqual(agentEnd.observation)

  // A headless Node run applies the same commands and logs the same ticks.
  const calls: string[] = []
  const still: InputPath = { setHeld: () => undefined, tick: () => undefined, pose: () => undefined }
  const headless = createPlayerSurface(recordingActions(calls), {
    sandbox: true,
    nowMs: () => 0,
    path: still,
    canEnter: (id) => id === agent.building,
    view: () => ({ mode: '2d', cameraMode: 'overview', speed: 0 }),
    selection: () => null,
    resources: () => ({}),
    entities: () => [],
    debugTools: {
      paused: () => true,
      stepSim: () => undefined,
      diagnostics: () => ({ frame: { lastMs: 0, avgMs: 0 }, terrainQueue: 0, assetQueue: 0, eventCursor: 0 }),
      findFixture: () => null,
      markTrace: () => undefined,
    },
  })
  expect(headless.acquireInput()).toBeNull()
  headless.command({ requestId: 'agent-focus', family: 'world', verb: 'focus', args: FOCUS })
  for (let batch = 0; batch < WALK_TICKS / 20; batch++) {
    const done = headless.inputBatch(forward(20))
    for (let i = 0; i < 20; i++) headless.debug('stepPaused')
    expect(await done).toMatchObject({ accepted: 20 })
  }
  headless.debug('stepPaused')
  headless.command(enter)
  headless.command(enter)
  expect(logDigest(headless.commandLog())).toBe(agentEnd.digest)
  expect(calls).toEqual([`focus[${FOCUS.x},${FOCUS.z}]`, `enterBuilding["${agent.building}"]`])
  expect(errors).toEqual([])
})

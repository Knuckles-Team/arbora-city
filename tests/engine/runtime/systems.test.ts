// spec: CITY-ARCH-R014
/**
 * @file systems.test.ts
 * @description CITY-ARCH-R014: the fixed game-system registry, and the
 * explicit lifecycle machine every system carries. Three fake systems record
 * calls in registry order for 10 ticks; a `vehicle` command reaches only the
 * vehicles handler through the router; two systems registering one family
 * throw SYSTEM_FAMILY_CONFLICT at module load; the server tick and the
 * worker tick produce equal state digests over 100 ticks. Plus: every system
 * carries Created -> Initialized -> Running -> Disposed through the
 * transition table, and the registry never produces an implicit state.
 */
import { describe, expect, it } from 'vitest'
import {
  SYSTEMS,
  COMMAND_ROUTER,
  SystemFamilyConflict,
  createCommandRouter,
  initSystems,
  runSystems,
  type GameSystem,
  type CommandRouter,
} from '../../../src/engine/runtime/systems'
import {
  createLifecycleMachine,
  transitionLifecycle,
  IllegalLifecycleTransition,
  type LifecycleMachineHandle,
} from '../../../src/engine/runtime/lifecycle'
import { step, type SimState } from '../../../src/engine/runtime/step'
import { TICK_MS } from '../../../src/engine/runtime/constants'
import { bootWorld } from '../../../src/engine/runtime/replay'
import { createSimWorkerState, wakeSimWorker } from '../../../src/engine/runtime/sim.worker'
import { stateDigest } from '../../../src/engine/runtime/digest'
import { resetSim } from '../../../src/engine/core/sim'
import { createPlayerCommands, type PlayerCommand } from '../../../src/engine/control/playerCommands'
import type { CityActions } from '../../../src/engine/core/types'

const SPEC_ORDER = [
  'input',
  'player',
  'vehicles',
  'npc',
  'combat',
  'physics',
  'economy',
  'craft',
  'progression',
  'world',
  'presentation-events',
] as const

describe('registry', () => {
  it('holds the 11 systems in the spec order, frozen', () => {
    expect(SYSTEMS.map((s) => s.id)).toEqual([...SPEC_ORDER])
    expect(Object.isFrozen(SYSTEMS)).toBe(true)
  })

  it('has a unique id per system', () => {
    const ids = SYSTEMS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('carries one explicit lifecycle machine per system', () => {
    for (const system of SYSTEMS) {
      expect(system.lifecycle).toBeDefined()
      expect(typeof system.lifecycle.state()).toBe('string')
    }
  })

  it('the module-load router resolves no family yet — registrations land with the rows that give a domain a handler', () => {
    expect(COMMAND_ROUTER.families).toEqual([])
    expect(COMMAND_ROUTER.resolve('vehicle')).toBeNull()
  })
})

describe('systems_run_in_fixed_order_and_commands_route_by_family', () => {
  it('three fake systems record calls in registry order for 10 ticks, and init once per system', () => {
    const stepped: string[] = []
    const initialized: string[] = []
    const machines: LifecycleMachineHandle[] = []
    const fakes: GameSystem[] = ['a', 'b', 'c'].map((id) => {
      const machine = createLifecycleMachine(id)
      machines.push(machine)
      return {
        id,
        init: () => {
          initialized.push(id)
          machine.init()
        },
        step: () => {
          stepped.push(id)
          machine.tick()
        },
        lifecycle: machine.view(),
      }
    })
    initSystems(fakes, { tick: 0, timeMs: 0, rng: 0 })
    expect(initialized).toEqual(['a', 'b', 'c'])
    expect(machines.map((m) => m.state())).toEqual(['Initialized', 'Initialized', 'Initialized'])

    for (let i = 0; i < 10; i++) runSystems(fakes, { tick: i, timeMs: i * TICK_MS, rng: 0 }, [], TICK_MS)
    expect(stepped).toHaveLength(30)
    expect(stepped.slice(0, 3)).toEqual(['a', 'b', 'c'])
    expect(stepped.slice(-3)).toEqual(['a', 'b', 'c'])
    expect(stepped.filter((s) => s === 'a')).toHaveLength(10)
    expect(stepped.filter((s) => s === 'b')).toHaveLength(10)
    expect(stepped.filter((s) => s === 'c')).toHaveLength(10)
    // init once at boot, never per tick — each fake's machine moved once and stayed Running
    expect(initialized).toHaveLength(3)
    expect(machines.map((m) => m.state())).toEqual(['Running', 'Running', 'Running'])
  })

  it('a vehicle command reaches only the vehicles handler, through the router', () => {
    const calls: string[] = []
    const systems: GameSystem[] = ['input', 'npc', 'vehicles'].map((id) => {
      const machine = createLifecycleMachine(id)
      return {
        id,
        init: () => machine.init(),
        step: () => machine.tick(),
        commands:
          id === 'npc'
            ? {
                npc: (_state: SimState) => {
                  calls.push('npc')
                },
              }
            : id === 'vehicles'
              ? {
                  vehicle: (_state: SimState, requestId: string, verb: string) => calls.push(`vehicles:${requestId}:${verb}`),
                }
              : undefined,
        lifecycle: machine.view(),
      }
    })
    const router: CommandRouter = createCommandRouter(systems)

    const recordingActions = (): CityActions => {
      const noop = (): void => undefined
      return {
        dispatch: noop,
        onboard: noop,
        focus: noop,
        overview: noop,
        setSelected: noop,
        speed: noop,
        setActivity: noop,
        setView: noop,
        scrub: noop,
        setAudio: noop,
        enterBuilding: noop,
        exitInterior: noop,
        startTour: noop,
        layoutEdit: () => Promise.resolve({ ok: true }),
        toggleFirstPerson: noop,
        openDialogue: noop,
        sendDialogue: noop,
        closeDialogue: noop,
        npcDialogue: () => Promise.reject(new Error('unused')),
        npcNearby: () => [],
      }
    }

    const commands = createPlayerCommands(
      {
        actions: recordingActions(),
        tick: () => 5,
        nowMs: () => 0,
        inputOwnedByHuman: () => false,
        canEnter: () => true,
      },
      { router },
    )
    const cmd = { requestId: 'req-1', family: 'vehicle', verb: 'enter', args: { entityId: 'e-1' } } as unknown as PlayerCommand
    const result = commands.applyPlayerCommand(cmd)
    expect(result.rejection).toBeUndefined()
    expect(result.appliedTick).toBe(5)
    expect(calls).toEqual(['vehicles:req-1:enter'])
  })

  it('two systems registering npc throw SYSTEM_FAMILY_CONFLICT', () => {
    const machineA = createLifecycleMachine('a')
    const machineB = createLifecycleMachine('b')
    const a: GameSystem = {
      id: 'a',
      init: () => machineA.init(),
      step: () => machineA.tick(),
      commands: { npc: () => undefined },
      lifecycle: machineA.view(),
    }
    const b: GameSystem = {
      id: 'b',
      init: () => machineB.init(),
      step: () => machineB.tick(),
      commands: { npc: () => undefined },
      lifecycle: machineB.view(),
    }
    try {
      createCommandRouter([a, b])
      expect.unreachable('expected createCommandRouter to throw')
    } catch (err) {
      expect(err).toBeInstanceOf(SystemFamilyConflict)
      expect((err as SystemFamilyConflict).code).toBe('SYSTEM_FAMILY_CONFLICT')
      expect((err as SystemFamilyConflict).family).toBe('npc')
      expect((err as SystemFamilyConflict).systems).toEqual(['a', 'b'])
    }
  })

  it('the server tick and the worker tick produce equal state digests over 100 ticks', () => {
    resetSim()
    bootWorld(42, null, { timeOfDayS: 9 * 3600 })
    let serverTick = 0
    let rng = 0
    while (serverTick < 100) {
      const next = step({ tick: serverTick, timeMs: serverTick * TICK_MS, rng }, [], TICK_MS, 1)
      serverTick = next.tick
      rng = next.rng
    }
    const serverDigest = stateDigest()

    resetSim()
    const state = createSimWorkerState(42, 0, 1)
    let now = 0
    for (let i = 0; i < 100; i++) {
      now += TICK_MS
      wakeSimWorker(state, now)
    }
    const workerDigest = stateDigest()

    expect(state.steps).toBe(100)
    expect(workerDigest).toBe(serverDigest)
    resetSim()
  })

  it('the registry systems carry their machines to Running after a boot', () => {
    // createSimWorkerState above (or any worker boot) inits the registry once;
    // wakeSimWorker steps it — every system's lifecycle is Initialized or Running.
    for (const system of SYSTEMS) {
      const state = system.lifecycle.state()
      expect(['Initialized', 'Running']).toContain(state)
    }
  })
})

describe('every system carries the explicit lifecycle machine', () => {
  it('the transition table walks Created -> Initialized -> Running -> Disposed, and every illegal pair raises IllegalLifecycleTransition', () => {
    expect(transitionLifecycle('Created', 'Init')).toBe('Initialized')
    expect(transitionLifecycle('Initialized', 'Init')).toBe('Initialized')
    expect(transitionLifecycle('Running', 'Init')).toBe('Running')
    expect(transitionLifecycle('Initialized', 'Tick')).toBe('Running')
    expect(transitionLifecycle('Running', 'Tick')).toBe('Running')
    expect(transitionLifecycle('Created', 'Dispose')).toBe('Disposed')
    expect(transitionLifecycle('Initialized', 'Dispose')).toBe('Disposed')
    expect(transitionLifecycle('Running', 'Dispose')).toBe('Disposed')

    const illegal = [
      ['Created', 'Tick'],
      ['Disposed', 'Init'],
      ['Disposed', 'Tick'],
      ['Disposed', 'Dispose'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionLifecycle(state, event)).toThrow(IllegalLifecycleTransition)
    }
  })

  it('the machine moves through init, tick and dispose, and dispose is terminal', () => {
    const machine = createLifecycleMachine('fresh')
    expect(machine.state()).toBe('Created')
    machine.init()
    expect(machine.state()).toBe('Initialized')
    machine.tick()
    expect(machine.state()).toBe('Running')
    machine.dispose()
    expect(machine.state()).toBe('Disposed')
    expect(() => machine.init()).toThrow(IllegalLifecycleTransition)
    expect(() => machine.tick()).toThrow(IllegalLifecycleTransition)
  })
})

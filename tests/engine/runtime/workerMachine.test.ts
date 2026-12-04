// spec: CITY-RUNTIME-R001.1
/**
 * @file workerMachine.test.ts
 * @description The explicit lifecycle machine of the sim worker:
 * `Running -> Disposed`. The machine exposes its states and events; the
 * Dispose edge lands Disposed; Dispose in Disposed (and every other pair)
 * raises IllegalWorkerTransition.
 */
import { describe, expect, it } from 'vitest'
import {
  WORKER_STATES,
  WORKER_EVENTS,
  IllegalWorkerTransition,
  transitionWorker,
  createWorkerMachine,
} from '../../../src/engine/runtime/workerMachine'

describe('the worker lifecycle machine', () => {
  it('exposes its states and events', () => {
    expect(WORKER_STATES).toEqual(['Running', 'Disposed'])
    expect(WORKER_EVENTS).toEqual(['Dispose'])
  })

  it('walks the one legal edge and refuses everything else', () => {
    expect(transitionWorker('Running', 'Dispose')).toBe('Disposed')
    expect(() => transitionWorker('Disposed', 'Dispose')).toThrow(IllegalWorkerTransition)
  })

  it('a fresh machine starts in Running and ends Disposed', () => {
    const machine = createWorkerMachine()
    expect(machine.state()).toBe('Running')
    machine.dispose()
    expect(machine.state()).toBe('Disposed')
    expect(() => machine.dispose()).toThrow(IllegalWorkerTransition)
  })
})

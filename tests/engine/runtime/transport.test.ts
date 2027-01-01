/**
 * @file transport.test.ts
 * @description The snapshot transport of CITY-RUNTIME-R001.3: an isolated page selects `shared`, and the shared buffer
 * never hands out the slot that is published or read.
 */
import { describe, expect, it } from 'vitest'
import { SnapshotLayout } from '../../../src/engine/runtime/snapshot'
import { CONTROL_BYTES, createSharedSnapshotTransport, selectTransport, SNAPSHOT_POOL } from '../../../src/engine/runtime/transport'

describe('the snapshot transports', () => {
  it('the_page_isolation_selects_the_transport', () => {
    expect(selectTransport()).toBe('transfer')
    Object.defineProperty(globalThis, 'crossOriginIsolated', { value: true, configurable: true, writable: true })
    try {
      expect(selectTransport()).toBe('shared')
    } finally {
      delete (globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated
    }
  })

  it('the_shared_transport_keeps_the_published_and_the_read_slot', () => {
    // The shared transport keeps its control pair: both words start at -1, and
    // a written slot is one that is neither latestSlot nor readingSlot.
    const sharedTransport = createSharedSnapshotTransport()
    expect(sharedTransport.buffer.byteLength).toBe(CONTROL_BYTES + SNAPSHOT_POOL * SnapshotLayout.bytes)
    expect(sharedTransport.latest()).toBe(-1)
    expect(sharedTransport.reading()).toBe(-1)
    expect(sharedTransport.pickSlot()).toBe(0)
    sharedTransport.publish(0)
    expect(sharedTransport.latest()).toBe(0)
    expect(sharedTransport.pickSlot()).toBe(1)
    sharedTransport.markReading(1)
    expect(sharedTransport.reading()).toBe(1)
    expect(sharedTransport.pickSlot()).toBe(2)
  })
})

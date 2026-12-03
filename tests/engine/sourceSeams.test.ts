// @vitest-environment jsdom
// spec: CITY-SOURCE-R012
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAvatarPresenceManager, type HeartbeatParams } from '../../src/engine/core/avatarPresence'
import { FLEET_SNAPSHOT, fleetToConnectors, type FleetServer } from '../../src/engine/core/ecosystem'
import { createEcosystemMirror, type EcosystemEvent } from '../../src/engine/core/ecosystemMirror'
import type { LayoutOverride } from '../../src/engine/core/layoutEdit'
import { createMedullaLayoutClient } from '../../src/engine/core/medullaLayout'
import { REPO_ROOT } from '../support/kit'

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? files(p) : /\.ts$/.test(name) ? [p] : []
  })
}

function setAuth(on: boolean): void {
  const w = window as unknown as Record<string, unknown>
  if (on) {
    w.__ARBORA_AUTHENTICATED = true
    w.__ARBORA_AVATAR_ID = 'me'
  } else {
    delete w.__ARBORA_AUTHENTICATED
    delete w.__ARBORA_AVATAR_ID
  }
}

describe('engine modules reach Arbora only through the injected source (CITY-SOURCE-R012)', () => {
  afterEach(() => setAuth(false))

  it('mirror_layout_and_presence_go_through_the_source_and_name_no_url', async () => {
    // The mirror polls the source's fleet once and emits the new connector.
    const base = fleetToConnectors(FLEET_SNAPSHOT)
    const fresh: FleetServer = { server: 'brand-new-mcp', toolCount: 2, tools: ['a', 'b'], packStatus: 'served' }
    const servers: FleetServer[] = [...FLEET_SNAPSHOT, fresh]
    const fleet = vi.fn(() => Promise.resolve(servers))
    const mirror = createEcosystemMirror({ baseConnectors: base, autoPoll: false, source: { fleet }, log: () => undefined })
    const polled = await (mirror as unknown as { poll: () => Promise<{ success: boolean; events: EcosystemEvent[] }> }).poll()
    expect(fleet).toHaveBeenCalledTimes(1)
    expect(polled.success).toBe(true)
    expect(polled.events.some((e) => JSON.stringify(e).includes('brand-new-mcp'))).toBe(true)

    // The layout client publishes through saveEdits without a saveRemote.
    const saved: LayoutOverride[] = []
    const client = createMedullaLayoutClient('seams', {
      store: { data: new Map() },
      source: {
        saveEdits: (doc) => {
          saved.push(doc)
          return Promise.resolve({ status: 'done', value: null })
        },
      },
    })
    const doc: LayoutOverride = { version: 1, moves: [{ buildingId: 'alpha-mcp', plot: 3, rotation: 90 }], roads: [], styles: [] }
    const published = await client.publishLayout(doc)
    expect(published.doc.moves).toEqual(doc.moves)
    expect(saved).toHaveLength(1)
    expect(saved[0].moves).toEqual(doc.moves)

    // The presence manager sends the six flat keys through the port.
    setAuth(true)
    const sent: HeartbeatParams[] = []
    const manager = createAvatarPresenceManager({
      now: () => 0,
      presence: {
        presence: () => Promise.resolve({ revision: 3, live: true, entities: [] }),
        heartbeat: (p) => {
          sent.push(p)
          return Promise.resolve()
        },
      },
    })
    await new Promise((r) => setTimeout(r, 0))
    await manager.publishHeartbeat({ avatarId: 'me', position: { x: 1, z: 2 }, heading: 0.5, activity: 'inside', timestamp: 0, zone: 'plaza', targetRef: 'library' })
    manager.disconnect()
    expect(sent).toEqual([{ expected_revision: 3, x: 1, y: 2, heading: 0.5, activity_state: 'inside', target_ref: 'library' }])

    // No engine file names a served URL.
    const named = files(join(REPO_ROOT, 'src', 'engine')).filter((f) => readFileSync(f, 'utf8').includes('/api/'))
    expect(named).toEqual([])
  })
})

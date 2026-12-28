// spec: CITY-KIT-R002
/**
 * @file sockets.test.ts
 * @description CITY-KIT-R002: every building family places a door socket
 * on the grid, every socket position is a multiple of 0.5 m, and every
 * tower mid section carries its stack sockets. The `readSockets` math is
 * pinned on a synthetic GLB, so it holds without a built kit.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { builtKit, kitAvailable } from '../support/builtKit'
import { SOCKET_KINDS, readSockets } from '../../src/engine/kit/sockets'

/** One kit family of the built catalog. */
interface CatFamily {
  id: string
  file: string
  sockets: { kind: string; dir: readonly [number, number, number]; position: readonly [number, number, number] }[]
}

/** Wrap one glTF JSON document in a GLB container; the JSON chunk is padded with spaces (glTF spec). */
function glb(json: object): Uint8Array {
  const body = new TextEncoder().encode(JSON.stringify(json))
  const pad = (4 - (body.length % 4)) % 4
  const total = 12 + 8 + body.length + pad
  const buf = new Uint8Array(total)
  const view = new DataView(buf.buffer)
  view.setUint32(0, 0x46546c67, true) // glTF magic
  view.setUint32(4, 2, true)
  view.setUint32(8, total, true)
  view.setUint32(12, body.length + pad, true)
  view.setUint32(16, 0x4e4f534a, true) // JSON chunk
  buf.set(body, 20)
  for (let i = 0; i < pad; i += 1) buf[20 + body.length + i] = 0x20
  return buf
}

describe('readSockets of the kit piece', () => {
  it('reads the sockets of a synthetic GLB in world space', () => {
    const sockets = readSockets(
      glb({
        scenes: [{ nodes: [0] }],
        nodes: [
          { name: 'piece', translation: [1, 0, 0], children: [1, 2] },
          { name: 'socket.door.1', translation: [0.5, 0, 0], extras: { socket: { kind: 'door', dir: [0, -1, 0] } } },
          { name: 'socket.stack_top.1', translation: [0, 3.2, 0], extras: { socket: { kind: 'stack_top', dir: [0, 0, 1] } } },
        ],
      }),
    )
    expect(sockets).toHaveLength(2)
    expect(sockets[0]).toEqual({ kind: 'door', dir: [0, -1, 0], position: [1.5, 0, 0] })
    expect(sockets[1]).toEqual({ kind: 'stack_top', dir: [0, 0, 1], position: [1, 3.2, 0] })
    // A node named like a socket without extras still reads, with the name's kind.
    const named = readSockets(
      glb({ scenes: [{ nodes: [0] }], nodes: [{ name: 'root', children: [1] }, { name: 'socket.seat.2', translation: [2, 0, 1] }] }),
    )
    expect(named).toEqual([{ kind: 'seat', dir: [0, 1, 0], position: [2, 0, 1] }])
    // A piece without sockets reads as none.
    expect(readSockets(glb({ scenes: [{ nodes: [0] }], nodes: [{ name: 'plain' }] }))).toEqual([])
  })
})

describe.skipIf(!kitAvailable)('CITY-KIT-R002 sockets of the built kit', () => {
  // The gate reads a freshly built kit: the full pipeline of 230 families,
  // which runs long by design (CITY-KIT-R021).
  it(
    'every_building_has_a_door_socket_on_the_grid',
    async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8')) as { families: CatFamily[] }
    const families = catalog.families
    expect(families.length).toBeGreaterThan(0)
    // Every building family has at least 1 door socket, and every socket
    // position of every family is a multiple of 0.5 m.
    for (const fam of families) {
      const sockets = readSockets(readFileSync(join(dir, fam.file)))
      for (const socket of sockets) {
        expect(SOCKET_KINDS, `${fam.id}: ${socket.kind} is a socket kind`).toContain(socket.kind)
        for (const axis of socket.position) {
          expect(Math.abs(axis * 2 - Math.round(axis * 2)), `${fam.id}: the socket sits on the 0.5 m grid`).toBeLessThan(1e-6)
        }
      }
      if (fam.id.startsWith('building.')) {
        expect(sockets.filter((socket) => socket.kind === 'door').length, `${fam.id} has a door socket`).toBeGreaterThan(0)
      }
    }
    // Every tower mid section has stack_top and stack_bottom.
    for (const fam of families.filter((f) => f.id.startsWith('tower.'))) {
      const sockets = readSockets(readFileSync(join(dir, fam.file)))
      expect(sockets.filter((socket) => socket.kind === 'stack_top').length, `${fam.id} has stack_top`).toBeGreaterThan(0)
      expect(sockets.filter((socket) => socket.kind === 'stack_bottom').length, `${fam.id} has stack_bottom`).toBeGreaterThan(0)
    }
    // The catalog carries the sockets of every building family.
    const buildings = families.filter((fam) => fam.id.startsWith('building.'))
    expect(buildings.length).toBeGreaterThan(0)
    for (const fam of buildings) {
      expect(fam.sockets.length, `${fam.id} catalog sockets`).toBeGreaterThan(0)
    }
    },
    1_800_000,
  )
})
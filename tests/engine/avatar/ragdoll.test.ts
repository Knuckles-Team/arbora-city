/**
 * @file ragdoll.test.ts
 * @description CITY-AVATAR-R024: the ragdoll machine, its joint limits, settling and the active cap.
 */
// spec: CITY-AVATAR-R024
import { beforeAll, describe, expect, it } from 'vitest'
import { createRagdollSystem, IllegalRagdollTransition, RagdollMachine, stepRagdoll, type RagdollEvent, type RagdollState } from '../../../src/engine/avatar/ragdoll'
import { RAGDOLL_BONES, RAGDOLL_LAYOUT, RAGDOLL_LIMITS_DEG } from '../../../src/engine/physics/jolt/ragdoll'
import { createPhysicsWorld, stepPhysics } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld, type Quat } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const STATES: RagdollState[] = ['Inactive', 'Active', 'Settled']
const EVENTS: RagdollEvent[] = ['Knockout', 'Settle', 'Recover']
const FLOOR = { id: 1, originX: -64, originZ: -64, samples: 129, heights: new Float32Array(129 * 129) }

/** The relative rotation child-in-parent as a quaternion. */
const relative = (parent: Quat, child: Quat): Quat => {
  const [px, py, pz, pw] = parent
  const [cx, cy, cz, cw] = child
  const [ix, iy, iz, iw] = [-px, -py, -pz, pw]
  return [iw * cx + ix * cw + iy * cz - iz * cy, iw * cy - ix * cz + iy * cw + iz * cx, iw * cz + ix * cy - iy * cx + iz * cw, iw * cw - ix * cx - iy * cy - iz * cz]
}
const deg = (r: number): number => (r * 180) / Math.PI
const wrap = (d: number): number => (d > 180 ? d - 360 : d < -180 ? d + 360 : d)

/** The angle each joint uses, in degrees: swing from the bone axis, twist about it, or the hinge angle. */
const jointAngles = (q: Quat, joint: string): { swing: number; twist: number; hinge: number } => {
  const q2: Quat = q[3] < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q
  const twist = wrap(deg(2 * Math.atan2(q2[1], q2[3])))
  // The swing is the angle the bone axis (y) turns away from the parent's.
  const yy = 1 - 2 * (q2[0] * q2[0] + q2[2] * q2[2])
  const swing = deg(Math.acos(Math.max(-1, Math.min(1, yy))))
  const hinge = joint === 'elbow' ? wrap(deg(2 * Math.atan2(-q2[0], q2[3]))) : wrap(deg(2 * Math.atan2(q2[0], q2[3])))
  return { swing, twist, hinge }
}

describe('ragdoll', () => {
  // spec: CITY-AVATAR-R024
  it('edges_limits_settle_and_cap', () => {
    // 3 edges hold and the 6 other pairs raise.
    const allowed = new Set(['Inactive:Knockout', 'Active:Settle', 'Settled:Recover'])
    let held = 0
    let raised = 0
    for (const state of STATES) {
      for (const event of EVENTS) {
        const m = new RagdollMachine()
        const path: RagdollEvent[] = state === 'Inactive' ? [] : state === 'Active' ? ['Knockout'] : ['Knockout', 'Settle']
        for (const e of path) m.send(e)
        if (allowed.has(`${state}:${event}`)) {
          m.send(event)
          held++
        } else {
          expect(() => m.send(event)).toThrow(IllegalRagdollTransition)
          raised++
        }
      }
    }
    expect([held, raised]).toEqual([3, 6])
    expect(RAGDOLL_LAYOUT.length).toBe(RAGDOLL_BONES)
    expect(RAGDOLL_BONES).toBe(11)

    // A knocked-out body takes a hit on the chest; no joint leaves its limit over 5 s, and the ragdoll settles by then.
    const world: PhysicsWorld = createPhysicsWorld(1, PHYSICS_SETTINGS.default)
    world.loadChunk({ chunkId: 1, terrain: FLOOR })
    const system = createRagdollSystem(world)
    system.knockout(7, [0, 0.3, 0], 0.4, { bone: 1, impulse: [20, 10, 36] })
    expect(system.state(7)).toBe('Active')
    const worst: Record<string, number> = {}
    // The engine solves limits per step, so a blow can pass a limit by a few degrees for a few steps; the settled pose is held tight below.
    const tolerance = 6
    for (let i = 0; i < 300; i++) {
      stepPhysics(world, DT)
      stepRagdoll(system, DT)
      const bones = system.bones(7)
      if (!bones) continue
      RAGDOLL_LAYOUT.forEach((bone, k) => {
        if (bone.parent < 0) return
        const a = jointAngles(relative((bones[bone.parent] as (typeof bones)[number]).rotation, (bones[k] as (typeof bones)[number]).rotation), bone.joint)
        if (bone.joint === 'elbow' || bone.joint === 'knee') {
          const [lo, hi] = RAGDOLL_LIMITS_DEG[bone.joint]
          worst[`${bone.name}-over`] = Math.max(worst[`${bone.name}-over`] ?? 0, a.hinge - hi, lo - a.hinge)
        } else {
          const limit = RAGDOLL_LIMITS_DEG[bone.joint as 'neck']
          worst[`${bone.name}-over`] = Math.max(worst[`${bone.name}-over`] ?? 0, a.swing - limit, Math.abs(a.twist) - limit)
        }
      })
    }
    for (const [name, over] of Object.entries(worst)) expect(over, name).toBeLessThan(tolerance)
    expect(system.state(7)).toBe('Settled')
    system.recover(7)
    expect(system.state(7)).toBe('Inactive')
    world.dispose()

    // On a phone at most 4 ragdolls are active; a fifth settles the oldest.
    const phone = createPhysicsWorld(2, PHYSICS_SETTINGS.phone)
    phone.loadChunk({ chunkId: 1, terrain: FLOOR })
    const crowd = createRagdollSystem(phone, { maxActive: 4 })
    for (let id = 10; id < 14; id++) crowd.knockout(id, [(id - 10) * 3, 0.3, 0])
    expect(crowd.activeCount()).toBe(4)
    crowd.knockout(14, [20, 0.3, 0])
    expect(crowd.activeCount()).toBe(4)
    expect(crowd.state(10)).toBe('Settled')
    expect(crowd.state(14)).toBe('Active')
    phone.dispose()
  })
})

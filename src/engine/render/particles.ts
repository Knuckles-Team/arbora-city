/**
 * @file particles.ts
 * @description CITY-RENDER-R009.3: the instanced draw of the particle system. Each type with live particles is
 * one instanced draw that reads positions, sizes and colours from one buffer, with additive or alpha blending
 * set per type, so a frame makes at most one particle draw per type. The simulation lives in
 * `src/game/rendering/particles/system.ts`, which holds no three.js; this file only uploads and draws.
 */
// spec: CITY-RENDER-R009.3
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, AdditiveBlending, NormalBlending, Group, Mesh, PlaneGeometry, type Camera } from 'three'
import { instancedBufferAttribute, smoothstep, uv, length, vec3 } from 'three/tsl'
import { SpriteNodeMaterial, type Node } from 'three/webgpu'
import type { ParticleSystem, TypeStore } from '../../game/rendering/particles/system.js'

interface Batch {
  mesh: Mesh
  geometry: InstancedBufferGeometry
  offset: InstancedBufferAttribute
  size: InstancedBufferAttribute
  color: InstancedBufferAttribute
}

export interface ParticleRenderer {
  /** Add this to the scene. */
  readonly group: Group
  /** Upload every type's live particles and show one instanced draw per type. Returns the draws made. */
  renderParticles(camera: Camera): { drawCalls: number; particles: number }
  dispose(): void
}

/** Create the renderer of one particle system. */
export function createParticleRenderer(system: ParticleSystem): ParticleRenderer {
  const group = new Group()
  const batches = new Map<string, Batch>()

  function batchFor(store: TypeStore): Batch {
    let batch = batches.get(store.def.id)
    if (batch) return batch
    const geometry = new InstancedBufferGeometry().copy(new PlaneGeometry(1, 1) as never)
    const make = (itemSize: number) => new InstancedBufferAttribute(new Float32Array(system.cap * itemSize), itemSize).setUsage(DynamicDrawUsage)
    const offset = make(3)
    const size = make(1)
    const color = make(4)
    const rgba = instancedBufferAttribute(color, 'vec4') as unknown as Node<'vec4'>
    const material = new SpriteNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: store.def.blending === 'additive' ? AdditiveBlending : NormalBlending,
    })
    material.positionNode = instancedBufferAttribute(offset)
    material.scaleNode = instancedBufferAttribute(size)
    material.colorNode = vec3(rgba.x, rgba.y, rgba.z)
    // a soft disc: opaque in the middle, clear at the rim, scaled by the particle's own alpha
    material.opacityNode = rgba.w.mul(smoothstep(0.5, 0.2, length(uv().sub(0.5))))
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.name = `particles:${store.def.id}`
    group.add(mesh)
    batch = { mesh, geometry, offset, size, color }
    batches.set(store.def.id, batch)
    return batch
  }

  return {
    group,
    renderParticles() {
      let drawCalls = 0
      let particles = 0
      for (const b of batches.values()) b.mesh.visible = false
      for (const store of system.stores()) {
        const b = batchFor(store)
        const n = store.count
        ;(b.offset.array as Float32Array).set(store.pos.subarray(0, n * 3))
        ;(b.size.array as Float32Array).set(store.size.subarray(0, n))
        ;(b.color.array as Float32Array).set(store.color.subarray(0, n * 4))
        b.offset.needsUpdate = b.size.needsUpdate = b.color.needsUpdate = true
        b.geometry.instanceCount = n
        b.mesh.visible = true
        drawCalls++
        particles += n
      }
      return { drawCalls, particles }
    },
    dispose() {
      for (const b of batches.values()) {
        b.geometry.dispose()
        ;(b.mesh.material as SpriteNodeMaterial).dispose()
      }
      batches.clear()
      group.clear()
    },
  }
}

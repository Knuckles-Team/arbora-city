/**
 * @file effectsPage.ts
 * @description The page side of the effects verifier (CITY-KIT-R025): each catalog effect is a particle preset of
 * CITY-RENDER-R009, played through the one particle system with a fixed seed and drawn by `renderParticles` on the
 * WebGL2 backend. It returns the peak live count, the particle draw calls and the PNG of chosen frames.
 */
// spec: CITY-KIT-R025
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { EFFECT_PRESETS, defineEffectPresets, emissionAt } from '../../src/game/rendering/particles/presets'
import { createParticleSystem } from '../../src/game/rendering/particles/system'
import { createParticleRenderer } from '../../src/engine/render/particles'

export interface EffectMeasure {
  id: string
  peakParticles: number
  drawCalls: number
  frames: Record<string, string>
}

export async function playPresets(sizePx: number, frames: number[]): Promise<EffectMeasure[]> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = sizePx
  document.body.append(canvas)
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: true })
  await renderer.init()
  renderer.setPixelRatio(1)
  renderer.setSize(sizePx, sizePx, false)
  renderer.setClearColor(0x30343c)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.set(0, 3, 9)
  camera.lookAt(0, 2, 0)
  camera.updateMatrixWorld()
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
  defineEffectPresets()
  const out: EffectMeasure[] = []
  for (const preset of EFFECT_PRESETS) {
    const system = createParticleSystem('mid', 7)
    const view = createParticleRenderer(system)
    const scene = new THREE.Scene()
    scene.add(view.group)
    const measure: EffectMeasure = { id: preset.id, peakParticles: 0, drawCalls: 0, frames: {} }
    for (let f = 1; f <= Math.max(...frames); f++) {
      const n = emissionAt(preset, f - 1)
      if (n > 0) system.spawnParticles(preset.id, { x: 0, y: 1, z: 0 }, n)
      system.updateParticles(1 / 60)
      const drawn = view.renderParticles(camera)
      measure.peakParticles = Math.max(measure.peakParticles, drawn.particles)
      measure.drawCalls = Math.max(measure.drawCalls, drawn.drawCalls)
      if (frames.includes(f)) {
        renderer.render(scene, camera)
        const copy = document.createElement('canvas')
        copy.width = copy.height = sizePx
        copy.getContext('2d')!.drawImage(canvas, 0, 0)
        measure.frames[String(f)] = copy.toDataURL('image/png').split(',')[1]
      }
    }
    view.dispose()
    out.push(measure)
  }
  return out
}

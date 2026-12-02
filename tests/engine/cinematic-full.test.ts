import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { CinematicController } from '../../src/engine/galaxy/cinematic.js'

describe('Cinematic Full Playback Simulation', () => {
  it('completes all 5 stages in sequence', () => {
    const ctrl = new CinematicController()
    const mockCamera = { position: new THREE.Vector3(0, 0, 0), lerpVectors: () => {} }
    const mockControls = { target: new THREE.Vector3(0, 0, 0), update: () => {} }

    // Simulate 60fps render loop for 20 seconds
    const dt = 1 / 60
    let completed = false
    let lastStageIdx = -1
    let stageTimestamps: number[] = []
    let totalElapsed = 0

    for (let i = 0; i < 2400; i++) { // 40 seconds at 60fps
      const state = ctrl.update(dt, mockCamera as any, mockControls)
      totalElapsed += dt
      if (state.complete) {
        completed = true
        // Should complete around 17s (4+3+4+3+3)
        expect(totalElapsed).toBeCloseTo(17, 0)
        expect(ctrl.currentStage).toBe(4)
        break
      }
      // Track stage transitions
      if (state.stageIndex !== lastStageIdx) {
        stageTimestamps.push(totalElapsed)
        lastStageIdx = state.stageIndex
      }
    }

    expect(completed).toBe(true)
    // Verify we went through all 5 stages (indices 0, 1, 2, 3, 4)
    expect(stageTimestamps.length).toBe(5)
    // Stage transitions should be ordered
    for (let i = 1; i < stageTimestamps.length; i++) {
      expect(stageTimestamps[i]).toBeGreaterThan(stageTimestamps[i - 1])
    }
  })
})

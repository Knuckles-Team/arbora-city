export const PROJECTS = ['farm', 'housing', 'workshop', 'hold'] as const
export type Project = typeof PROJECTS[number]
export type GovernorPolicy = 'neural' | 'rules'

export interface GovernorInputs {
  foodPressure: number
  housingPressure: number
  jobPressure: number
  reservePressure: number
  labourAvailable: number
  growth: number
}

// Version 1. Reproduce the calibration with scripts/train-settlement-governor.mjs.
const hiddenWeights = new Int8Array([
  -7, -21, -5, 39, 14, -6, -15, -9, -2, -10, 19, -7,
  24, 22, 4, -36, 11, 4, -7, -14, 49, -11, 7, 8,
  -1, 37, 15, 3, 7, 14, -34, 30, 10, 12, 0, 5,
  45, -2, -5, 8, -8, 5, 6, -3, -23, 0, -9, -22,
])
const hiddenBias = new Int16Array([5153, 5696, 5366, 3168, -1228, 5000, 1852, 1765])
const outputWeights = new Int8Array([
  -1, -7, 24, 3, 14, -34, 32, -13,
  -21, -2, 15, -19, 31, 26, -11, 13,
  1, 1, 2, 53, 21, -3, -10, 10,
  35, -5, -38, -9, 20, 9, 12, -11,
])
const outputBias = new Int16Array([2160, 1912, -1469, 3519])
const hidden = new Uint8Array(8)
const inputs = new Uint8Array(6)

function byte(value: number) {
  return Math.max(0, Math.min(255, Math.round(value * 255)))
}

/** Synchronous inference. Shared parameters and scratch storage, 80 integer MACs per call. */
export function scoreGovernor(state: GovernorInputs, out: Uint8Array, policy: GovernorPolicy) {
  if (policy === 'rules') {
    out[0] = byte(state.foodPressure)
    out[1] = byte(state.housingPressure)
    out[2] = byte(state.jobPressure)
    out[3] = byte(Math.max(.18, state.reservePressure))
    return
  }

  inputs[0] = byte(state.foodPressure)
  inputs[1] = byte(state.housingPressure)
  inputs[2] = byte(state.jobPressure)
  inputs[3] = byte(state.reservePressure)
  inputs[4] = byte(state.labourAvailable)
  inputs[5] = byte(state.growth)
  for (let h = 0; h < hidden.length; h++) {
    let activation = hiddenBias[h]
    for (let i = 0; i < inputs.length; i++) activation += inputs[i] * hiddenWeights[h * inputs.length + i]
    hidden[h] = Math.max(0, Math.min(255, activation >> 6))
  }
  for (let o = 0; o < PROJECTS.length; o++) {
    let score = outputBias[o]
    for (let h = 0; h < hidden.length; h++) score += hidden[h] * outputWeights[o * hidden.length + h]
    out[o] = Math.max(0, Math.min(255, score >> 6))
  }
}

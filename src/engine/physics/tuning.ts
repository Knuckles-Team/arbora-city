// spec: CITY-DRIVING-R009.7
/**
 * @file tuning.ts
 * @description Turns a driving profile into the plain `VehicleTuning` record the
 * engine's wheeled-vehicle controller is configured from (CITY-DRIVING-R009.7).
 * No tyre force or suspension force is computed here or anywhere beside the
 * controller; `src/engine/physics/jolt/wheeled.ts` is the only code that reads
 * a `VehicleTuning` into controller settings.
 */
import type { VehicleTuning } from './types'

/** A driving profile: the numbers a vehicle kind brings. */
export interface DrivingProfile {
  readonly massKg: number
  readonly wheels: number
  readonly maxTorqueNm: number
  readonly gearRatios: readonly number[]
  readonly reverseRatio: number
  readonly restLengthM: number
  readonly travelM: number
}

/** Refusal of `vehicleTuning`. */
export class TuningError extends Error {
  readonly code = 'BAD_ARGUMENT'
  constructor(message: string) {
    super(`BAD_ARGUMENT: ${message}`)
    this.name = 'TuningError'
  }
}

const MIN_RPM = 900
const MAX_RPM = 7000
const PEAK_RPM = MIN_RPM + 0.6 * (MAX_RPM - MIN_RPM)
const PEAK_SLIP = 0.08
const PEAK_ANGLE_DEG = 6
const FALL_TO = 0.8

const sorted = (curve: ReadonlyArray<readonly [number, number]>, name: string): void => {
  for (let i = 1; i < curve.length; i++) {
    if ((curve[i] as readonly [number, number])[0] <= (curve[i - 1] as readonly [number, number])[0]) throw new TuningError(`${name} is not sorted by its first value`)
  }
}

/** Torque as a fraction of the maximum: rises to the peak at 60% of the range, then falls to 80% at the red line. */
const torqueCurve = (): Array<[number, number]> => {
  const points: Array<[number, number]> = []
  const rise: Array<[number, number]> = [[MIN_RPM, 0.55], [2000, 0.75], [3200, 0.92], [PEAK_RPM, 1]]
  const fall: Array<[number, number]> = [[5500, 0.97], [6300, 0.9], [MAX_RPM, 0.8]]
  for (const p of [...rise, ...fall]) points.push(p)
  return points
}

// spec: CITY-DRIVING-R009.7
/** The tuning of one profile; the curves are checked for order. */
export const vehicleTuning = (profile: DrivingProfile): VehicleTuning => {
  const tuning: VehicleTuning = {
    massKg: profile.massKg,
    wheels: profile.wheels,
    torqueCurve: torqueCurve(),
    maxTorqueNm: profile.maxTorqueNm,
    minRpm: MIN_RPM,
    maxRpm: MAX_RPM,
    gearRatios: profile.gearRatios,
    reverseRatio: profile.reverseRatio,
    shiftUpRpm: 0.9 * MAX_RPM,
    shiftDownRpm: 0.35 * MAX_RPM,
    clutchS: 0.15,
    longitudinalFriction: [[0, 0], [PEAK_SLIP, 1], [0.5, FALL_TO], [1, FALL_TO]],
    lateralFriction: [[0, 0], [PEAK_ANGLE_DEG, 1], [30, FALL_TO], [90, FALL_TO]],
    suspension: { restLengthM: profile.restLengthM, travelM: profile.travelM },
  }
  checkTuning(tuning)
  return tuning
}

/** Refuse `BAD_ARGUMENT` for a curve that is not sorted by its first value. */
export const checkTuning = (tuning: VehicleTuning): void => {
  sorted(tuning.torqueCurve, 'torqueCurve')
  sorted(tuning.longitudinalFriction, 'longitudinalFriction')
  sorted(tuning.lateralFriction, 'lateralFriction')
}

/** Scale both friction curves by the surface and weather grip of the tick (CITY-DRIVING-R009.4). */
export const withGrip = (tuning: VehicleTuning, grip: number): VehicleTuning => ({
  ...tuning,
  longitudinalFriction: tuning.longitudinalFriction.map(([x, f]) => [x, f * grip] as const),
  lateralFriction: tuning.lateralFriction.map(([x, f]) => [x, f * grip] as const),
})

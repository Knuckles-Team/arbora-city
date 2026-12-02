/**
 * @file driving.ts
 * @description Vehicle physics and driving system for Arbora City.
 *
 * Implements:
 * - 4 vehicle types (sedan, sports car, truck, motorcycle)
 * - Acceleration, braking, steering, drift mechanics
 * - Vehicle damage (cosmetic and performance)
 * - Vehicle inventory (garage, purchase, sale)
 * - NPC traffic AI
 * - Racing mode with checkpoints and leaderboards
 *
 * Spec: CITY-DRIVING (vehicle physics and driving)
 */

import type { RoadNetwork } from '../core/roadNetwork'

// ─────────────────────────────────────────────
// Vehicle Types and Physics Profiles
// ─────────────────────────────────────────────

export type VehicleType = 'sedan' | 'sports_car' | 'truck' | 'motorcycle'

export interface VehiclePhysicsProfile {
  acceleration: number     // m/s²
  topSpeed: number         // km/h
  handling: number         // 0.0-1.0 (steering responsiveness)
  brakingForce: number     // brake deceleration m/s²
  weight: number           // kg
  driftThreshold: number   // speed at which drift begins (m/s)
  driftFactor: number      // how much the vehicle drifts (0-1)
  gearRatios: number[]     // transmission gear ratios
  finalDrive: number       // final drive ratio
  enginePower: number      // horsepower
  fuelCapacity: number     // liters
  fuelConsumption: number  // liters per 100km
  tireGrip: number         // 0.0-1.0 (higher = more grip)
}

export const VEHICLE_PROFILES: Record<VehicleType, VehiclePhysicsProfile> = {
  sedan: {
    acceleration: 5.0, topSpeed: 180, handling: 0.6, brakingForce: 8.0,
    weight: 1500, driftThreshold: 25, driftFactor: 0.3,
    gearRatios: [3.5, 2.5, 1.8, 1.3, 1.0, 0.8], finalDrive: 3.7,
    enginePower: 150, fuelCapacity: 50, fuelConsumption: 8.0, tireGrip: 0.85,
  },
  sports_car: {
    acceleration: 8.0, topSpeed: 280, handling: 0.9, brakingForce: 12.0,
    weight: 1200, driftThreshold: 35, driftFactor: 0.6,
    gearRatios: [3.8, 2.8, 2.0, 1.5, 1.1, 0.85], finalDrive: 4.1,
    enginePower: 350, fuelCapacity: 45, fuelConsumption: 10.0, tireGrip: 0.92,
  },
  truck: {
    acceleration: 2.5, topSpeed: 120, handling: 0.3, brakingForce: 6.0,
    weight: 3500, driftThreshold: 15, driftFactor: 0.1,
    gearRatios: [4.0, 3.2, 2.4, 1.8, 1.4, 1.1], finalDrive: 4.5,
    enginePower: 200, fuelCapacity: 80, fuelConsumption: 15.0, tireGrip: 0.75,
  },
  motorcycle: {
    acceleration: 7.0, topSpeed: 250, handling: 0.95, brakingForce: 10.0,
    weight: 200, driftThreshold: 30, driftFactor: 0.5,
    gearRatios: [3.2, 2.4, 1.9, 1.5, 1.2, 1.0], finalDrive: 3.0,
    enginePower: 120, fuelCapacity: 15, fuelConsumption: 4.0, tireGrip: 0.88,
  },
}

export interface Vehicle {
  id: string
  type: VehicleType
  physics: VehiclePhysicsProfile
  position: { x: number; z: number; heading: number }
  speed: number
  throttle: number
  brake: number
  steering: number
  gear: number
  fuelLevel: number
  damageLevel: number
  isEngineRunning: boolean
  isOnRoad: boolean
  isInoperable: boolean
  lastCollisionTime: number
  lastCollisionForce: number
  driftAmount: number
}

export function createVehicle(type: VehicleType, id?: string): Vehicle {
  const profile = VEHICLE_PROFILES[type]
  return {
    id: id ?? `vehicle_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    physics: profile,
    position: { x: 0, z: 0, heading: 0 },
    speed: 0,
    throttle: 0,
    brake: 0,
    steering: 0,
    gear: 0,
    fuelLevel: profile.fuelCapacity,
    damageLevel: 0,
    isEngineRunning: false,
    isOnRoad: false,
    isInoperable: false,
    lastCollisionTime: 0,
    lastCollisionForce: 0,
    driftAmount: 0,
  }
}

// ─────────────────────────────────────────────
// Vehicle Physics Simulation
// ─────────────────────────────────────────────

export interface VehiclePhysicsState {
  acceleration: number
  drag: number
  rollingResistance: number
  currentSpeed: number
  lateralSlip: number
  wheelRotation: number
  engineRPM: number
  suspensionCompression: number
}

export function updateVehiclePhysics(
  vehicle: Vehicle,
  dt: number,
): VehiclePhysicsState {
  const { physics, position: _position, throttle, brake, steering, gear } = vehicle

  // Engine torque curve (simplified)
  const maxTorque = physics.enginePower * 0.746 // HP to watts
  const gearRatio = gear > 0 ? physics.gearRatios[gear - 1] : 1
  const effectiveRatio = gearRatio * physics.finalDrive

  // RPM calculation
  const rpm = Math.max(800, Math.min(7000, (vehicle.speed * effectiveRatio * 60) / (2 * Math.PI * 0.3)))

  // Torque at wheels
  const torque = maxTorque * Math.sin((rpm / 7000) * Math.PI * 0.5) * (1 - Math.max(0, throttle - 0.1) * 2)
  const driveForce = torque * effectiveRatio / 0.3 // wheelRadius = 0.3m
  const finalForce = driveForce * (gear > 0 ? 1 : -1) * throttle * (1 - vehicle.damageLevel * 0.5)

  // Speed-dependent forces
  const speed = vehicle.speed
  const drag = 0.5 * 1.225 * 2.2 * 0.3 * speed * speed
  const rollingResistance = physics.weight * 9.81 * 0.015 * (1 - vehicle.damageLevel * 0.3)

  let acceleration = (finalForce - drag - rollingResistance) / physics.weight

  if (brake > 0) {
    const brakeForce = brake * physics.brakingForce * physics.weight
    acceleration -= brakeForce / physics.weight
    acceleration = Math.max(acceleration, -physics.brakingForce)
  }

  const maxSpeed = (gear > 0 ? physics.topSpeed / 3.6 : 0) * (1 - vehicle.damageLevel * 0.2)
  acceleration = Math.min(acceleration, maxSpeed > 0 ? (maxSpeed - speed) / dt * 2 : 0)
  acceleration = Math.max(acceleration, -15)

  vehicle.speed = Math.max(0, vehicle.speed + acceleration * dt)

  // Drift mechanics
  const driftSpeed = vehicle.speed / physics.driftThreshold
  const driftFactor = physics.driftFactor * Math.min(1, driftSpeed * 2)
  vehicle.driftAmount = driftFactor * Math.abs(steering) * throttle

  // Steering with speed-dependent turning radius
  const maxSteeringAngle = 0.6 * physics.handling
  const effectiveSteering = steering * maxSteeringAngle * (1 - Math.min(1, vehicle.speed / physics.topSpeed * 0.5))
  const wheelbase = 2.5
  const turnRadius = wheelbase / Math.max(0.01, Math.abs(effectiveSteering))

  if (vehicle.speed > 0.1) {
    const driftAngle = vehicle.driftAmount * Math.PI / 180 * effectiveSteering
    vehicle.position.heading += (effectiveSteering * vehicle.speed / turnRadius) * dt + driftAngle * dt * 0.5
    vehicle.position.x += Math.sin(vehicle.position.heading) * vehicle.speed * dt
    vehicle.position.z += Math.cos(vehicle.position.heading) * vehicle.speed * dt
  }

  vehicle.driftAmount *= 0.95
  const wheelRotation = vehicle.speed * dt / 0.3

  if (gear === 0 && throttle > 0.05) {
    vehicle.gear = 1
  }

  return {
    acceleration, drag, rollingResistance, currentSpeed: vehicle.speed,
    lateralSlip: vehicle.driftAmount, wheelRotation, engineRPM: rpm,
    suspensionCompression: Math.max(0, Math.min(1, (Math.abs(acceleration) * 0.1) + (vehicle.driftAmount * 0.05) * 2)),
  }
}

// ─────────────────────────────────────────────
// Vehicle Damage
// ─────────────────────────────────────────────

export interface DamageResult {
  cosmeticDelta: number
  structuralDelta: number
  engineDelta: number
  tireDelta: number
  speedPenalty: number
  handlingPenalty: number
  fuelLoss: number
}

export function applyCollisionDamage(vehicle: Vehicle, force: number, time: number): DamageResult {
  if (force < 2) return { cosmeticDelta: 0, structuralDelta: 0, engineDelta: 0, tireDelta: 0, speedPenalty: 0, handlingPenalty: 0, fuelLoss: 0 }

  const result: DamageResult = {
    cosmeticDelta: 0, structuralDelta: 0, engineDelta: 0, tireDelta: 0,
    speedPenalty: 0, handlingPenalty: 0, fuelLoss: 0,
  }

  const forceMps = force

  result.cosmeticDelta = Math.min(0.2, forceMps * 0.02)
  result.structuralDelta = Math.min(0.15, forceMps * 0.015)

  if (forceMps > 15) {
    result.engineDelta = Math.min(0.3, (forceMps - 15) * 0.03)
  }
  if (forceMps > 10) {
    result.tireDelta = Math.min(0.4, (forceMps - 10) * 0.05)
  }

  result.speedPenalty = Math.min(vehicle.speed, forceMps * 0.3)

  if (result.structuralDelta > 0.3) {
    result.fuelLoss = 0.02
  }

  vehicle.damageLevel = Math.min(1.0, vehicle.damageLevel + result.structuralDelta)
  vehicle.fuelLevel = Math.max(0, vehicle.fuelLevel - result.fuelLoss)
  vehicle.isInoperable = vehicle.damageLevel >= 0.8
  vehicle.lastCollisionTime = time
  vehicle.lastCollisionForce = force

  return result
}

// ─────────────────────────────────────────────
// Vehicle Inventory (Garage)
// ─────────────────────────────────────────────

export interface OwnedVehicle {
  id: string
  type: VehicleType
  condition: number
  purchaseTime: number
  purchasePrice: number
  mileage: number
}

export interface VehicleGarage {
  vehicles: OwnedVehicle[]
  maxSlots: number
  currentMoney: number
}

export function createGarage(initialMoney = 1000): VehicleGarage {
  return { vehicles: [], maxSlots: 10, currentMoney: initialMoney }
}

export const VEHICLE_PURCHASE_PRICES: Record<VehicleType, number> = {
  sedan: 15000, sports_car: 35000, truck: 25000, motorcycle: 8000,
}

export function purchaseVehicle(garage: VehicleGarage, type: VehicleType): { success: boolean; reason?: string } {
  if (garage.vehicles.length >= garage.maxSlots) return { success: false, reason: 'Garage full' }
  const price = VEHICLE_PURCHASE_PRICES[type]
  if (garage.currentMoney < price) return { success: false, reason: 'Not enough money' }

  garage.currentMoney -= price
  garage.vehicles.push({
    id: `owned_${Date.now()}`, type, condition: 1.0,
    purchaseTime: Date.now(), purchasePrice: price, mileage: 0,
  })
  return { success: true }
}

export function sellVehicle(garage: VehicleGarage, index: number): { success: boolean; amount?: number } {
  if (index < 0 || index >= garage.vehicles.length) return { success: false }
  const vehicle = garage.vehicles[index]
  const sellPrice = Math.round(vehicle.purchasePrice * vehicle.condition * 0.6)
  garage.currentMoney += sellPrice
  garage.vehicles.splice(index, 1)
  return { success: true, amount: sellPrice }
}

export function getVehicleByIndex(garage: VehicleGarage, index: number): OwnedVehicle | undefined {
  return garage.vehicles[index]
}

// ─────────────────────────────────────────────
// Traffic AI
// ─────────────────────────────────────────────

export interface TrafficVehicle {
  id: string
  type: VehicleType
  position: { x: number; z: number; heading: number }
  speed: number
  targetSpeed: number
  onRoad: boolean
  nearestRoadNode: { x: number; z: number } | null
  followingVehicle: TrafficVehicle | null
  braking: boolean
}

export interface TrafficAI {
  vehicles: TrafficVehicle[]
  roadNetwork: RoadNetwork | null
  density: number
}

export function createTrafficAI(roadNetwork: RoadNetwork | null, density = 0.3): TrafficAI {
  const count = Math.floor(density * 20)
  const vehicles: TrafficVehicle[] = []

  for (let i = 0; i < count; i++) {
    const types: VehicleType[] = ['sedan', 'sports_car', 'truck', 'motorcycle']
    const type = types[Math.floor(Math.random() * types.length)]
    vehicles.push({
      id: `traffic_${i}`, type,
      position: { x: (Math.random() - 0.5) * 1000, z: (Math.random() - 0.5) * 1000, heading: Math.random() * Math.PI * 2 },
      speed: Math.random() * 5,
      targetSpeed: (VEHICLE_PROFILES[type].topSpeed / 3.6) * (0.5 + Math.random() * 0.3),
      onRoad: false, nearestRoadNode: null, followingVehicle: null, braking: false,
    })
  }

  return { vehicles, roadNetwork, density }
}

export function updateTrafficAI(traffic: TrafficAI, playerPosition: { x: number; z: number }, dt: number): void {
  for (const vehicle of traffic.vehicles) {
    vehicle.position.x += Math.sin(vehicle.position.heading) * vehicle.speed * dt
    vehicle.position.z += Math.cos(vehicle.position.heading) * vehicle.speed * dt

    const distToPlayer = Math.sqrt(
      (vehicle.position.x - playerPosition.x) ** 2 + (vehicle.position.z - playerPosition.z) ** 2,
    )
    if (distToPlayer < 20) {
      vehicle.braking = true
      vehicle.speed = Math.max(0, vehicle.speed - 5 * dt)
    } else {
      vehicle.braking = false
      vehicle.speed += (vehicle.targetSpeed - vehicle.speed) * 0.1 * dt
    }

    if (Math.random() < 0.001 * dt * 60) {
      vehicle.position.heading += (Math.random() - 0.5) * 0.5
    }
  }
}

// ─────────────────────────────────────────────
// Racing Mode
// ─────────────────────────────────────────────

export interface Checkpoint {
  index: number
  position: { x: number; z: number }
  passed: boolean
}

export interface RaceState {
  active: boolean
  checkpoints: Checkpoint[]
  currentCheckpoint: number
  startTime: number
  lapTimes: number[]
  currentLapTime: number
  currentLapStart: number
  totalLaps: number
  completedLaps: number
  isFinished: boolean
  leaderBoard: { name: string; time: number; date: number }[]
}

export function createRaceState(totalLaps = 3, checkpointCount = 8): RaceState {
  const checkpoints: Checkpoint[] = []
  for (let i = 0; i < checkpointCount; i++) {
    checkpoints.push({
      index: i,
      position: { x: (Math.random() - 0.5) * 500, z: (Math.random() - 0.5) * 500 },
      passed: false,
    })
  }

  return {
    active: false, checkpoints, currentCheckpoint: 0, startTime: 0,
    lapTimes: [], currentLapTime: 0, currentLapStart: 0,
    totalLaps, completedLaps: 0, isFinished: false, leaderBoard: [],
  }
}

export function startRace(race: RaceState): void {
  race.active = true
  race.startTime = Date.now()
  race.currentLapStart = Date.now()
  race.currentCheckpoint = 0
  race.completedLaps = 0
  race.isFinished = false
  race.lapTimes = []
  for (const cp of race.checkpoints) {
    cp.passed = false
  }
}

export function updateRace(race: RaceState, playerPosition: { x: number; z: number }): {
  checkpoint?: number
  lapComplete?: boolean
  raceComplete?: boolean
} {
  if (!race.active || race.isFinished) return {}

  const cp = race.checkpoints[race.currentCheckpoint]
  if (!cp) return {}

  const distToCheckpoint = Math.sqrt(
    (playerPosition.x - cp.position.x) ** 2 + (playerPosition.z - cp.position.z) ** 2,
  )

  if (distToCheckpoint < 5) {
    cp.passed = true

    let allPassed = true
    for (let i = 0; i <= race.currentCheckpoint; i++) {
      if (!race.checkpoints[i].passed) { allPassed = false; break }
    }

    if (allPassed) {
      const lapTime = (Date.now() - race.currentLapStart) / 1000
      race.lapTimes.push(lapTime)
      race.completedLaps++
      race.currentLapStart = Date.now()

      if (race.completedLaps >= race.totalLaps) {
        race.isFinished = true
        race.active = false
        race.leaderBoard.push({ name: 'Player', time: race.lapTimes.reduce((a, b) => a + b, 0), date: Date.now() })
        race.leaderBoard.sort((a, b) => a.time - b.time)
        return { raceComplete: true }
      }

      for (const c of race.checkpoints) c.passed = false
      return { lapComplete: true }
    }

    race.currentCheckpoint = (race.currentCheckpoint + 1) % race.checkpoints.length
    return { checkpoint: race.currentCheckpoint }
  }

  return {}
}

export function getLapTime(race: RaceState): number {
  if (race.lapTimes.length === 0) return 0
  return race.lapTimes[race.lapTimes.length - 1]
}

export function getBestLapTime(race: RaceState): number {
  if (race.lapTimes.length === 0) return Infinity
  return Math.min(...race.lapTimes)
}

/**
 * @file shipBuilding.ts
 * @description Modular spaceship assembly and customization system.
 *
 * Implements:
 * - Component catalog (9 types)
 * - Modular assembly with connection points
 * - Ship scale progression (scout → mothership)
 * - Exterior customization (paint, markings)
 * - Ship physics (thrust, fuel, shields, cargo)
 * - Build save/load/browse
 * - Interior generation
 *
 * Spec: CITY-SHIPBUILD (modular spaceship assembly)
 */

// ─────────────────────────────────────────────
// Component Catalog
// ─────────────────────────────────────────────

export type ComponentType =
  | 'engine' | 'hull' | 'cockpit' | 'weapon_pod'
  | 'cargo_bay' | 'life_support' | 'shield_generator'
  | 'solar_panel' | 'sensor_array'

export interface ComponentSpec {
  id: string
  type: ComponentType
  name: string
  description: string
  mass: number           // kg
  thrust: number         // N (for engines only)
  fuelCapacity: number   // liters (for fuel systems)
  shieldCapacity: number // units (for shields only)
  cargoCapacity: number  // cubic meters (for cargo only)
  sensorRange: number    // km (for sensors only)
  weaponDamage: number   // damage per shot (for weapons only)
  connectionPoints: number
  cost: number           // credits
  dimensions: { length: number; width: number; height: number } // meters
}

const COMPONENT_CATALOG: Record<ComponentType, ComponentSpec[]> = {
  engine: [
    { id: 'eng_basic', type: 'engine', name: 'Basic Thruster', description: 'Standard thruster for small ships', mass: 50, thrust: 5000, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 5000, dimensions: { length: 1.0, width: 0.5, height: 0.5 } },
    { id: 'eng_medium', type: 'engine', name: 'Medium Thruster', description: 'Balanced engine for medium ships', mass: 200, thrust: 20000, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 2, cost: 15000, dimensions: { length: 2.0, width: 1.0, height: 0.8 } },
    { id: 'eng_heavy', type: 'engine', name: 'Heavy Thruster', description: 'Powerful engine for large ships', mass: 800, thrust: 80000, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 3, cost: 50000, dimensions: { length: 4.0, width: 2.0, height: 1.5 } },
    { id: 'eng_warp', type: 'engine', name: 'Warp Drive', description: 'Enables warp travel between star systems', mass: 2000, thrust: 200000, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 4, cost: 200000, dimensions: { length: 6.0, width: 3.0, height: 2.0 } },
  ],
  hull: [
    { id: 'hull_scout', type: 'hull', name: 'Scout Hull', description: 'Small hull for scout-class ships', mass: 500, thrust: 0, fuelCapacity: 100, shieldCapacity: 50, cargoCapacity: 10, sensorRange: 0, weaponDamage: 0, connectionPoints: 6, cost: 20000, dimensions: { length: 10, width: 4, height: 3 } },
    { id: 'hull_corvette', type: 'hull', name: 'Corvette Hull', description: 'Medium hull for corvette-class ships', mass: 2000, thrust: 0, fuelCapacity: 500, shieldCapacity: 200, cargoCapacity: 50, sensorRange: 0, weaponDamage: 0, connectionPoints: 10, cost: 80000, dimensions: { length: 50, width: 20, height: 10 } },
    { id: 'hull_frigate', type: 'hull', name: 'Frigate Hull', description: 'Large hull for frigate-class ships', mass: 8000, thrust: 0, fuelCapacity: 2000, shieldCapacity: 500, cargoCapacity: 200, sensorRange: 0, weaponDamage: 0, connectionPoints: 16, cost: 300000, dimensions: { length: 200, width: 80, height: 40 } },
    { id: 'hull_mothership', type: 'hull', name: 'Mothership Hull', description: 'Massive hull for mothership-class', mass: 50000, thrust: 0, fuelCapacity: 10000, shieldCapacity: 2000, cargoCapacity: 1000, sensorRange: 0, weaponDamage: 0, connectionPoints: 24, cost: 1000000, dimensions: { length: 1000, width: 500, height: 200 } },
  ],
  cockpit: [
    { id: 'cockpit_single', type: 'cockpit', name: 'Single Pilot Cockpit', description: 'For one pilot', mass: 100, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 10000, dimensions: { length: 3, width: 2, height: 2 } },
    { id: 'cockpit_dual', type: 'cockpit', name: 'Dual Pilot Cockpit', description: 'For two pilots', mass: 200, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 5, weaponDamage: 0, connectionPoints: 2, cost: 20000, dimensions: { length: 5, width: 3, height: 2.5 } },
  ],
  weapon_pod: [
    { id: 'wp_basic', type: 'weapon_pod', name: 'Basic Cannon', description: 'Standard defensive weapon', mass: 100, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 10, connectionPoints: 1, cost: 8000, dimensions: { length: 2, width: 1, height: 1 } },
    { id: 'wp_heavy', type: 'weapon_pod', name: 'Heavy Cannon', description: 'Powerful offensive weapon', mass: 300, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 50, connectionPoints: 1, cost: 25000, dimensions: { length: 4, width: 2, height: 1.5 } },
  ],
  cargo_bay: [
    { id: 'cargo_small', type: 'cargo_bay', name: 'Small Cargo Bay', description: 'Basic cargo storage', mass: 200, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 20, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 15000, dimensions: { length: 4, width: 3, height: 2 } },
    { id: 'cargo_large', type: 'cargo_bay', name: 'Large Cargo Bay', description: 'High-capacity cargo storage', mass: 500, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 100, sensorRange: 0, weaponDamage: 0, connectionPoints: 2, cost: 40000, dimensions: { length: 8, width: 6, height: 4 } },
  ],
  life_support: [
    { id: 'ls_basic', type: 'life_support', name: 'Basic Life Support', description: 'Basic atmospheric control', mass: 300, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 30000, dimensions: { length: 3, width: 2, height: 2 } },
    { id: 'ls_advanced', type: 'life_support', name: 'Advanced Life Support', description: 'Enhanced atmospheric and climate control', mass: 600, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 2, cost: 60000, dimensions: { length: 5, width: 3, height: 2.5 } },
  ],
  shield_generator: [
    { id: 'sg_small', type: 'shield_generator', name: 'Small Shield Gen', description: 'Compact shield generator', mass: 400, thrust: 0, fuelCapacity: 0, shieldCapacity: 100, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 40000, dimensions: { length: 2, width: 2, height: 2 } },
    { id: 'sg_large', type: 'shield_generator', name: 'Large Shield Gen', description: 'High-capacity shield generator', mass: 1000, thrust: 0, fuelCapacity: 0, shieldCapacity: 500, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 2, cost: 100000, dimensions: { length: 4, width: 3, height: 3 } },
  ],
  solar_panel: [
    { id: 'solar_basic', type: 'solar_panel', name: 'Basic Solar Panel', description: 'Standard solar energy collection', mass: 50, thrust: 0, fuelCapacity: 50, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 0, weaponDamage: 0, connectionPoints: 1, cost: 5000, dimensions: { length: 5, width: 2, height: 0.1 } },
  ],
  sensor_array: [
    { id: 'sens_short', type: 'sensor_array', name: 'Short Range Sensor', description: 'Basic navigation sensors', mass: 100, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 10, weaponDamage: 0, connectionPoints: 1, cost: 20000, dimensions: { length: 2, width: 2, height: 2 } },
    { id: 'sens_long', type: 'sensor_array', name: 'Long Range Sensor', description: 'Advanced deep-space sensors', mass: 300, thrust: 0, fuelCapacity: 0, shieldCapacity: 0, cargoCapacity: 0, sensorRange: 100, weaponDamage: 0, connectionPoints: 2, cost: 80000, dimensions: { length: 4, width: 3, height: 3 } },
  ],
}

// ─────────────────────────────────────────────
// Ship Assembly
// ─────────────────────────────────────────────

export interface ComponentInstance {
  spec: ComponentSpec
  connectionPoint: number  // which connection point on the hull
  installed: boolean
  health: number           // 0.0-1.0 (structural integrity)
}

export interface Ship {
  id: string
  name: string
  hullSpec: ComponentSpec | null
  components: ComponentInstance[]
  paintColor: number           // Hue 0-360
  markings: string[]
  totalMass: number
  totalThrust: number
  totalFuelCapacity: number
  totalShieldCapacity: number
  totalCargoCapacity: number
  totalSensorRange: number
  totalWeaponDamage: number
  shieldCurrent: number
  fuelCurrent: number
  engineHealth: number
  hasWarpDrive: boolean
  interiorRooms: RoomInstance[]
}

export interface RoomInstance {
  id: string
  name: string
  type: 'cockpit' | 'engine_room' | 'cargo_bay' | 'living_quarter' | 'medical_bay' | 'command_center'
  size: number    // cubic meters
  connectedTo: string[] // IDs of connected rooms
}

export function createShip(name: string, hullSpec: ComponentSpec): Ship {
  return {
    id: `ship_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    hullSpec,
    components: [],
    paintColor: 200,
    markings: [],
    totalMass: hullSpec ? hullSpec.mass : 0,
    totalThrust: 0,
    totalFuelCapacity: hullSpec ? hullSpec.fuelCapacity : 0,
    totalShieldCapacity: hullSpec ? hullSpec.shieldCapacity : 0,
    totalCargoCapacity: hullSpec ? hullSpec.cargoCapacity : 0,
    totalSensorRange: 0,
    totalWeaponDamage: 0,
    shieldCurrent: 0,
    fuelCurrent: 0,
    engineHealth: 1.0,
    hasWarpDrive: false,
    interiorRooms: [],
  }
}

export function addComponent(ship: Ship, componentSpec: ComponentSpec, connectionPoint: number): { success: boolean; reason?: string } {
  if (ship.components.length >= 20) {
    return { success: false, reason: 'Too many components' }
  }

  // Check for incompatible components
  if (componentSpec.type === 'engine' && ship.totalMass > ship.totalThrust * 2) {
    return { success: false, reason: 'Insufficient thrust for mass' }
  }

  ship.components.push({
    spec: componentSpec,
    connectionPoint,
    installed: true,
    health: 1.0,
  })

  // Update totals
  ship.totalMass += componentSpec.mass
  ship.totalThrust += componentSpec.thrust
  ship.totalFuelCapacity += componentSpec.fuelCapacity
  ship.totalShieldCapacity += componentSpec.shieldCapacity
  ship.totalCargoCapacity += componentSpec.cargoCapacity
  ship.totalSensorRange += componentSpec.sensorRange
  ship.totalWeaponDamage += componentSpec.weaponDamage

  if (componentSpec.type === 'engine' && componentSpec.id === 'eng_warp') {
    ship.hasWarpDrive = true
  }

  // Generate interior rooms if hull just added
  if (ship.hullSpec && ship.interiorRooms.length === 0) {
    generateInterior(ship)
  }

  return { success: true }
}

export function removeComponent(ship: Ship, index: number): void {
  if (index < 0 || index >= ship.components.length) return
  const comp = ship.components[index]
  ship.totalMass -= comp.spec.mass
  ship.totalThrust -= comp.spec.thrust
  ship.totalFuelCapacity -= comp.spec.fuelCapacity
  ship.totalShieldCapacity -= comp.spec.shieldCapacity
  ship.totalCargoCapacity -= comp.spec.cargoCapacity
  ship.totalSensorRange -= comp.spec.sensorRange
  ship.totalWeaponDamage -= comp.spec.weaponDamage

  if (comp.spec.id === 'eng_warp') {
    ship.hasWarpDrive = false
  }

  ship.components.splice(index, 1)
}

// ─────────────────────────────────────────────
// Interior Generation
// ─────────────────────────────────────────────

function generateInterior(ship: Ship): void {
  if (!ship.hullSpec) return

  // Rooms based on hull size
  const rooms: RoomInstance[] = []
  const hullLength = ship.hullSpec?.dimensions.length || 1

  // Cockpit (always)
  rooms.push({ id: 'room_cockpit', name: 'Cockpit', type: 'cockpit', size: 20, connectedTo: [] })

  // Engine room (if has engines)
  if (ship.totalThrust > 0) {
    rooms.push({ id: 'room_engine', name: 'Engine Room', type: 'engine_room', size: hullLength * 2, connectedTo: ['room_cockpit'] })
  }

  // Cargo bay (if has cargo)
  if (ship.totalCargoCapacity > 0) {
    rooms.push({ id: 'room_cargo', name: 'Cargo Bay', type: 'cargo_bay', size: ship.totalCargoCapacity * 2, connectedTo: ['room_cockpit'] })
  }

  // Living quarters (for medium+ ships)
  if (hullLength >= 50) {
    rooms.push({ id: 'room_living', name: 'Living Quarters', type: 'living_quarter', size: 100, connectedTo: ['room_cockpit'] })
  }

  // Medical bay (for large+ ships)
  if (hullLength >= 200) {
    rooms.push({ id: 'room_medical', name: 'Medical Bay', type: 'medical_bay', size: 80, connectedTo: ['room_living'] })
  }

  // Command center (for motherships)
  if (hullLength >= 1000) {
    rooms.push({ id: 'room_command', name: 'Command Center', type: 'command_center', size: 200, connectedTo: ['room_cockpit', 'room_living'] })
  }

  ship.interiorRooms = rooms
}

// ─────────────────────────────────────────────
// Ship Physics
// ─────────────────────────────────────────────

export function getShipPhysics(ship: Ship): {
  acceleration: number
  maxSpeed: number
  fuelUsage: number
  shieldRegen: number
  maneuverability: number
} {
  const accel = ship.totalThrust > 0 ? ship.totalThrust / Math.max(1, ship.totalMass) : 0
  const maxSpeed = Math.sqrt(2 * ship.totalThrust / (0.5 * 1.225 * 10)) // Simplified drag equation
  const fuelUsage = ship.totalMass * 0.001 // kg per km traveled
  const shieldRegen = ship.totalShieldCapacity * 0.01 // shields per second
  const maneuverability = ship.totalThrust / Math.max(1, (ship.totalMass * (ship.hullSpec?.dimensions.length || 1)))

  return { acceleration: accel, maxSpeed, fuelUsage, shieldRegen, maneuverability }
}

// ─────────────────────────────────────────────
// Ship Save/Load/Browse
// ─────────────────────────────────────────────

export interface ShipSave {
  id: string
  name: string
  hullSpecId: string | null
  componentIds: string[]
  paintColor: number
  markings: string[]
  shieldCurrent: number
  fuelCurrent: number
  createdAt: number
}

export interface ShipCatalog {
  saves: ShipSave[]
  shipInstances: Map<string, Ship>
}

export function createShipCatalog(): ShipCatalog {
  return { saves: [], shipInstances: new Map() }
}

export function saveShip(catalog: ShipCatalog, ship: Ship): ShipSave {
  const save: ShipSave = {
    id: ship.id,
    name: ship.name,
    hullSpecId: ship.hullSpec?.id ?? null,
    componentIds: ship.components.map(c => c.spec.id),
    paintColor: ship.paintColor,
    markings: ship.markings,
    shieldCurrent: ship.shieldCurrent,
    fuelCurrent: ship.fuelCurrent,
    createdAt: Date.now(),
  }

  catalog.saves.push(save)
  catalog.shipInstances.set(save.id, ship)
  return save
}

export function loadShip(catalog: ShipCatalog, id: string): Ship | undefined {
  return catalog.shipInstances.get(id)
}

export function getCatalogSaves(catalog: ShipCatalog): ShipSave[] {
  return catalog.saves
}

// ─────────────────────────────────────────────
// Ship Scale Classification
// ─────────────────────────────────────────────

export type ShipClass = 'scout' | 'corvette' | 'frigate' | 'destroyer' | 'mothership'

export function getShipClass(ship: Ship): ShipClass {
  if (!ship.hullSpec) return 'scout'
  const length = ship.hullSpec?.dimensions.length || 1
  if (length <= 15) return 'scout'
  if (length <= 100) return 'corvette'
  if (length <= 500) return 'frigate'
  if (length <= 1000) return 'destroyer'
  return 'mothership'
}

// ─────────────────────────────────────────────
// Component Search and Filter
// ─────────────────────────────────────────────

export function searchComponents(query: string, type?: ComponentType): ComponentSpec[] {
  let results: ComponentSpec[] = []

  for (const types of Object.values(COMPONENT_CATALOG)) {
    for (const comp of types) {
      if (type && comp.type !== type) continue
      if (query && !comp.name.toLowerCase().includes(query.toLowerCase()) &&
          !comp.description.toLowerCase().includes(query.toLowerCase())) continue
      results.push(comp)
    }
  }

  return results
}

export function getComponentsByType(type: ComponentType): ComponentSpec[] {
  return COMPONENT_CATALOG[type] ?? []
}

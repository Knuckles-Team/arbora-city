// <SPEC-ID>R001
// Shared vehicle type definitions across all vehicle specs.

/** Directional input for vehicle controls. */
export interface VehicleInput {
  /** Forward/backward throttle [-1, 1]. */
  throttle: number;
  /** Steering [-1, 1] where -1 is left, 1 is right. */
  steer: number;
  /** Brake input [0, 1]. */
  brake: number;
  /** Special actions: 0=none, 1=horn, 2=lean/wheelie, etc. */
  action: number;
}

/** 3D position vector. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** 3D rotation (radians). */
export interface Rotation {
  /** Pitch in radians. */
  pitch: number;
  /** Yaw (heading) in radians. */
  yaw: number;
  /** Roll in radians. */
  roll: number;
}

/** Vehicle state snapshot. */
export interface VehicleState {
  /** Unique vehicle ID. */
  id: string;
  /** Position in 3D space. */
  position: Vec3;
  /** Rotation/heading. */
  rotation: Rotation;
  /** Speed in units/s. */
  speed: number;
  /** Current throttle input [-1, 1]. */
  throttleInput: number;
  /** Current steer input [-1, 1]. */
  steerInput: number;
  /** Current brake input [0, 1]. */
  brakeInput: number;
  /** Vehicle health [0, 100]. */
  health: number;
  /** Whether the vehicle is on water. */
  onWater: boolean;
  /** Whether the vehicle is on land. */
  onLand: boolean;
  /** Whether the vehicle is airborne. */
  airborne: boolean;
  /** Whether the vehicle is flipped. */
  flipped: boolean;
}

/** A physics body representing a vehicle. */
export interface VehiclePhysics {
  /** Mass in kg. */
  mass: number;
  /** Max speed in units/s. */
  maxSpeed: number;
  /** Acceleration rate. */
  acceleration: number;
  /** Deceleration rate (engine off). */
  deceleration: number;
  /** Brake deceleration rate. */
  brakeDeceleration: number;
  /** Turn radius base. */
  turnRadius: number;
  /** Current velocity vector. */
  velocity: Vec3;
  /** Angular velocity (yaw rate). */
  angularVelocity: number;
}

/** A vehicle type definition. */
export interface VehicleType {
  /** Display name. */
  name: string;
  /** Vehicle category. */
  category: 'car' | 'boat' | 'helicopter' | 'motorcycle' | 'emergency';
  /** Physics parameters. */
  physics: VehiclePhysics;
  /** Capacity (number of passengers). */
  capacity: number;
  /** Fuel capacity in litres. */
  fuelCapacity: number;
  /** Engine health (100 = perfect). */
  engineHealth: number;
  /** Total damage level [0, 100]. */
  damage: number;
  /** Customizations applied. */
  customizations: VehicleCustomization;
}

/** Vehicle customization data. */
export interface VehicleCustomization {
  /** Paint color in hex string. */
  paintColor: string;
  /** Applied decals. */
  decals: string[];
  /** Added accessories. */
  accessories: string[];
}

/** Vehicle door state. */
export interface DoorState {
  /** Door position index (0=front-left, 1=front-right, etc.). */
  index: number;
  /** Whether the door is currently open. */
  isOpen: boolean;
  /** Whether the door is locked. */
  isLocked: boolean;
  /** Opening progress [0, 1]. */
  openProgress: number;
  /** Collision active on this door. */
  collisionActive: boolean;
}

/** Vehicle trunk state. */
export interface TrunkState {
  /** Whether the trunk is open. */
  isOpen: boolean;
  /** Items stored in the trunk. */
  items: TrunkItem[];
  /** Maximum items the trunk can hold. */
  capacity: number;
}

/** An item stored in the trunk. */
export interface TrunkItem {
  /** Unique item ID. */
  id: string;
  /** Item display name. */
  name: string;
  /** Item stack size. */
  quantity: number;
}

/** Vehicle interior data. */
export interface InteriorData {
  /** Whether the interior should be rendered. */
  visible: boolean;
  /** Interior camera position. */
  cameraPosition: Vec3;
  /** Interior camera target. */
  cameraTarget: Vec3;
  /** Interior lights enabled. */
  lightsEnabled: boolean;
  /** Interior control elements visible. */
  controlsVisible: boolean;
}

/** Vehicle light configuration. */
export interface VehicleLights {
  /** Headlights on/off. */
  headlights: boolean;
  /** Taillights on/off. */
  taillights: boolean;
  /** Brake lights on/off. */
  brakeLights: boolean;
  /** Indicator left on/off. */
  indicatorLeft: boolean;
  /** Indicator right on/off. */
  indicatorRight: boolean;
  /** Blink state for indicators. */
  indicatorBlinkPhase: number;
}

/** Vehicle radio state. */
export interface VehicleRadio {
  /** Current radio channel index. */
  channel: number;
  /** Total number of available channels. */
  channelCount: number;
  /** Whether a channel is currently playing. */
  playing: boolean;
  /** Static noise level [0, 1]. */
  staticLevel: number;
  /** Volume level [0, 1]. */
  volume: number;
}

/** Vehicle fuel state. */
export interface VehicleFuel {
  /** Current fuel amount in litres. */
  current: number;
  /** Maximum fuel capacity. */
  capacity: number;
  /** Fuel consumption rate per distance unit. */
  consumptionRate: number;
  /** Whether the engine can start. */
  canStart: boolean;
  /** Whether fuel is empty (0). */
  empty: boolean;
}

/** Vehicle damage state. */
export interface VehicleDamage {
  /** Total damage [0, 100]. */
  totalDamage: number;
  /** Damage per body panel. */
  panels: DamagePanel[];
  /** Whether smoke is emitted. */
  emitsSmoke: boolean;
  /** Smoke particle count. */
  smokeParticles: number;
  /** Whether the vehicle is destroyed. */
  destroyed: boolean;
}

/** Damage on a specific body panel. */
export interface DamagePanel {
  /** Panel name (hood, door, etc.). */
  name: string;
  /** Damage level [0, 100]. */
  damage: number;
  /** Whether this panel is dented/missing. */
  visualChange: boolean;
}

/** Vehicle engine health state. */
export interface VehicleEngine {
  /** Health [0, 100]. */
  health: number;
  /** Whether the engine is running. */
  running: boolean;
  /** Power output multiplier [0, 1]. */
  powerMultiplier: number;
  /** Whether the engine has failed. */
  failed: boolean;
}

/** Vehicle hotwire state. */
export interface HotwireState {
  /** Whether hotwire is in progress. */
  inProgress: boolean;
  /** Progress [0, 1]. */
  progress: number;
  /** Whether it succeeded. */
  succeeded: boolean;
  /** Whether it failed. */
  failed: boolean;
  /** Hotwire tool bonus. */
  toolBonus: number;
  /** Base success chance [0, 1]. */
  baseChance: number;
}

/** Vehicle theft state. */
export interface VehicleTheftState {
  /** Whether the vehicle is locked. */
  locked: boolean;
  /** Attempted theft status. */
  theftAttempted: boolean;
  /** Whether theft was successful. */
  theftSucceeded: boolean;
  /** Wanted level raised. */
  wantedLevelRaised: number;
  /** Detection radius for NPCs. */
  detectionRadius: number;
}

/** Vehicle repair state. */
export interface VehicleRepair {
  /** Repair cost based on damage. */
  cost: number;
  /** Whether repair has been applied. */
  repaired: boolean;
  /** Garage tile coordinates. */
  garagePosition: Vec3;
  /** Garage range radius. */
  garageRadius: number;
}

/** Vehicle crash event data. */
export interface CrashEvent {
  /** Crash impact speed. */
  impactSpeed: number;
  /** Crash angle in radians. */
  impactAngle: number;
  /** Crash location. */
  position: Vec3;
  /** Calculated damage. */
  damage: number;
  /** Whether a crash sound should play. */
  soundRequired: boolean;
}

/** Vehicle flip state. */
export interface FlipState {
  /** Whether the vehicle is currently flipped. */
  isFlipped: boolean;
  /** Time spent flipped [seconds]. */
  flipDuration: number;
  /** Flip damage applied. */
  flipDamage: number;
  /** Recovery progress [0, 1]. */
  recoveryProgress: number;
  /** Whether recovery is active. */
  recovering: boolean;
}

/** Boat-specific physics state. */
export interface BoatState extends VehicleState {
  /** Water resistance factor. */
  waterResistance: number;
  /** Boat steering angle. */
  steeringAngle: number;
  /** Boat throttle level. */
  throttleLevel: number;
  /** Passenger count in boat. */
  passengerCount: number;
  /** Collision handler for boats. */
  collisionHandler: boolean;
}

/** Motorcycle-specific state. */
export interface MotorcycleState extends VehicleState {
  /** Lean angle in radians. */
  leanAngle: number;
  /** Whether wheelie is active. */
  wheelieActive: boolean;
  /** Wheelie progress [0, 1]. */
  wheelieProgress: number;
  /** Wheelie stability [0, 1] where 1 = stable. */
  wheelieStability: number;
}

/** Helicopter-specific state. */
export interface HelicopterState extends VehicleState {
  /** Current altitude. */
  altitude: number;
  /** Max altitude for this heli. */
  maxAltitude: number;
  /** Whether taking off. */
  takingOff: boolean;
  /** Whether landed. */
  landed: boolean;
  /** Rotation rate. */
  rotationRate: number;
  /** Weapon fire state. */
  firingWeapons: boolean;
  /** Weapon type currently fired. */
  activeWeapon: string;
}

/** Emergency vehicle state. */
export interface EmergencyVehicleState extends VehicleState {
  /** Whether siren is active. */
  sirenActive: boolean;
  /** Siren pattern (1=wail, 2=yelp, 3=phaser). */
  sirenPattern: number;
  /** Whether deployed by emergency response. */
  deployed: boolean;
  /** Pursuit target ID. */
  pursuitTargetId: string | null;
  /** Pursuit active. */
  pursuing: boolean;
  /** Whether blocking a road. */
  blockingRoad: boolean;
}

/** Passenger data for any vehicle. */
export interface VehiclePassenger {
  /** Passenger unique ID. */
  id: string;
  /** Seat position index. */
  seatIndex: number;
  /** Whether the passenger is an NPC. */
  isNpc: boolean;
  /** Whether the passenger is the player. */
  isPlayer: boolean;
}

/** Vehicle interaction result. */
export interface InteractionResult {
  /** Whether the interaction succeeded. */
  success: boolean;
  /** Result message. */
  message: string;
  /** Side effect data. */
  effect?: Record<string, unknown>;
}

/** Stub for vehicle interior state */
export interface VehicleInterior {}

/** Stub for vehicle trunk state */
export interface VehicleTrunk {}

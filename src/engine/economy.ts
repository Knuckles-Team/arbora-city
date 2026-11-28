// Economic simulation engine — RCI demand, treasury, zoning, building health.
//
// The economy layer modulates the city's visual and simulation state based on
// economic indicators: RCI demand ratios, land values, building health, tax
// policy, and the treasury.  Ghost-building demand markers appear on empty lots.
// Window emissive and building tint reflect occupancy and economic health.
// Street density and character walk speed respond to the overall economic mood.

import {
  X_ROADS, Z_ROADS, ROAD_W, WATER_Z,
  PLOTS, PLOT_W, HOUSES, PARKS,
  zoneFor, ZoneType, economicTierFor, economicTierFor as tier,
  isDryFootprint, terrainHeight,
} from './layout.js';
import { world, NIGHT_START, NIGHT_END, isNight } from './sim.js';
import { bus, makeEvent } from './events.js';
import type { Building, Plot, Character, Task } from './types.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type EconomicTier = 'high' | 'medium' | 'low';

/**
 * Economic state snapshot.  Read by the renderer to adjust visual appearance
 * and by the UI to display charts.
 */
export interface EconomicState {
  /** Treasury balance in simulated currency. */
  treasury: number;
  /** Treasury projection for next N periods (10 values). */
  treasuryProjection: number[];
  /** RCI demand ratio: { residential: 0.3, commercial: 0.5, industrial: 0.2 } */
  rciDemand: { residential: number; commercial: number; industrial: number };
  /** Average land value across the island (currency per unit area). */
  landValue: number;
  /** Overall economic mood: 0 = depressed, 1 = thriving. */
  mood: number;
  /** Current tax policy multiplier (0.5 = cut, 1.0 = normal, 1.5 = high). */
  taxPolicy: number;
  /** Services coverage ratio: services available / services needed. */
  servicesCoverage: number;
  /** Per-zone economic health (0..1). */
  zoneHealth: { [zone: string]: number };
  /** Production chain index (goods produced per period). */
  productionIndex: number;
  /** Log of treasury snapshots for the projection chart. */
  treasuryHistory: TreasurySnapshot[];
}

/** A single treasury snapshot for charting. */
export interface TreasurySnapshot {
  /** In-game day. */
  day: number;
  /** In-game clock (seconds since midnight). */
  clock: number;
  /** Treasury balance. */
  balance: number;
  /** Tax revenue this period. */
  revenue: number;
  /** Expenditure this period. */
  expenditure: number;
}

/** A demand marker (ghost building outline) on an empty plot. */
export interface DemandMarker {
  plot: { x: number; z: number };
  zoneType: ZoneType;
  demandIntensity: number; // 0..1
  color: number;           // hex colour of the ghost outline
  label: string;           // e.g. "R", "C", "I"
}

/**
 * Economic mood determines character walk speed multiplier.
 *   mood = 0.3  → 0.7× walk speed (depressed city)
 *   mood = 1.0  → 1.0× walk speed (normal)
 *   mood = 1.4  → 1.2× walk speed (thriving city)
 */
const MOOD_SPEED_MIN = 0.7;
const MOOD_SPEED_MAX = 1.2;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Base treasury. */
const INITIAL_TREASURY = 10000;
/** Tax collected per building per tick. */
const TAX_PER_BUILDING = 2;
/** Construction cost per connector. */
const CONSTRUCTION_COST = 200;
/** Services maintenance cost per tick. */
const SERVICES_MAINTENANCE = 50;
/** Land value base per zone. */
const LAND_VALUE_BASE: Record<ZoneType, number> = {
  core: 100,
  commercial: 70,
  residential: 50,
  industrial: 30,
  park: 20,
  water: 0,
};

/** Number of treasury history points to keep. */
const HISTORY_CAPACITY = 50;

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let treasury = INITIAL_TREASURY;
let taxPolicy = 1.0;         // 0.5 (cut) → 1.0 (normal) → 1.5 (high)
let mood = 0.5;              // 0..1
let treasuryHistory: TreasurySnapshot[] = [];
let dayAccumulator = 0;       // Accumulate real time for daily snapshots

// ---------------------------------------------------------------------------
// RCI Demand — Residential, Commercial, Industrial
// ---------------------------------------------------------------------------

/**
 * Compute the current RCI demand ratios based on:
 *   - Number of buildings per zone type
 *   - Construction pipeline (pending plots)
 *   - Character population pressure
 */
function computeRCIDemand(): { residential: number; commercial: number; industrial: number } {
  // Count buildings by zone
  let residential = 0, commercial = 0, industrial = 0;
  let occupiedPlots = 0, totalPlots = PLOTS.length;

  for (const b of Object.values(world.buildings)) {
    const z = zoneFor(b.x, b.z);
    if (z === 'residential') residential++;
    else if (z === 'commercial') commercial++;
    else if (z === 'industrial') industrial++;
  }
  for (const p of world.plots) {
    if (p.buildingId || p.construction) occupiedPlots++;
  }

  // Base demand inversely proportional to supply
  const maxSupply = 10; // cap normalization
  const rDemand = Math.max(0, 1 - residential / maxSupply);
  const cDemand = Math.max(0, 1 - commercial / maxSupply);
  const iDemand = Math.max(0, 1 - industrial / maxSupply);

  // Normalize to sum to 1
  const total = rDemand + cDemand + iDemand || 1;
  return {
    residential: rDemand / total,
    commercial: cDemand / total,
    industrial: iDemand / total,
  };
}

/**
 * Get demand markers for empty plots — ghost building outlines.
 */
export function getDemandMarkers(): DemandMarker[] {
  const rci = computeRCIDemand();
  const markers: DemandMarker[] = [];

  for (const plot of world.plots) {
    if (plot.buildingId || plot.construction) continue;

    const z = zoneFor(plot.x, plot.z);
    let demand: number;
    let label: string;
    let color: number;

    switch (z) {
      case 'residential':
        demand = rci.residential;
        label = 'R';
        color = 0x4a90d9;
        break;
      case 'commercial':
        demand = rci.commercial;
        label = 'C';
        color = 0xf5a623;
        break;
      case 'industrial':
        demand = rci.industrial;
        label = 'I';
        color = 0x9b59b6;
        break;
      default:
        demand = 0.3;
        label = '?';
        color = 0x888888;
    }

    // Intensity fades with distance from nearest road
    const nearestRoad = Math.min(
      ...X_ROADS.map(r => Math.abs(plot.x - r)),
      ...Z_ROADS.map(r => Math.abs(plot.z - r)),
    );
    const roadProximity = Math.max(0, 1 - nearestRoad / 15);
    demand *= (0.5 + 0.5 * roadProximity);

    markers.push({
      plot: { x: plot.x, z: plot.z },
      zoneType: z,
      demandIntensity: Math.min(1, demand),
      color,
      label,
    });
  }

  return markers;
}

// ---------------------------------------------------------------------------
// Building Economic Health
// ---------------------------------------------------------------------------

/**
 * Compute economic health for each building based on:
 *   - Freshness (recently completed → healthy)
 *   - Task activity (active tasks → productive)
 *   - Visit count (visitors → popular)
 *   - Economic tier of its zone
 *
 * Health affects visual appearance:
 *   - Color tint: healthier = brighter, sadder = darker
 *   - Roughness: older buildings look more worn
 *   - Window emissive: occupancy-driven (more occupied = more lights)
 */
interface BuildingHealth {
  health: number;     // 0..1
  occupancy: number;  // 0..1 (for window emissive)
  roughness: number;  // 0..1 (1 = worn)
}

function computeBuildingHealth(b: Building): BuildingHealth {
  // Base health from zone economic tier
  const zone = zoneFor(b.x, b.z);
  const tierScore = economicTierFor(zone) === 'high' ? 1.0
    : economicTierFor(zone) === 'medium' ? 0.7
    : 0.4;

  // Freshness bonus (decays over time)
  const freshnessScore = Math.min(1, b.fresh / 900);

  // Task activity bonus
  const activeTasks = world.tasks.filter(
    t => t.buildingId === b.id && (t.state === 'active' || t.state === 'pending_approval'),
  ).length;
  const activityScore = Math.min(1, activeTasks * 0.3);

  // Visit popularity
  const visitScore = Math.min(1, b.visits / 20);

  // Combined health
  const health = (tierScore * 0.35 + freshnessScore * 0.25 + activityScore * 0.25 + visitScore * 0.15);

  // Occupancy: correlated with active tasks and visits
  const occupancy = Math.min(1, (activityScore * 0.7 + visitScore * 0.3));

  // Roughness: increases as freshness decays
  const roughness = 1 - freshnessScore;

  return { health, occupancy, roughness };
}

/**
 * Get health map for all buildings.  Used by renderer for visual updates.
 */
export function getBuildingHealthMap(): { [buildingId: string]: BuildingHealth } {
  const map: { [buildingId: string]: BuildingHealth } = {};
  for (const b of Object.values(world.buildings)) {
    map[b.id] = computeBuildingHealth(b);
  }
  return map;
}

/**
 * Window emissive intensity based on building occupancy and time of day.
 * Returns 0 (off) for day, 0..1 for night.
 */
export function getWindowEmissive(buildingId: string): number {
  const b = world.buildings[buildingId];
  if (!b) return 0;

  const health = computeBuildingHealth(b);
  if (isNight(world.clock)) {
    // Night: windows lit based on occupancy
    // Some randomness for individual window flicker
    const base = health.occupancy * 0.8;
    return Math.min(1, base + (Math.random() * 0.2 - 0.1));
  }
  return 0; // No emissive during day
}

// ---------------------------------------------------------------------------
// Land Value
// ---------------------------------------------------------------------------

/**
 * Compute average land value across the city.
 * Higher near core, higher with economic mood, lower in water zones.
 */
function computeLandValue(): number {
  let total = 0;
  let count = 0;

  for (const plot of PLOTS) {
    const z = zoneFor(plot.x, plot.z);
    if (z === 'water') continue;
    const base = LAND_VALUE_BASE[z] || 20;
    const moodMultiplier = 0.5 + mood * 1.0; // 0.5x to 1.5x
    const proximityBonus = Math.max(0, 1 - Math.hypot(plot.x, plot.z) / 50) * 30;
    total += (base + proximityBonus) * moodMultiplier;
    count++;
  }

  // Also include house and park values
  for (const h of HOUSES) {
    total += LAND_VALUE_BASE.residential * moodMultiplier;
    count++;
  }

  return count > 0 ? total / count : 20;
}

// ---------------------------------------------------------------------------
// Treasury Management
// ---------------------------------------------------------------------------

/**
 * Collect taxes and record expenditure for the current tick.
 */
function collectTaxes(dtReal: number): void {
  const activeBuildings = Object.values(world.buildings).filter(b => b.online).length;
  const taxRevenue = activeBuildings * TAX_PER_BUILDING * taxPolicy * dtReal;
  treasury += taxRevenue;

  // Expenditure: services maintenance, construction costs
  let expenditure = SERVICES_MAINTENANCE * dtReal;
  for (const plot of world.plots) {
    if (plot.construction) {
      expenditure += CONSTRUCTION_COST / 12 * dtReal; // spread over construction time
    }
  }
  treasury -= expenditure;

  // Record snapshot if enough time passed
  dayAccumulator += dtReal;
  if (dayAccumulator >= 10) { // Every 10 real seconds = daily snapshot
    dayAccumulator = 0;
    treasuryHistory.push({
      day: world.day,
      clock: world.clock,
      balance: Math.round(treasury * 100) / 100,
      revenue: Math.round(taxRevenue * 100) / 100,
      expenditure: Math.round(expenditure * 100) / 100,
    });
    if (treasuryHistory.length > HISTORY_CAPACITY) {
      treasuryHistory.shift();
    }
  }
}

/**
 * Project treasury for the next N periods based on current trends.
 * Uses linear regression on the last 10 snapshots.
 */
function projectTreasury(n: number = 10): number[] {
  if (treasuryHistory.length < 2) {
    // Fallback: simple linear projection from current rate
    const recent = treasuryHistory[treasuryHistory.length - 1];
    if (recent) {
      const rate = (recent.balance - treasuryHistory[Math.max(0, treasuryHistory.length - 2)].balance);
      return Array.from({ length: n }, (_, i) => recent.balance + rate * (i + 1));
    }
    return Array.from({ length: n }, (_, i) => treasury + (taxPolicy - 1) * 10 * (i + 1));
  }

  // Linear regression on last min(10, history) points
  const window = treasuryHistory.slice(-10);
  const N = window.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < N; i++) {
    const x = i;
    const y = window[i].balance;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }
  const slope = (N * sumXY - sumX * sumY) / (N * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / N;

  // Project from the last point
  const lastX = N - 1;
  const result: number[] = [];
  for (let i = 1; i <= n; i++) {
    result.push(Math.round((intercept + slope * (lastX + i)) * 100) / 100);
  }
  return result;
}

/**
 * Get the full treasury projection for the UI chart.
 */
export function getTreasuryProjection(): number[] {
  return projectTreasury(10);
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

/**
 * Compute services coverage ratio.
 * Core buildings provide services; residential/commercial need them.
 */
function computeServicesCoverage(): number {
  const coreBuildings = Object.values(world.buildings).filter(b => b.category === 'core');
  const serviceCapacity = coreBuildings.length * 5; // 5 services per core building
  const totalDemand = Object.values(world.buildings).length;

  return Math.min(1, serviceCapacity / Math.max(1, totalDemand));
}

// ---------------------------------------------------------------------------
// Production Chains
// ---------------------------------------------------------------------------

/**
 * Compute a production index based on the active economic state.
 * Industrial buildings produce raw goods, commercial buildings process them,
 * core buildings finalize and distribute.
 */
function computeProductionIndex(): number {
  const industrial = Object.values(world.buildings).filter(b => zoneFor(b.x, b.z) === 'industrial' && b.online).length;
  const commercial = Object.values(world.buildings).filter(b => zoneFor(b.x, b.z) === 'commercial' && b.online).length;
  const core = Object.values(world.buildings).filter(b => b.category === 'core' && b.online).length;

  // Production chain: industrial → commercial → core
  const rawProduction = industrial * 2;
  const processed = Math.min(rawProduction, commercial * 3);
  const finalized = Math.min(processed, core * 4);

  return Math.max(0, finalized);
}

// ---------------------------------------------------------------------------
// Inter-district Migration
// ---------------------------------------------------------------------------

/**
 * Compute population pressure for inter-district migration.
 * High economic mood → attraction; low mood → repulsion.
 */
function computeMigrationPressure(): { toCore: number; fromCore: number } {
  const coreHealth = computeZoneHealth('core');
  const resHealth = computeZoneHealth('residential');

  // Characters migrate toward healthier zones
  const toCore = coreHealth > resHealth ? (coreHealth - resHealth) * 0.5 : 0;
  const fromCore = resHealth > coreHealth ? (resHealth - coreHealth) * 0.3 : 0;

  return { toCore: Math.min(1, toCore), fromCore: Math.min(1, fromCore) };
}

/**
 * Compute health for a specific zone type.
 */
function computeZoneHealth(zoneType: string): number {
  const zoneBuildings = Object.values(world.buildings).filter(b => zoneFor(b.x, b.z) === zoneType);
  if (!zoneBuildings.length) return 0;

  let totalHealth = 0;
  for (const b of zoneBuildings) {
    totalHealth += computeBuildingHealth(b).health;
  }
  return totalHealth / zoneBuildings.length;
}

// ---------------------------------------------------------------------------
// Character Population Scaling
// ---------------------------------------------------------------------------

/**
 * Determine the optimal character count based on economic state.
 * More buildings + higher mood → more characters.
 */
function computeOptimalPopulation(): number {
  const buildingCount = Object.values(world.buildings).length;
  const populatedBuildings = Object.values(world.buildings).filter(b => b.online).length;
  const basePopulation = 10; // minimum
  const buildingBonus = populatedBuildings * 2;
  const moodBonus = mood * 15;
  return Math.min(100, basePopulation + buildingBonus + moodBonus);
}

/**
 * Spawn or retire characters to match the optimal population.
 */
function adjustPopulation(dtReal: number): void {
  if (Math.random() > 0.01 * dtReal) return; // Throttle to ~every second

  const optimal = computeOptimalPopulation();
  const current = world.characters.filter(c => c.kind === 'ai').length;

  if (current < optimal && world.plots.filter(p => !p.buildingId && !p.construction).length > 0) {
    // Spawn a new character near a core building
    const core = Object.values(world.buildings).filter(b => b.category === 'core');
    if (core.length) {
      const c = core[0];
      bus.emit(makeEvent('character.population', { delta: 1 }, `Population increased to ${current + 1}`));
      // Character creation delegated to sim.ts
    }
  }
}

// ---------------------------------------------------------------------------
// Street Density from Character Clustering
// ---------------------------------------------------------------------------

/**
 * Compute street density: number of characters per road unit.
 * Higher density → more pedestrian activity, slower vehicles.
 */
function computeStreetDensity(): number {
  const roadLength = X_ROADS.length * 140 + Z_ROADS.length * 70; // approximate total road metres
  const walkingCharacters = world.characters.filter(c => c.moving() || c.state === 'idle').length;
  return walkingCharacters / (roadLength / 100); // per 100m
}

/**
 * Compute the economic mood from treasury, production, and satisfaction.
 * Mood influences character walk speed.
 */
function computeMood(): number {
  const treasuryHealth = Math.min(1, treasury / 20000);
  const productionHealth = computeProductionIndex() / 10;
  const servicesHealth = computeServicesCoverage();
  const populationHealth = 1 - Math.abs(computeOptimalPopulation() - world.characters.length) / 50;

  return (
    treasuryHealth * 0.35 +
    Math.min(1, productionHealth) * 0.30 +
    servicesHealth * 0.20 +
    Math.max(0, populationHealth) * 0.15
  );
}

/**
 * Get the walk speed multiplier from economic mood.
 * 0.7× at minimum mood, 1.2× at maximum mood.
 */
export function getWalkSpeedMultiplier(): number {
  return MOOD_SPEED_MIN + (MOOD_SPEED_MAX - MOOD_SPEED_MIN) * mood;
}

// ---------------------------------------------------------------------------
// Zoning Paint Tool — ghost previews
// ---------------------------------------------------------------------------

/**
 * Set zoning for an area.  Called by the zoning paint tool.
 *
 * @param x      Center X of the zone circle
 * @param z      Center Z of the zone circle
 * @param radius Radius in metres
 * @param type   Zone type to apply
 */
export function setZoningArea(x: number, z: number, radius: number, type: string): void {
  if (!['core', 'commercial', 'residential', 'industrial', 'park', 'water'].includes(type)) {
    bus.emit(makeEvent('zoning.error', {}, `Invalid zone type: ${type}`));
    return;
  }

  // Validate: check if area is over dry land
  const corners = [
    { x: x - radius, z: z - radius },
    { x: x + radius, z: z - radius },
    { x: x - radius, z: z + radius },
    { x: x + radius, z: z + radius },
  ];
  const dry = corners.every(c => {
    // Check if corner is in water
    return c.z < WATER_Z - 2 || corners.some(cc => cc.z < WATER_Z - 2);
  });

  bus.emit(makeEvent('zoning.applied', {
    x, z, radius, type, dry,
  }, `Zoning set to ${type} in radius ${radius}m at (${x}, ${z})`));
}

/**
 * Get ghost preview for zoning paint tool.
 * Returns the area that would be affected by the current paint operation.
 */
export function getZoningPreview(x: number, z: number, radius: number): {
  center: { x: number; z: number };
  radius: number;
  currentZones: { x: number; z: number; zoneType: ZoneType }[];
  affectedPlots: { x: number; z: number }[];
} {
  const currentZones: { x: number; z: number; zoneType: ZoneType }[] = [];
  const affectedPlots: { x: number; z: number }[] = [];

  // Sample the zone function across the area
  for (let dx = -radius; dx <= radius; dx += 2) {
    for (let dz = -radius; dz <= radius; dz += 2) {
      const px = x + dx;
      const pz = z + dz;
      if (Math.hypot(dx, dz) <= radius) {
        currentZones.push({ x: px, z: pz, zoneType: zoneFor(px, pz) });
      }
    }
  }

  // Find plots within the zone area
  for (const plot of PLOTS) {
    if (Math.hypot(plot.x - x, plot.z - z) <= radius) {
      affectedPlots.push({ x: plot.x, z: plot.z });
    }
  }

  return { center: { x, z }, radius, currentZones, affectedPlots };
}

// ---------------------------------------------------------------------------
// Main Tick — called from sim.ts each frame
// ---------------------------------------------------------------------------

/**
 * Economic simulation tick.  Called once per frame from the main loop.
 *
 * @param dtGame  In-game time delta (seconds).
 * @param dtReal  Real time delta (seconds).
 */
export function tick(dtGame: number, dtReal: number): void {
  // Update mood
  mood = computeMood();

  // Collect taxes
  collectTaxes(dtReal);

  // Adjust character population
  adjustPopulation(dtReal);

  // Check for economic events (treasury crises, booms)
  if (treasury < 500 && Math.random() < 0.001 * dtReal) {
    bus.emit(makeEvent('economy.warning', {}, 'Treasury critically low — consider raising taxes'));
  }
  if (treasury > 20000 && Math.random() < 0.001 * dtReal) {
    bus.emit(makeEvent('economy.boom', {}, 'Treasury surplus — city thriving'));
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Get the full economic state.
 */
export function getEconomicState(): EconomicState {
  return {
    treasury,
    treasuryProjection: getTreasuryProjection(),
    rciDemand: computeRCIDemand(),
    landValue: computeLandValue(),
    mood,
    taxPolicy,
    servicesCoverage: computeServicesCoverage(),
    zoneHealth: {
      core: computeZoneHealth('core'),
      commercial: computeZoneHealth('commercial'),
      residential: computeZoneHealth('residential'),
      industrial: computeZoneHealth('industrial'),
    },
    productionIndex: computeProductionIndex(),
    treasuryHistory: [...treasuryHistory],
  };
}

/**
 * Set the tax policy.  0.5 = tax cut, 1.0 = normal, 1.5 = high.
 * Visible on the timeline UI.
 */
export function setTaxPolicy(policy: number): void {
  taxPolicy = Math.max(0.1, Math.min(2.0, policy));
  bus.emit(makeEvent('economy.tax', { policy: taxPolicy }, `Tax policy set to ${taxPolicy.toFixed(1)}x`));
}

/**
 * Set the zoning for an area.
 */
export { setZoningArea };

/**
 * Reset economic state to initial values.
 */
export function resetEconomy(): void {
  treasury = INITIAL_TREASURY;
  taxPolicy = 1.0;
  mood = 0.5;
  treasuryHistory = [];
  dayAccumulator = 0;
}

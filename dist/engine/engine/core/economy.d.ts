/**
 * @file economy.ts
 * @description The city's economic engine (CITY-WORLD-R069–R100).
 *
 * R069 — economic loop: per-district income/expense, city-wide budget &
 *   treasury, tax rates, deterministic under the seed.
 * R070 — demand & zoning: RCI demand curves, demand-gated zone spawn.
 * R071 — population: growth, happiness, unemployment, education per district.
 * R072 — land value & RCI meter: adjacency-driven lot value, RCI overlay.
 * R073 — service coverage: service radius, decay without coverage, costs.
 * R074 — production & goods: industrial output, logistics, consumption.
 * R075 — congestion feedback: traffic congestion degrades income & services.
 * R076 — costs: intake/construction, maintenance, under-funding decay.
 * R079 — closed-loop economy: demand gates growth, construction debits treasury.
 * R080 — labour and jobs market: jobs per building, commuting, migration, wages.
 * R081 — service networks with capacity: radii, capacity, consumption, failure modes.
 * R082 — goods prices and shortages: supply/demand pricing, shortage events.
 * R083 — player-facing economic controls: tax rates, budget, RCI trends.
 * R084 — land value from real adjacency: per-lot proximity bonuses/penalties.
 * R085 — real traffic feedback: per-edge congestion from traffic sim.
 * R086 — construction/maintenance costs: debit, accrual, decay chain.
 * R087 — procedural zoning: arterial=commercial, street=residential, mixed-use.
 * R088 — co-simulation loop: 11 sub-steps in correct order, replayable.
 * R089 — typed jobs: per-job-type production, wage dynamics, shortage detection.
 * R090 — production chains: goods types, supply/demand matching, satisfaction index.
 * R091 — inter-district migration: employment-driven migration pressure, net migration.
 * R095 — transit system: bus/train routes, ridership, fare revenue, congestion relief.
 * R099 — weather system: weather types, intensity, economic effects per weather.
 * R100 — extended co-simulation loop: 20 sub-steps in correct order, replayable.
 *
 * All randomness is the seeded PRNG; the module never calls Math.random.
 * The simulation tick (R009) invokes `tickEconomy()` each sub-step, which
 * applies per-district income, expense, population, demand, land value,
 * service coverage, production, congestion, cost state to the world.
 */
import { type Prng } from './prng';
/** Demand markers for empty lots (R101). */
export interface DemandMarker {
    plotIndex: number;
    zoneType: 'residential' | 'commercial' | 'industrial';
    demand: number;
}
/** Demand markers active this tick (R101). */
export declare const demandMarkers: DemandMarker[];
/** Economic tick every 300 in-game seconds (5 game minutes). */
export declare const ECONOMY_TICK_GAME_S = 300;
/** Tax rate applied to gross income: 20 %. */
export declare const TAX_RATE = 0.2;
/** Service types and their radii (R081). */
export declare const SERVICE_RADII: Record<string, number>;
/** Service types and their capacity limits (max lots served) (R081). */
export declare const SERVICE_CAPACITY: Record<string, number>;
/** Zone types that RCI demand tracks per district. */
export type ZoneType = 'residential' | 'commercial' | 'industrial';
/** One RCI demand value. */
export interface DemandValues {
    residential: number;
    commercial: number;
    industrial: number;
}
/** Economic ledger entries emitted each tick. */
export interface EconomicEvent {
    type: 'income' | 'expense' | 'budget' | 'construction';
    detail: string;
    /** Positive for income, negative for expense. */
    delta: number;
    /** The district this event belongs to; null = city-wide. */
    district?: string;
}
/** Per-plot zoning policy (R087). */
export interface PlotZonePolicy {
    /** Plot index. */
    plotIndex: number;
    /** Zoning type. */
    zone: ZoneType;
    /** Whether the lot is mixed-use (R087). */
    mixedUse: boolean;
    /** The zoning source: 'procedural' or 'user'. */
    source: 'procedural' | 'user';
}
/** Per-service network state (R081). */
export interface ServiceNetwork {
    /** Service type. */
    type: string;
    /** Radius in world units (R081). */
    radius: number;
    /** Buildings providing this service. */
    buildings: string[];
    /** Capacity (max lots served). */
    capacity: number;
    /** Current covered lot count. */
    coveredLots: number;
    /** Service producing (true) or not (under-funded). */
    active: boolean;
    /** Per-lot coverage fraction. */
    lotCoverages: Map<number, number>;
    /** Budget multiplier (R113) — used by the 2D renderer for circle radius. */
    budget: number;
}
/** Goods price state (R082). */
export interface GoodsPriceState {
    /** Per-zone price multiplier. */
    residential: number;
    commercial: number;
    industrial: number;
    /** City-wide total inventory. */
    totalInventory: number;
    /** City-wide total consumption. */
    totalConsumption: number;
    /** Shortage event pending (R082). */
    shortage: boolean;
}
/** Labour state (R080). */
export interface LabourState {
    /** Jobs created by commercial/industrial buildings. */
    jobs: number;
    /** Employed residential population. */
    employed: number;
    /** Unemployed residential population. */
    unemployed: number;
    /** Commuters (per-district). */
    commuters: number;
    /** Wages (multiplier based on employment rate). */
    wages: number;
    goodsSatisfactionIndex?: number;
    fireRiskModifier?: number;
    agricultureBonus?: number;
}
/** Job types available in the city. */
export type JobType = 'retail' | 'office' | 'industrial' | 'service';
/** Per-job-type wage multipliers (R089). */
export interface JobTypeWage {
    retail: number;
    office: number;
    industrial: number;
    service: number;
}
/** Per-job-type job shortage tracking (R089). */
export interface JobShortageTicks {
    retail: number;
    office: number;
    industrial: number;
    service: number;
}
/** Goods types produced and consumed by buildings (R090). */
export type GoodsType = 'raw_materials' | 'food' | 'equipment' | 'technology';
/** A goods profile: what a building produces or consumes (R090). */
export interface GoodsProfile {
    type: GoodsType;
    rate: number;
}
/** Building-level goods profile: what it produces and consumes (R090). */
export interface BuildingGoodsProfile {
    produces: GoodsProfile[];
    consumes: GoodsProfile[];
}
/** A transit route connecting districts (R095). */
export interface TransitRoute {
    id: string;
    type: 'bus' | 'train';
    /** Connected district ids. */
    districts: string[];
    /** Capacity (commuters per tick). */
    capacity: number;
    /** Current riders. */
    riders: number;
    /** Fare revenue per tick. */
    fareRevenue: number;
}
/** Current weather conditions (R099). */
export interface WeatherState {
    type: 'clear' | 'rain' | 'wind' | 'fog';
    intensity: number;
    /** Days since weather changed. */
    age: number;
}
/** Adjacency factor for a lot (R084). */
export interface AdjacencyFactors {
    roadProximity: number;
    parkAdjacency: number;
    waterfrontAccess: number;
    industryPollution: number;
    commercialAmenity: number;
    serviceProximity: number;
    total: number;
}
/** Construction state (R086). */
export interface ConstructionState {
    /** Building id. */
    buildingId: string;
    /** Construction cost. */
    cost: number;
    /** Maintenance cost per tick. */
    maintenancePerTick: number;
    /** Decayed state: 'none' | 'run-down' | 'abandoned' | 'demolished'. */
    decayState: 'none' | 'run-down' | 'abandoned' | 'demolished';
    /** Building is still standing. */
    standing(): boolean;
    /** The selected city archetype (R079.2). */
    archetype?: string;
    /** Construction progress 0→100 (R079.2). */
    progress?: number;
}
/** Tax configuration (R083). */
export interface TaxConfig {
    residential: number;
    commercial: number;
    industrial: number;
}
/** Budget configuration (R083). */
export interface BudgetConfig {
    power: number;
    sewage: number;
    water: number;
    garbage: number;
    fire: number;
    police: number;
    health: number;
    education: number;
}
/** Per-district economic state. */
export interface DistrictEconomy {
    /** District id (the zone name). */
    id: string;
    /** Zone type that governs this district. */
    zone: ZoneType;
    /** Current treasury balance (positive = surplus). */
    balance: number;
    /** Monthly tax revenue (after tax rate). */
    taxRevenue: number;
    /** Gross income from commercial/industrial activity. */
    grossIncome: number;
    /** Expenses: maintenance, services, goods flow. */
    expenses: number;
    /** Population count in this district. */
    population: number;
    /** Happiness [0, 1]. */
    happiness: number;
    /** Unemployment rate [0, 1]. */
    unemployment: number;
    /** Education level [0, 5]. */
    education: number;
    /** Land value (0–100 scale). */
    landValue: number;
    /** Service coverage fraction [0, 1]. */
    serviceCoverage: number;
    /** Production output per tick (industrial zones). */
    production: number;
    /** Goods consumption per tick (commercial/residential). */
    consumption: number;
    /** Goods inventory. */
    inventory: number;
    /** Congestion factor [0, 1]: 1 = no congestion. */
    congestion: number;
    /** Demand values (RCI). */
    demand: DemandValues;
    /** Whether the district is decaying due to under-funding. */
    decaying: boolean;
    demandResident: number;
    labour: LabourState;
    constructions: ConstructionState[];
    taxConfig: TaxConfig;
    budgetConfig: BudgetConfig;
    goodsPrice: number;
    jobProduction: Record<string, number>;
    jobShortageTicks: JobShortageTicks;
    wages: JobTypeWage;
    goodsSatisfaction: number;
    migrationNet: number;
}
/** Construction states (R086). */
export declare let constructionStates: ConstructionState[];
/** Policy changes recorded for consequence timeline (R111). */
export interface PolicyChange {
    tick: number;
    type: 'tax' | 'budget';
    zone?: string;
    oldValue: number;
    newValue: number;
    effectSummary?: string;
}
export declare const policyTimeline: PolicyChange[];
/** Projected treasury over next 50 ticks (R114). */
export declare let projectedTreasury: number[];
/** External congestion data from traffic simulation (R085). */
export interface TrafficCongestion {
    /** Per-plot congestion from traffic simulation (R085). */
    plotCongestion: Map<number, number>;
}
/**
 * Set external congestion from traffic simulation (R085).
 * Called by the traffic layer to inject per-plot congestion data.
 */
export declare function setExternalCongestion(data: TrafficCongestion): void;
/**
 * Initialise the economy from the current world state. Must be called after
 * the world is built (plots, buildings, districts are populated).
 * Uses a fixed seed so the economy is deterministic regardless of the
 * caller's PRNG.
 *
 * @param _prng — unused; the economy generates its own seed internally.
 */
export declare function initEconomy(_prng?: Prng): void;
/**
 * Tick the economy: extended co-simulation loop (R100).
 * 20 sub-steps in order, each emitting events on the bus.
 */
export declare function tickEconomy(): void;
/** Get all district economies. */
export declare function getDistricts(): DistrictEconomy[];
/** Get one district's economy by id. */
export declare function getDistrict(id: string): DistrictEconomy | undefined;
/** Get the city treasury. */
export declare function getTreasury(): number;
/** Get economic events from the last tick. */
export declare function getLastEvents(): EconomicEvent[];
/** Whether the economy is initialised. */
export declare function isEconomyInitialised(): boolean;
/** Access service networks for inspection. */
export declare function getServiceNetworks(): ServiceNetwork[];
/** Access goods prices for inspection. */
export declare function getGoodsPrices(): GoodsPriceState;
/** Access labour state for inspection. */
export declare function getLabourState(): LabourState;
/** Access per-job-type wage multipliers (R089). */
export declare function getJobTypeWages(): JobTypeWage;
/** Access per-job-type shortage ticks (R089). */
export declare function getJobShortageTicks(): JobShortageTicks;
/** Access transit routes (R095). */
export declare function getTransitRoutes(): TransitRoute[];
/** Access weather state (R099). */
export declare function getWeatherState(): WeatherState;
/** Access character scale (R100). */
export declare function getCharacterScale(): number;
/** Access traffic density per plot (R100). */
export declare function getTrafficDensityPerPlot(): Map<number, number>;
/** Set goods price multipliers (test seam). */
export declare function setGoodsPrices(params: {
    residential?: number;
    commercial?: number;
    industrial?: number;
    totalInventory?: number;
    totalConsumption?: number;
    shortage?: boolean;
}): void;
/** Set the tax rate for a zone type (R083). */
export declare function setTaxRate(zone: ZoneType, rate: number): void;
/** Get the current tax rate for a zone type (R083). */
export declare function getTaxRate(zone: ZoneType): number;
/** Get all tax config (R083). */
export declare function getTaxConfig(): TaxConfig;
/** Set the budget for a service type (R083). */
export declare function setServiceBudget(service: string, percent: number): void;
/** Get the budget for a service type (R083). */
export declare function getServiceBudget(service: string): number;
/** Get all budget config (R083). */
export declare function getBudgetConfig(): BudgetConfig;
/** Get the RCI demand trends (R083). */
export declare function getRCITrends(): {
    residential: 'rising' | 'falling' | 'stable';
    commercial: 'rising' | 'falling' | 'stable';
    industrial: 'rising' | 'falling' | 'stable';
};
/**
 * Tick jobs during co-simulation (R080).
 * @deprecated — use computeJobsTyped() / tickWages() in the R100 20-step loop. Kept for backward compat.
 */
export declare function tickJobsTick(_prng: Prng): void;
/**
 * Compute typed jobs from all buildings in the world (R089).
 * Sums per-job-type jobs into `labourState` and populates each district's
 * `jobProduction`.
 */
export declare function computeJobsTyped(_prng?: Prng): void;
/**
 * Compute employment rate per district for each job type (R089).
 * @deprecated — called from tickEconomy 20-step loop instead. Kept for backward compat.
 */
export declare function computeEmploymentTyped(): void;
/**
 * Compute production chains: goods produced by industrial districts,
 * goods consumed by commercial districts, satisfaction index (R090).
 */
export declare function computeProductionChains(prng: Prng): void;
/**
 * Initialize transit routes (R095).
 * Creates one bus route connecting core districts and one train route.
 */
export declare function initTransit(): void;
/**
 * Tick weather: update state and apply economic effects (R099).
 */
export declare function tickWeather(): void;
/** Compute economic health for all world buildings (R102). */
export declare function computeBuildingEconomicHealth(): void;
/** Project treasury balance over next N ticks (R114). */
export declare function projectTreasury(n: number): number[];
/** Test seam: reset all state. */
export declare function clearEconomy(): void;
//# sourceMappingURL=economy.d.ts.map
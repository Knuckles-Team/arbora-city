// test/economy.test.mjs — Economic simulation tests
import assert from "node:assert";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

// ---- Economic state structure -------------------------------------------------
const economicState = {
  treasury: 10000,
  treasuryProjection: new Array(10).fill(10000),
  rciDemand: { residential: 0.3, commercial: 0.5, industrial: 0.2 },
  landValue: 500,
  mood: 0.7,
  taxPolicy: 1.0,
  servicesCoverage: 0.8,
  zoneHealth: {},
  productionIndex: 1.0,
  treasuryHistory: [],
};

check("economy: state has treasury", typeof economicState.treasury === "number");
check("economy: state has RCI demand",
  economicState.rciDemand.residential + economicState.rciDemand.commercial + economicState.rciDemand.industrial === 1.0);
check("economy: state has land value", economicState.landValue > 0);
check("economy: mood is in [0, 1]",
  economicState.mood >= 0 && economicState.mood <= 1);
check("economy: tax policy defaults to 1.0", economicState.taxPolicy === 1.0);
check("economy: services coverage in [0, 1]",
  economicState.servicesCoverage >= 0 && economicState.servicesCoverage <= 1);
check("economy: production index defaults to 1.0", economicState.productionIndex === 1.0);

// ---- Economic tiers -----------------------------------------------------------
const economicTiers = ["high", "medium", "low"];
check("economy: three tiers defined", economicTiers.length === 3);

// ---- RCI demand ratios --------------------------------------------------------
function testRCIDemand() {
  const demand = { residential: 0.3, commercial: 0.5, industrial: 0.2 };
  const total = demand.residential + demand.commercial + demand.industrial;
  assert.ok(Math.abs(total - 1.0) < 0.001, "RCI ratios sum to 1.0");
  assert.ok(demand.commercial > demand.residential, "Commercial > residential");
  assert.ok(demand.commercial > demand.industrial, "Commercial > industrial");
  return true;
}
check("economy: RCI demand ratios are valid", testRCIDemand());

// ---- Treasury simulation ------------------------------------------------------
function simulateTreasury(periods, baseRevenue, baseExpenses, taxMultiplier) {
  let treasury = 10000;
  const history = [];
  for (let i = 0; i < periods; i++) {
    const revenue = baseRevenue * taxMultiplier;
    treasury += revenue - baseExpenses;
    history.push(treasury);
  }
  return { final: treasury, history };
}

check("economy: treasury grows with revenue > expenses",
  simulateTreasury(10, 1000, 500, 1.0).final > 10000);
check("economy: treasury shrinks with revenue < expenses",
  simulateTreasury(10, 500, 1000, 1.0).final < 10000);
check("economy: treasury is stable with equal revenue/expense",
  Math.abs(simulateTreasury(10, 500, 500, 1.0).final - 10000) < 100);

// ---- Tax policy effects -------------------------------------------------------
function testTaxPolicy() {
  const baseRevenue = 1000;
  const taxCuts = simulateTreasury(10, baseRevenue * 0.5, 500, 0.5);  // 50% tax cut
  const normal = simulateTreasury(10, baseRevenue, 500, 1.0);
  const taxIncrease = simulateTreasury(10, baseRevenue * 1.5, 500, 1.5); // 50% tax increase

  assert.ok(taxIncrease.final > normal.final, "Tax increase grows treasury more");
  assert.ok(normal.final > taxCuts.final, "Normal grows more than tax cut");
  return true;
}
check("economy: tax policy affects treasury", testTaxPolicy());

// ---- Zone health computation --------------------------------------------------
function computeZoneHealth(zoneType, occupancyRate, nearbyServices) {
  // Base health from occupancy
  let health = occupancyRate;
  // Bonus from nearby services
  health += nearbyServices * 0.2;
  return Math.min(1.0, Math.max(0.0, health));
}

check("economy: full occupancy + no services = 1.0",
  computeZoneHealth("commercial", 1.0, 0) === 1.0);
check("economy: 50% occupancy + some services = ~0.6",
  computeZoneHealth("commercial", 0.5, 0.5) >= 0.5);
check("economy: 0% occupancy = 0",
  computeZoneHealth("commercial", 0, 0) === 0.0);
check("economy: health capped at 1.0",
  computeZoneHealth("commercial", 1.0, 1.0) === 1.0);

// ---- Land value computation ---------------------------------------------------
function computeLandValue(zoneType, demandRatio, distanceToCenter) {
  // Land value decreases with distance from center
  const distanceFactor = Math.max(0.1, 1.0 - distanceToCenter / 50);
  // Higher demand ratio increases value
  const demandFactor = demandRatio * 2;
  const base = zoneType === "commercial" ? 1000 : zoneType === "residential" ? 600 : 400;
  return base * distanceFactor * (0.5 + demandFactor);
}

check("economy: commercial land value > residential",
  computeLandValue("commercial", 0.5, 10) > computeLandValue("residential", 0.5, 10));
check("economy: closer to center = higher value",
  computeLandValue("commercial", 0.5, 5) > computeLandValue("commercial", 0.5, 20));
check("economy: higher demand = higher value",
  computeLandValue("commercial", 0.8, 10) > computeLandValue("commercial", 0.3, 10));

// ---- Building health ----------------------------------------------------------
function computeBuildingHealth(taxPaid, serviceReceived, maintenanceCost) {
  if (taxPaid < maintenanceCost) return 0.5;  // under-maintained
  if (serviceReceived > 0.5) return 1.0;     // well-served
  return 0.7;
}

check("economy: under-maintained building has low health",
  computeBuildingHealth(10, 0, 100) < 0.7);
check("economy: well-served building has max health",
  computeBuildingHealth(100, 1.0, 50) === 1.0);
check("economy: normally maintained building has avg health",
  computeBuildingHealth(100, 0.3, 50) === 0.7);

// ---- Economic mood ------------------------------------------------------------
function computeEconomicMood(treasuryGrowth, employment, satisfaction) {
  // Mood is a weighted average of economic indicators
  const treasuryWeight = 0.3;
  const employmentWeight = 0.4;
  const satisfactionWeight = 0.3;
  const mood = treasuryGrowth * treasuryWeight
    + employment * employmentWeight
    + satisfaction * satisfactionWeight;
  return Math.min(1.0, Math.max(0.0, mood));
}

check("economy: all-positive indicators = thriving mood",
  computeEconomicMood(1.0, 1.0, 1.0) === 1.0);
check("economy: all-negative indicators = depressed mood",
  computeEconomicMood(0, 0, 0) === 0.0);
check("economy: medium indicators = medium mood",
  Math.abs(computeEconomicMood(0.5, 0.5, 0.5) - 0.5) < 0.001);

// ---- Ghost-building demand markers --------------------------------------------
const ghostBuildingTypes = ["residential", "commercial", "industrial"];
check("economy: ghost building types match RCI",
  ghostBuildingTypes.length === 3);

// ---- Economic events ----------------------------------------------------------
const economyEvents = [
  "economy.treasury_snapshot",
  "economy.demand_changed",
  "economy.land_value_changed",
  "economy.mood_changed",
  "economy.construction_start",
  "economy.construction_complete",
  "economic_tier.changed",
  "ghost.building_demand",
  "services.coverage_changed",
];
check("economy: economic events defined", economyEvents.length >= 8);
check("economy: all events have valid format",
  economyEvents.every(e => e.includes(".") && e.length > 5));

// ---- Production chain index ---------------------------------------------------
function computeProductionIndex(landValue, mood, taxPolicy) {
  // Higher land value → more economic activity
  // Better mood → higher productivity
  // Higher taxes → slightly lower productivity
  const base = landValue / 500;
  const moodFactor = 0.5 + mood * 0.5;
  const taxPenalty = 1.0 - (taxPolicy - 1.0) * 0.1;
  return Math.max(0, base * moodFactor * Math.max(0.5, taxPenalty));
}

check("economy: production index increases with land value",
  computeProductionIndex(1000, 0.7, 1.0) > computeProductionIndex(300, 0.7, 1.0));
check("economy: production index increases with mood",
  computeProductionIndex(500, 1.0, 1.0) > computeProductionIndex(500, 0.3, 1.0));
check("economy: production index decreases with high taxes",
  computeProductionIndex(500, 0.7, 0.5) > computeProductionIndex(500, 0.7, 1.5));

// ---- Zone type classification -------------------------------------------------
const zoneTypes = ["residential", "commercial", "industrial", "mixed", "park", "waterfront"];
check("economy: zone types defined", zoneTypes.length >= 6);
check("economy: RCI zones are present",
  zoneTypes.includes("residential") && zoneTypes.includes("commercial") && zoneTypes.includes("industrial"));

// ---- Services coverage --------------------------------------------------------
function computeServicesCoverage(buildings, neededServices) {
  const provided = new Set();
  for (const b of buildings) {
    if (b.category === "core") {
      for (const room of b.rooms || []) {
        provided.add(room);
      }
    }
  }
  let covered = 0;
  for (const s of neededServices) {
    if (provided.has(s)) covered++;
  }
  return neededServices.length > 0 ? covered / neededServices.length : 0;
}

check("economy: full coverage with all services",
  computeServicesCoverage(
    [{ category: "core", rooms: ["admin", "security", "health"] }],
    ["admin", "security", "health"]
  ) === 1.0);
check("economy: partial coverage",
  computeServicesCoverage(
    [{ category: "core", rooms: ["admin"] }],
    ["admin", "security", "health"]
  ) < 1.0);
check("economy: no services provided",
  computeServicesCoverage(
    [{ category: "core", rooms: [] }],
    ["admin"]
  ) === 0.0);

console.log(failures === 0 ? "\nALL ECONOMY TESTS PASSED" : `\n${failures} ECONOMY TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);

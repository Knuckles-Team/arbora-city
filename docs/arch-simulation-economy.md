# Simulation Data Models and Multi-Layer Economy

**Document Type:** Architectural Challenge Exploration  
**Status:** Draft  
**Created:** 2026-11-30  
**Key Dependencies:** CITY-ARCH, CITY-PLANET, CITY-WORLD, CITY-EMPIRE, CITY-MULTISCALE

---

## Table of Contents

1. [Multi-Layer Economy Architecture](#1-multi-layer-economy-architecture)
2. [Shared Resource Pool Architecture](#2-shared-resource-pool-architecture)
3. [Pathfinding at Multiple Scales](#3-pathfinding-at-multiple-scales)
4. [Save/Load at Multiple Scales](#4-saveload-at-multiple-scales)
5. [Deterministic Simulation at Multiple Scales](#5-deterministic-simulation-at-multiple-scales)
6. [Character State at Multiple Scales](#6-character-state-at-multiple-scales)
7. [Economy Tick Rate and Performance](#7-economy-tick-rate-and-performance)

---

## 1. Multi-Layer Economy Architecture

### 1.1 The Problem

The city simulation contains at least seven distinct economic layers, each operating at its own tick rate and maintaining its own state:

| Layer | Tick Rate | Scope | Primary Activities |
|-------|-----------|-------|-------------------|
| Building | 0.001 Hz (every 1000s) | Single building | Produce goods, consume resources, maintain workers |
| City | 1 Hz | Entire city (thousands of buildings) | Treasury management, taxation, budget allocation, RCI demand |
| Trade | 0.01 Hz | Inter-city, inter-colony | Trade route settlement, price negotiation, cargo delivery |
| Colony | 0.1 Hz | Multiple cities on a planet | Governance policies, satisfaction, diplomacy |
| Ship (sub-city) | 0.01 Hz | Ship interior | Ship economy (food, power, life support) |
| Planet | ~0.0001 Hz | Resource grid, terraforming | Resource extraction caps, terraforming budgets |
| Solar System | Event-driven | Inter-colony trade | Trade route establishment, fleet deployment |

The central challenge: these layers are **not isolated**. A building's output affects the city's treasury, which affects the colony's satisfaction, which affects inter-colony trade prices, which feeds back into building-level production decisions. Each layer reads and mutates state from every other layer.

### 1.2 Detailed Problem Analysis

#### 1.2.1 State Interdependency Graph

Every economy layer depends on state from multiple other layers:

```
Building Economy
  ├─ Reads: City treasury (tax rate), Planet resource availability
  ├─ Writes: City resource pool (output goods)
  ├─ Depends on: Character labor (from Character State layer)
  └─ Affects: City treasury income, Colony satisfaction (via good availability)

City Economy
  ├─ Reads: Building economies (aggregate), Colony governance policies
  ├─ Writes: Colony satisfaction (city health), Planet resource pool (tax revenue → resource purchase)
  ├─ Depends on: Building-level production rates, Character population
  └─ Affects: City tax revenue, Building maintenance funding

Trade Economy
  ├─ Reads: Multiple colony economies, multiple city economies
  ├─ Writes: Colony resource pools, City resource pools
  ├─ Depends on: Planet resource grid (cargo availability), Colony diplomacy
  └─ Affects: Colony satisfaction, Building input availability

Colony Economy
  ├─ Reads: All city economies on the planet, Planet resource pool
  ├─ Writes: Inter-colony trade prices, Planet resource allocation
  ├─ Depends on: Governance policies, Terraforming status
  └─ Affects: Colony satisfaction, Planet resource depletion

Ship Economy (Sub-City)
  ├─ Reads: Ship interior buildings (production/consumption)
  ├─ Writes: Ship position/velocity (propellant consumption), External economy (trade settlement)
  ├─ Depends on: Parent colony resources (refueling), Ship's own production
  └─ Affects: Planet resource pool (when docked), Colony treasury (trade revenue)

Planet Resource Pool
  ├─ Reads: All colony extractions, Terraforming rates
  ├─ Writes: Resource availability caps, Depletion states
  └─ Affects: Colony production capacity, Inter-colony trade scarcity pricing
```

#### 1.2.2 Tick Rate Mismatch Problem

The tick rate differential is extreme — from 0.001 Hz (building, one tick every ~17 minutes) to 1 Hz (city, one tick every second). This creates a **temporal alignment problem**:

- A city at 1 Hz runs 1,000 ticks between two building ticks.
- A trade system at 0.01 Hz runs 10 ticks between two city ticks.
- A colony at 0.1 Hz runs 1 tick for every 10 city ticks.

When a building tick fires, the city economy may have advanced hundreds of ticks in the meantime. Which city state should the building read? The city state from 0ms ago, or the city state from the last building tick?

This is not just a data consistency problem — it's a **causality** problem. If a building's tick changes the city's treasury (by producing and selling goods), and the city's economy has already processed 500 ticks of spending since the building's last tick, should the treasury reflect only the new income or should all the intermediate spending be reconsidered?

#### 1.2.3 Cascading Invalidation

A change at one layer can cascade through all layers:

```
Building produces 10 extra steel →
  City treasury +10 steel value →
  City budget reallocation →
  Colony satisfaction +5% (more goods available) →
  Colony governance adjusts tax rate →
  Building next tick uses new tax rate →
  City treasury changes →
  [cycle repeats, potentially amplifying or damping the original change]
```

This cascade can loop indefinitely across time. Without a carefully designed propagation model, the simulation either:
- **Oscillates** (small changes cause growing oscillations across layers)
- **Blindly amplifies** (compounding effects blow up the economy)
- **Over-damps** (everything converges to zero too quickly, killing simulation interest)

### 1.3 Proposed Solutions — Deep Analysis

#### Solution A: Unified Economy Model

A single `Economy` data structure that contains tiered state:

```typescript
interface Economy {
  tiers: Map<TierId, EconomyTier>;
  transactions: TransactionQueue;
  tickState: Map<TierId, TickTimestamp>;
}

interface EconomyTier {
  tier: TierId; // 'building' | 'city' | 'trade' | 'colony' | 'ship' | 'planet'
  tickInterval: number; // Hz
  entities: Map<EntityId, TierEntity>;
  globalState: TierGlobalState;
  crossTierHooks: Map<TierId, CrossTierTransformer>;
}
```

**Memory Footprint:**

| Component | Size per Unit | Estimate (50,000 entities) |
|-----------|---------------|---------------------------|
| Economy root | ~256 bytes | 256 B |
| Tier registry (7 tiers) | ~512 bytes | 3.6 KiB |
| Tier state (per tier) | ~1 KiB | 7 KiB |
| Transaction queue entry | ~64 bytes | ~3.2 KiB per 50 txns |
| Entity state (building) | ~256 bytes | ~12.5 MiB for 50K buildings |
| Entity state (city) | ~2 KiB | ~100 MiB for 50K cities (theoretical max) |
| Entity state (colony) | ~5 KiB | ~250 MiB for 50K colonies (theoretical max) |
| Entity state (planet) | ~10 KiB | ~100 MiB for 10K planets |

**Total economy root state:** ~500 bytes (negligible)  
**Per-tier overhead:** ~1–5 KiB per tier (negligible)  
**Per-entity overhead:** 256 bytes (building) → 5 KiB (colony) — dominates memory

**Tick mechanism:** Each tier advances independently. The central engine tracks `tickState` per tier and fires ticks at the correct interval. Cross-tier hooks transform values between tiers (e.g., building production → city aggregate, city treasury → colony satisfaction).

**Advantages:**
- Single source of truth for the economy
- No race conditions between layers
- Easier to reason about causality
- Easier to serialize (one structure)

**Disadvantages:**
- Tightly coupled — changes to one tier's model affect all tiers
- Hard to isolate failures (one tier's bug corrupts all tiers)
- Memory grows linearly with entities across all tiers
- The unified structure becomes very large: ~500+ MB for a full solar system simulation

#### Solution B: Economy Graph

Each economic entity is a node in a directed graph. Transactions are edges. The graph is a first-class data structure:

```typescript
interface EconomyGraph {
  nodes: Map<EntityId, EconomyNode>;
  edges: Map<EdgeId, EconomyEdge>;
  eventLog: TransactionLog; // Append-only log of all transactions
  stateView: Map<EntityId, EconomyState>; // Materialized view (cache)
}

interface EconomyNode {
  id: EntityId;
  type: EntityType; // 'building' | 'city' | 'colony' | 'ship' | 'planet'
  tier: TierId;
  balance: Map<ResourceType, number>; // Resource → amount
  state: NodeState; // e.g., production_rate, consumption_rate, tax_rate
  tickInterval: number;
  parent?: EntityId; // Ship → Colony, Building → City
  children: EntityId[];
  hooks: NodeHooks; // Custom transaction processors
}

interface EconomyEdge {
  id: EdgeId;
  from: EntityId;
  to: EntityId;
  type: EdgeType; // 'supply' | 'demand' | 'tax' | 'trade' | 'maintenance'
  rules: TransactionRules; // Flow rate, capacity, conditions
  active: boolean;
  lastSettled: Timestamp;
  pendingTransactions: PendingTransaction[];
}

interface TransactionLog {
  entries: TransactionEntry[];
  head: number; // Current position (immutable — log is append-only)
  checkpoints: Map<Timestamp, number>; // Index into log at specific times
}
```

**Memory Footprint:**

| Component | Size per Unit | Estimate (50K buildings, 500 cities, 10 colonies) |
|-----------|---------------|---------------------------------------------------|
| Node (building) | ~384 bytes | ~18.8 MiB |
| Node (city) | ~1 KiB | ~500 KiB |
| Node (colony) | ~2 KiB | ~20 KiB |
| Edge | ~128 bytes | ~25.6 MiB for 200K edges (dense) |
| Transaction log entry | ~96 bytes | Variable (depends on activity) |
| State view (cache) | ~128 bytes per node | ~6.4 MiB |

**Total graph state:** ~50–200 MiB depending on edge density

**Transaction processing model:** The graph is traversed on each tick using the event log as the source of truth. New transactions are appended to the log, and the state view is recalculated from the log (or incrementally updated). This is essentially a **CQRS (Command Query Responsibility Segregation)** pattern applied to economy simulation.

**Advantages:**
- Extensible — new entity types are just new node types
- Transaction history is implicit (the log)
- Easy to replay/simulate "what if" scenarios by forking the log
- Natural support for undo/redo
- Failures are isolated per edge — one broken edge doesn't corrupt the whole graph

**Disadvantages:**
- Graph traversal can be expensive (O(V + E) per tick)
- State view maintenance is complex (incremental updates)
- Circular dependencies cause infinite loops (need careful cycle detection)
- More complex serialization (need to preserve graph topology)
- The event log grows unbounded — needs periodic compaction/checkpointing

#### Solution C: Separate Economy Instances

Each tier has its own independent `Economy` instance. Dependencies flow through explicit interfaces:

```typescript
interface BuildingEconomy extends Economy {
  cityDependency: CityEconomy; // Reference to parent city's economy
  planetDependency: PlanetEconomy; // Reference to planet resource pool
  produce(): ResourceOutput;
  consume(): ResourceInput;
  payTaxes(): TaxPayment;
}

interface CityEconomy extends Economy {
  buildings: BuildingEconomy[]; // Aggregates from buildings
  colonyDependency: ColonyEconomy; // Sends aggregated data to colony
  calculateTreasury(): Money;
  allocateBudget(): Budget;
  updateRCIDemand(): RCIRequest;
}

interface ColonyEconomy extends Economy {
  cities: CityEconomy[];
  planetDependency: PlanetEconomy;
  calculateSatisfaction(): Satisfaction;
  setGovernancePolicies(): GovernancePolicy;
}
```

**Memory Footprint:**

| Component | Size per Instance | Estimate |
|-----------|-------------------|----------|
| Economy instance (root) | ~1 KiB | 7 KiB (7 tiers) |
| Building economies | ~256 bytes each | ~12.5 MiB for 50K |
| City economies | ~2 KiB each | ~1 MiB for 500 cities |
| Colony economies | ~5 KiB each | ~50 KiB for 10 colonies |
| Cross-tier reference (pointer) | ~8 bytes each | ~500 KiB total |

**Total separate economy state:** ~13–14 MiB (significantly less than unified model)

**Tick mechanism:** Each economy instance runs independently. When a building economy finishes its tick, it pushes aggregated output to the city economy via a message queue. The city economy processes these messages on its own tick. No circular dependencies — data flows upward and downward through explicit interfaces.

**Advantages:**
- Clean separation of concerns
- Each tier can be tested independently
- Memory efficient — no redundant state duplication
- Failures are contained — one tier's economy can be frozen without affecting others
- Easier to parallelize (different tiers can tick in different Web Workers)

**Disadvantages:**
- Message-passing overhead between tiers
- Harder to maintain global consistency (no single source of truth)
- Race conditions at tier boundaries (what if building A's output arrives at city before building B's?)
- Circular flows require explicit cycle-breaking (e.g., limit feedback loops to one direction per tick cycle)
- Harder to serialize (need to serialize each instance separately plus their references)

### 1.4 Recommendation and Hybrid Approach

Neither pure unified nor pure separate nor pure graph model alone is sufficient. A **hybrid** approach is recommended:

1. **Separate economy instances** per tier (Solution C) for clean separation and memory efficiency.
2. **Economy graph** for inter-tier transactions (Solution B) — build a lightweight graph of inter-tier edges that tracks the flow of resources/money between tiers.
3. **Unified checkpointing** (Solution A) — periodically snapshot the full economy state as a single document for save/load purposes.

**Implementation structure:**

```
Economy Orchestration Layer (single instance)
├── BuildingEconomy × N (separate instances)
│   ├── Tick at 0.001 Hz
│   └── Outputs → CityEconomy via graph edge
├── CityEconomy × M (separate instances)
│   ├── Tick at 1 Hz
│   ├── Reads: Building outputs (from graph)
│   └── Outputs → ColonyEconomy via graph edge
├── ColonyEconomy × K (separate instances)
│   ├── Tick at 0.1 Hz
│   ├── Reads: City outputs (from graph)
│   └── Outputs → SolarSystemEconomy via graph edge
├── SolarSystemEconomy (single instance)
│   ├── Tick at event-driven / 0.001 Hz
│   ├── Manages inter-colony trade routes (graph)
│   └── Outputs → Colony satisfaction feedback
└── PlanetEconomy (single instance)
    ├── Tick at ~0.0001 Hz
    ├── Manages resource pool (graph node)
    └── Outputs → All colony economies (resource availability)
```

**Tick synchronization strategy:**
- Use a **logical clock** (not wall-clock) that advances per-tier.
- The building tier advances every 1,000 logical ticks.
- The city tier advances every 1 logical tick.
- The colony tier advances every 10 logical ticks.
- Cross-tier transactions are queued and processed at tier boundaries.
- A "super tick" fires every 1,000 logical ticks (coinciding with building tick), processing all pending cross-tier transactions and running global reconciliation.

**Memory footprint (hybrid):**

| Component | Size |
|-----------|------|
| Economy orchestration layer | ~2 KiB |
| 50,000 building economies | ~12.5 MiB |
| 500 city economies | ~1 MiB |
| 10 colony economies | ~50 KiB |
| Inter-tier graph (edges) | ~2 MiB (estimated) |
| Planet economy | ~100 KiB |
| Solar system economy | ~50 KiB |
| **Total** | **~16 MiB** |

Compared to Solution A (~500+ MiB) or Solution B (~50–200 MiB depending on graph density), the hybrid approach is ~30× more memory-efficient while retaining the benefits of all three approaches.

---

## 2. Shared Resource Pool Architecture

### 2.1 The Problem

Multiple colonies on the same planet share a finite resource grid. When Colony A extracts 50% of the available water, Colony B only has 50% remaining. This creates a shared mutable state problem with the following properties:

- **Non-renewable**: Some resources (minerals, oil) are finite.
- **Slowly renewable**: Some resources (water, air, biomass) regenerate over long timescales.
- **Terraformable**: Resources can be increased through terraforming (at great cost).
- **Temporal**: Resource availability changes based on season, cycle, and terraforming progress.
- **Spatial**: Resources are distributed across the planet surface — extraction from one location doesn't affect distant locations equally.

### 2.2 Detailed Problem Analysis

#### 2.2.1 Resource Model

Each resource has the following attributes:

```typescript
interface ResourcePool {
  resourceId: ResourceId;
  planetId: PlanetId;
  spatial: SpatialResourceDistribution; // Where resources are located
  temporal: TemporalResourceProfile; // How they vary over time
  extraction: ExtractionProfile; // How extraction works
  regeneration: RegenerationProfile; // How they recover
  state: ResourceState; // Current availability
}

interface SpatialResourceDistribution {
  type: 'uniform' | 'clustered' | 'vein' | 'layer';
  clusters?: ResourceCluster[]; // Discrete clusters with location + amount
  densityMap?: DensityMap; // Pixel-level density (high resolution)
  extractionRadius?: number; // Radius around extraction point
}

interface TemporalResourceProfile {
  baseAmount: number;
  seasonalVariation?: { amplitude: number; period: number; phase: number };
  cycleVariation?: { amplitude: number; period: number; phase: number };
}

interface ExtractionProfile {
  method: ResourceExtractionMethod; // 'drill' | 'mine' | 'pump' | 'harvest' | 'grow'
  ratePerBuilding: number; // Amount extracted per building tick
  efficiency: number; // How efficiently the extraction method uses resources
  environmentalImpact: number; // Impact on regeneration
}

interface RegenerationProfile {
  type: 'none' | 'linear' | 'logistic' | 'expiring';
  rate: number; // Amount regenerated per tick
  halfLife?: number; // For exponential decay
  carryingCapacity?: number; // For logistic growth
  timeScale: number; // How fast regeneration occurs (seconds per unit)
}

interface ResourceState {
  currentAmount: number;
  maxAmount: number; // Carrying capacity (may change with terraforming)
  extracted: number; // Total extracted since start (for non-renewable)
  depletionLevel: number; // 0.0 = full, 1.0 = depleted
  hotspots: Map<LocationId, number>; // Per-location remaining amount
}
```

#### 2.2.2 Concurrent Extraction Problem

At any given tick, multiple colonies may be extracting the same resource simultaneously. The server must reconcile these concurrent extractions:

```
Colony A: extracts 100 water units at tick 1000
Colony B: extracts 200 water units at tick 1000
Colony C: extracts 50 water units at tick 1000
────────────────────────────────────────────────
Total requested: 350 units
Available: 400 units
────────────────────────────────────────────────
Result: All extractions succeed, 50 units remain

But at tick 2000:
Colony A: extracts 100 water units
Colony B: extracts 200 water units
Colony C: extracts 100 water units (from next day's regeneration)
Available: 150 units (from regeneration)
────────────────────────────────────────────────
Result: Only 42.8% of requested amount available.
  Colony A: gets 42.8 units (42.8% of 100)
  Colony B: gets 85.7 units (42.8% of 200)
  Colony C: gets 64.3 units (42.8% of 100)
```

This is a **fair sharing problem** with proportional allocation. But "fair" is subjective — should larger colonies get priority? Should colonies that contribute more to planet health get priority? Should the game enforce strict proportionality or allow colonies to bid for resources?

#### 2.2.3 Spatial Resource Depletion

Resources are not uniformly distributed. When Colony A extracts from a specific cluster, only that cluster's amount decreases. Colony B, extracting from a different cluster, is unaffected. This means the resource pool is **spatially aware**:

```
Planet Resource Pool (Water):
  Cluster 1 (North): 200 units [Colony A extracts from here]
  Cluster 2 (South): 150 units [Colony B extracts from here]
  Cluster 3 (East): 100 units [Unclaimed]
  Cluster 4 (West): 50 units [Claimed by Colony C]
  Total: 500 units

After Colony A extracts 100 from Cluster 1:
  Cluster 1 (North): 100 units [Colony A still extracts from here]
  Cluster 2 (South): 150 units
  Cluster 3 (East): 100 units
  Cluster 4 (West): 50 units
  Total: 400 units

Colony B is unaffected — its extraction from Cluster 2 is unchanged.
Colony C is unaffected — its extraction from Cluster 4 is unchanged.
```

This creates a **territorial resource model** where colonies naturally gravitate toward resource-rich areas and may conflict over territory.

### 2.3 Proposed Solutions — Deep Analysis

#### Solution A: Centralized Resource Pool

The server maintains the authoritative resource pool. All colonies submit extraction requests. The server calculates the new pool state atomically.

```typescript
class CentralizedResourcePool {
  private planetResources: Map<ResourceId, PlanetResourceState>;
  private extractionQueue: ExtractionRequest[];
  private lock: Lock; // For concurrent access

  processExtractions(requests: ExtractionRequest[]): ExtractionResult {
    // 1. Validate all requests
    // 2. Calculate proportional allocation if short on resources
    // 3. Update pool state atomically
    // 4. Return results to each colony

    this.lock.acquire();
    try {
      const results: Map<ColonyId, AllocationResult> = new Map();
      const totalRequested = this.calculateTotalRequested(requests);
      const totalAvailable = this.getTotalAvailable();

      for (const request of requests) {
        const clusterState = this.getClusterState(request.clusterId);
        if (totalAvailable > 0 && clusterState.remaining > 0) {
          const allocation = this.proportionallyAllocate(request, totalAvailable, clusterState.remaining);
          results.set(request.colonyId, allocation);
          clusterState.remaining -= allocation.amount;
          clusterState.extracted += allocation.amount;
          totalAvailable -= allocation.amount;
        } else {
          results.set(request.colonyId, { amount: 0, reason: 'insufficient_resources' });
        }
      }

      this.persistState();
      return results;
    } finally {
      this.lock.release();
    }
  }
}
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Pool root structure | ~1 KiB |
| Per-resource state (per planet) | ~512 bytes |
| Per-cluster state (per resource) | ~256 bytes |
| Extraction queue entry | ~128 bytes |
| Lock state | ~64 bytes |

**Estimated total (per planet, 50 clusters, 10 resource types):** ~300 KiB

**Extraction processing time:** O(n) where n = number of concurrent extraction requests. For 10 colonies requesting the same resource simultaneously: ~0.1–0.5 ms.

**Pros:**
- Atomic state updates (no race conditions)
- Single source of truth
- Easy to implement fair sharing algorithms
- Easy to serialize (one state object per planet)
- Easy to visualize (server has the full state)

**Cons:**
- Server bottleneck — all extraction requests flow through one place
- High network overhead if done per-tick
- Difficult to shard (planet-level state must be on one server instance)
- If the server crashes, pending extractions are lost

#### Solution B: Distributed Resource Pool

Each colony manages its own extraction rate. The pool is a shared variable, and colonies read/write it concurrently.

```typescript
class DistributedResourcePool {
  // Each colony manages its own local view of the pool
  // Reconciliation happens periodically
  private colonies: Map<ColonyId, ColonyPoolView>;
  private reconciliationInterval: number; // ms

  class ColonyPoolView {
    localExtractionRate: number; // How much this colony extracts per tick
    lastReconciled: Timestamp;
    pendingExtractions: number; // Accumulated but not yet reconciled
    claimedClusters: ClusterClaim[]; // Which clusters this colony extracts from
  }

  reconcile(): void {
    // Sum all pending extractions
    // Compare with actual pool state
    // Adjust each colony's extraction rate proportionally
    // This is an optimization (not a correctness check)
  }
}
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Pool root (distributed) | ~512 bytes |
| Per-colony view | ~256 bytes |
| Per-cluster claim | ~128 bytes |

**Estimated total (per planet, 10 colonies, 50 clusters):** ~6 KiB

**Pros:**
- No server bottleneck — each colony operates independently
- Low network overhead (reconcile only periodically, e.g., every 10 seconds)
- Resilient — if one colony disconnects, others continue operating
- Easy to shard by colony

**Cons:**
- Race conditions — two colonies may extract more than the pool contains between reconciliations
- Inconsistent state between reconciliations (colony A thinks 200 units remain, but colony B extracted 100)
- Fair sharing is approximate (only corrected at reconciliation time)
- Complex reconciliation logic (need to handle over-extraction, make-up payments, penalties)
- Difficult to implement territorial disputes (colony A may claim a cluster that colony B is also extracting from)

#### Solution C: Hybrid (Local Rate, Server Reconciliation) — Recommended

Each colony maintains a local extraction rate. The server maintains the authoritative pool state. Reconciliation happens periodically (e.g., every 10 ticks of the planet economy, or every 10 seconds).

```typescript
class HybridResourcePool {
  private planetPool: PlanetResourcePool; // Authoritative state (server)
  private colonyRates: Map<ColonyId, ColonyExtractionRate>; // Local rates

  tick(): void {
    // 1. Each colony submits its local extraction rate
    // 2. Server accumulates the rates (not the actual amounts)
    // 3. At reconciliation interval, server processes all accumulated extractions:
    //    a. Calculate total requested across all colonies
    //    b. Proportionally allocate available resources
    //    c. Update planet pool state
    //    d. Send allocation results to each colony
    //    e. Each colony adjusts its local rate if needed

    this.accretionCounter++;
    if (this.accretionCounter >= this.reconciliationInterval) {
      this.reconcile();
      this.accretionCounter = 0;
    }
  }

  reconcile(): void {
    // Proportional allocation with territorial awareness
    // Handle over-extraction penalties
    // Adjust colony rates
  }
}
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Planet pool (authoritative) | ~300 KiB (same as Solution A) |
| Colony rate cache | ~2.5 KiB (10 colonies × 256 bytes) |
| Accumulation buffer | ~1 KiB |

**Estimated total:** ~304 KiB (almost same as Solution A, with minimal overhead)

**Processing time:** Same as Solution A (O(n) per reconciliation), but only runs every 10 ticks instead of every tick — **10× fewer extractions to process**.

**Pros:**
- Atomic state updates (like Solution A)
- Low network overhead (reconcile periodically, not every tick)
- Fair sharing with territorial awareness
- Resilient (colony disconnection handled gracefully — rate is clamped to 0)
- Easy to implement penalties for over-extraction

**Cons:**
- Slight delay between extraction request and allocation (up to 10 ticks)
- Reconciliation logic is non-trivial
- Need to handle the "lag window" — colonies may extract more than available during the lag period

#### 2.3.4 Conflict Resolution Strategies

The system supports multiple conflict resolution strategies, selectable per resource type:

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **Proportional** | All colonies get a percentage of their requested amount | Water, air (shared essential resources) |
| **First-come, first-served** | Earlier requests get priority | Rare minerals (competitive, scarce) |
| **Territorial** | Colonies extracting from a cluster get priority on that cluster's resources | Territory-based gameplay |
| **Bid-based** | Colonies bid resources/money for priority | High-value trade goods |
| **Governance-enforced** | Colony governance policies determine priority | Political/diplomatic gameplay |
| **Random** | Random allocation (fair but unpredictable) | Special events, emergencies |

**Recommended default:** Proportional allocation with territorial awareness. Colonies get priority on resources from their own clusters, and proportional allocation for shared/uncategorized resources.

### 2.4 Serialization

Planet resource pool state (Solution C) is serialized as:

```json
{
  "planetId": "planet_abc123",
  "resources": {
    "water": {
      "totalRemaining": 350000,
      "maxCapacity": 500000,
      "depletionLevel": 0.30,
      "clusters": [
        { "id": "cluster_001", "remaining": 100000, "extracted": 100000, "owner": "colony_alpha" },
        { "id": "cluster_002", "remaining": 150000, "extracted": 0, "owner": null },
        { "id": "cluster_003", "remaining": 50000, "extracted": 50000, "owner": "colony_gamma" }
      ]
    },
    "minerals": { ... },
    "oil": { ... }
  },
  "terraformProgress": { "temperature": 0.6, "atmosphere": 0.4, "water": 0.3 },
  "lastReconciliation": 1699999999000
}
```

**File size:** ~2–10 KiB per planet (depending on number of clusters and resource types).

---

## 3. Pathfinding at Multiple Scales

### 3.1 The Problem

Pathfinding is fundamentally different at each scale:

| Scale | Graph Type | Algorithm | Complexity | State Space |
|-------|-----------|-----------|------------|-------------|
| Room | Navigation mesh (polygons) | JPS (Jump Point Search) or A* on nav mesh | O(V log V + E) | ~100–10,000 polygons per room |
| City | Road network (edges/nodes) | A* with hierarchy (highway → local road) | O(V log V + E) on compressed graph | ~10K–1M edges (city-scale) |
| Planet | Sphere surface (geodesics) | A* on discretized sphere or Haversine heuristic | O(V log V) on surface grid | ~100K–10M nodes (grid resolution dependent) |
| Space | Orbital mechanics (Keplerian) | Lambert targeting, patch conics | O(1) per transfer (analytical) | ~1000 orbits per solar system |

A character traveling from inside a building on one planet to a building on a different planet requires pathfinding across **all four scales**, chained together.

### 3.2 Detailed Problem Analysis

#### 3.2.1 Scale Transition Challenges

**Room → City transition:**
- Character walks from room interior to the building's exit (door).
- The game must find the nearest road node to the building's exit.
- A building can have multiple exits, each connected to different roads.
- The character's destination might be inside another building — so the full path is: `room A (JPS) → door A → road segment → ... → road segment → door B → room B (JPS)`.

**City → Planet transition:**
- Character walks to a launch pad (a special building type).
- The game must find the nearest road node to the launch pad.
- The launch pad is a connection point to planet-scale pathfinding.
- Planet-scale pathfinding: geodesic path from launch pad to destination planet's landing zone.

**Planet → Space transition:**
- Character is at a planet surface position.
- Ship is docked at a launch pad.
- Ship deploys — the character's state transitions from "walking" to "piloting".
- Space-scale pathfinding: orbital transfer from current planet to target planet.
- Uses patched conic approximation or full n-body simulation (depending on fidelity).

**Space → Planet transition:**
- Ship arrives at target planet.
- Character transitions from "piloting" to "walking".
- Pathfinding from landing zone (planet surface) to destination (room interior).

#### 3.2.2 Character Navigation State

At each scale, a character has different navigation states:

```typescript
interface CharacterNavigationState {
  currentScale: Scale; // 'room' | 'city' | 'planet' | 'space'
  subEntity: SubEntityRef; // What is the character navigating on?
  position: Vector3; // Position within the sub-entity
  velocity: Vector3;
  path: NavigationPath; // The current path at this scale
  destination: Destination;

  // Scale-specific
  room?: {
    navMesh: NavMesh;
    currentPolygon: PolygonId;
    nextWaypoint: Vector3;
  };
  city?: {
    roadGraph: RoadGraph;
    currentNode: RoadNodeId;
    nextNodeId: RoadNodeId;
  };
  planet?: {
    geodesicPath: GeodesicWaypoint[];
    currentSegment: number;
  };
  space?: {
    transferPath: OrbitalTransfer[];
    currentTransfer: number;
    positionAlongTransfer: number; // 0.0 → 1.0
  };
}
```

#### 3.2.3 Pathfinding Complexity Analysis

| Scale | State Space | Typical Query Time | Memory for Graph |
|-------|------------|-------------------|-----------------|
| Room (nav mesh) | 100–10,000 polygons | 0.1–5 ms (JPS) | 50–500 KiB per building |
| City (road graph) | 10K–1M edges | 0.5–50 ms (A* with hierarchy) | 1–50 MiB per city |
| Planet (surface grid) | 100K–10M nodes | 10–500 ms (A* on sphere) | 10–100 MiB per planet |
| Space (orbital) | 1000 orbits | 0.01–1 ms (analytical) | 100 KiB per solar system |

**Chain cost (full journey):** 0.1 ms (room) + 50 ms (city) + 200 ms (planet) + 1 ms (space) + 200 ms (planet) + 50 ms (city) + 0.1 ms (room) = **~500 ms** for a complete interplanetary journey pathfind.

This is significant — 500 ms on the main thread is a full frame stutter at 60 FPS.

### 3.3 Proposed Solutions — Deep Analysis

#### Solution A: Multi-Layer Graph (Recommended)

Each scale has its own graph. Transitions between graphs happen at **connection points**:

```
Room Graph ──[door]──> City Graph ──[launch pad]──> Planet Graph ──[planet surface]──> Space Graph
  [landing pad]<──        [launch pad]<──              [planet surface]<──           [docking bay]
```

**Connection point types:**

| From Scale | To Scale | Connection Point | Data Transformed |
|-----------|----------|-----------------|-----------------|
| Room → City | Door → Road Node | Building exit coordinates → nearest road node ID |
| City → Planet | Launch Pad → Planet Surface | Launch pad coordinates → planet surface grid cell |
| Planet → Space | Planet → Orbit | Planet center position → current orbital parameters |
| Space → Planet | Orbit → Landing Zone | Landing zone coordinates → planet surface grid cell |
| Planet → City | Landing Zone → City | Nearest city/colony to landing zone |
| City → Room | Road Node → Building | Building ID → room nav mesh ID |

**Implementation:**

```typescript
class MultiLayerPathfinder {
  private rooms: Map<BuildingId, RoomPathfinder>;
  private cities: Map<PlanetId, CityPathfinder>;
  private planets: Map<PlanetId, PlanetPathfinder>;
  private space: SolarSystemPathfinder;
  private connectionPoints: ConnectionPointRegistry;

  findPath(from: NavigationState, to: Destination): FullJourneyPath {
    // 1. Determine the chain of scales needed
    // 2. Plan at each scale independently
    // 3. Chain results together

    const scales = this.determineScaleChain(from, to);
    const segments: PathSegment[] = [];

    for (let i = 0; i < scales.length - 1; i++) {
      const fromScale = scales[i];
      const toScale = scales[i + 1];

      const segment = this.planScale(
        fromScale.position,
        fromScale.destination,
        fromScale.graph,
        toScale.connectionPoint
      );
      segments.push(segment);

      // Update position and destination for next scale
      fromScale.position = segment.endPosition;
      fromScale.destination = toScale.entryPoint;
    }

    return {
      scales,
      segments,
      totalTime: segments.reduce((sum, s) => sum + s.estimatedTime, 0),
      connectionPoints: segments.map(s => s.connectionPoint)
    };
  }
}
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Room pathfinder (per building) | ~50–500 KiB |
| City pathfinder (per city) | ~1–50 MiB |
| Planet pathfinder (per planet) | ~10–100 MiB |
| Space pathfinder (per solar system) | ~100 KiB |
| Connection point registry | ~1 KiB per connection point |

**Total (50K buildings, 500 cities, 10 planets, 1 solar system):** ~600 MiB (dominated by planet pathfinders)

**Query time:** Same as analysis above — ~500 ms for full interplanetary chain. But each segment can be computed independently, allowing parallel execution:

- Room pathfinding (2 instances in parallel): ~5 ms
- City pathfinding (2 instances in parallel): ~50 ms
- Planet pathfinding (2 instances in parallel): ~200 ms
- Space pathfinding (1 instance): ~1 ms
- **Total (parallel):** ~256 ms (vs 500 ms sequential)

**Pros:**
- Each scale's pathfinding is independent and optimized for its graph type
- Clean separation of concerns
- Room-scale pathfinding can be loaded/unloaded per building (memory efficient)
- Planet-scale pathfinding is shared across all buildings on the planet
- Connection points can be cached (common routes have precomputed connections)

**Cons:**
- Connection point mapping is non-trivial (room door → road node)
- Precomputed routes between common connection points reduce flexibility
- Memory usage is high (planet pathfinders are large)
- Full journey pathfinding is still slow (~250–500 ms)

#### Solution B: Unified Graph

One gigantic graph that spans all scales:

```
Graph Node Types:
  - RoomPolygonId (room scale)
  - RoadNodeId (city scale)
  - GridCellId (planet scale)
  - OrbitalNode (space scale)

Edges connect nodes across scales via special "transition" edges.
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Room polygon nodes | ~500 bytes per node |
| Road network nodes | ~1 KiB per node |
| Planet grid cells | ~2 KiB per node |
| Orbital nodes | ~512 bytes per node |
| Edges | ~256 bytes per edge |

**Estimated total (all scales, all planets):** 10–50 GB (prohibitively large)

**Query time:** Would be fast per-scale, but the graph is too large to load entirely. Would need streaming/chunking, adding complexity.

**Pros:**
- Single pathfinding algorithm (A*) for all scales
- No connection point mapping needed
- Optimal paths across all scales (no sub-optimality at boundaries)

**Cons:**
- Memory usage is prohibitive (10–50 GB)
- Graph is too large for any reasonable cache
- Most nodes are irrelevant at any given scale (wasted computation)
- Cannot use scale-appropriate algorithms (JPS for rooms, A* for roads, etc.)
- Transition edges create cycles and complicate the graph

#### Solution C: Hierarchical Pathfinding

Plan at the highest scale first, then refine at lower scales:

```
1. Planet scale: Find landing zone on target planet
2. City scale: Find route from landing zone to destination building
3. Room scale: Find route from building entrance to destination room
4. Space scale: Find orbital transfer to target planet (if interplanetary)
```

**Memory footprint:** Same as Solution A (each scale has its own graph), but we only load the graphs we need for the current path:

| Component | Size (loaded) |
|-----------|--------------|
| Space pathfinder | ~100 KiB (always loaded) |
| Planet pathfinder | ~10–100 MiB (loaded on demand) |
| City pathfinder | ~1–50 MiB (loaded on demand) |
| Room pathfinder | ~50–500 KiB (loaded on demand) |
| **Total loaded at once** | **~150–151 MiB max** |

**Query time:** Same sequential chain as Solution A, but with lazy loading (graphs loaded on demand):

- Load space graph: ~5 ms
- Space pathfind: ~1 ms
- Load planet graph: ~10 ms
- Planet pathfind: ~200 ms
- Load city graph: ~5 ms
- City pathfind: ~50 ms
- Load room graph: ~2 ms
- Room pathfind: ~5 ms
- **Total:** ~278 ms (with lazy loading overhead)

**Pros:**
- Only load graphs when needed (memory efficient)
- Simple — plan high to low, refine as you go
- No connection point mapping (each scale's destination is an input to the next scale)

**Cons:**
- Sub-optimal paths (planet landing zone might not be the optimal city entry point)
- Re-planning is expensive (if any segment changes, all lower segments must be recomputed)
- No global optimization across scales
- Planning is still slow (~250–500 ms for full chain)

#### 3.3.4 Vehicle vs Pedestrian Pathfinding

Characters may use different modes of transport:

| Mode | Graph Type | Speed Multiplier | Special Considerations |
|------|-----------|-----------------|----------------------|
| Walking | Room nav mesh | 1× | Can enter any room, slow |
| Driving | Road network | 10–50× | Restricted to roads, needs vehicles |
| Flying | City air routes + Planet surface | 50–200× | Can skip road network, needs landing zone |
| Spaceship | Orbital mechanics | 10,000×+ | Needs launch pad/docking bay, fuel-dependent |
| Teleport | N/A | Instant | Requires special technology/abilities |

**Vehicle pathfinding requires:**
- Vehicle-specific road graph filters (heavy vehicles can't use certain roads)
- Fuel consumption modeling (affects range, which affects path choice)
- Vehicle physics (affects actual movement speed, not just path)

**Recommended:** Solution A (multi-layer graph) with vehicle-specific edge weights and filters applied at each scale.

### 3.4 Teleportation Handling

Teleportation bypasses all intermediate scales:

```typescript
interface TeleportEvent {
  type: 'teleport';
  from: Position3D; // Can be at any scale
  to: Position3D; // Can be at any scale
  source: TeleportSource; // 'warp_drive' | 'teleporter' | 'god_mode' | 'event'
  effect: TeleportEffect; // What happens to the character/state
}

type TeleportEffect = 'preserve_velocity' | 'reset_velocity' | 'preserve_state';
```

The character's scale-specific state (room, city, planet, space) is all reset to the target position. The pathfinding engine is not involved — this is a direct position transfer.

---

## 4. Save/Load at Multiple Scales

### 4.1 The Problem

The game spans 7 scale levels, each with different data types, sizes, and update frequencies:

| Scale | Data Type | Update Frequency | Typical Size |
|-------|-----------|-----------------|-------------|
| Planet | Seed + procedural state | Every tick (terraforming) | 10 MB – 10 GB (procedural data) |
| City | Buildings, characters, economy | Every tick (1 Hz) | 1 MB – 100 MB |
| Character | Position, state, inventory | Every tick (10–100 Hz) | 1–10 KB per character |
| Ship | Components, position, fuel | Every tick (1 Hz) | 1–10 KB per ship |
| Governance | Policies, diplomacy, satisfaction | Every 10 ticks (0.1 Hz) | 10–100 KB per colony |
| Economy | Transaction log, state | Every tick (varies by tier) | 1 MB – 10 MB |
| Player | Progress, achievements, settings | Rare (every 100+ ticks) | 1–10 KB |

Saving the entire game state could mean writing **terabytes of data** per save if procedural content is included. This is not feasible for typical save files (target: <100 MB).

### 4.2 Detailed Problem Analysis

#### 4.2.1 Procedural Content Problem

Planet generation is procedural — seed → biome map → resource distribution → colony placement → etc. The question is: do we save the **seed** (which lets us regenerate) or the **generated data** (which is already computed)?

**Seed-based save:**
- Pros: Tiny save size (just the seed), version-resilient (same seed regenerates the same world regardless of algorithm changes)
- Cons: Regeneration is slow (seconds to minutes for a full planet), cannot represent non-deterministic events (e.g., a random disaster that changed the biome)

**Generated-data save:**
- Pros: Instant load (no regeneration needed), captures non-deterministic events
- Cons: Large save size, version-problematic (new algorithms may generate different results from old seeds)

#### 4.2.2 Character State Complexity

Each character has:

```typescript
interface CharacterSaveState {
  id: CharacterId;
  name: string;
  scale: Scale;
  position: Vector3D;
  velocity: Vector3D;
  state: CharacterState; // 'walking' | 'flying' | 'piloting' | 'working' | 'idle'
  inventory: Item[];
  skills: SkillLevel[];
  relationships: Relationship[];
  health: HealthState;
  economy: CharacterEconomy;
  path: PathState; // Current navigation state
  lastTick: Timestamp;
  flags: CharacterFlags;
  customData?: Record<string, unknown>; // Mod support
}
```

Per-character save size: ~1–2 KB (compressed).

For 50,000 characters: **~50–100 MB**.

For 500,000 characters (full solar system): **~500 MB – 1 GB**.

This is the single largest contributor to save file size (after planet procedural data).

#### 4.2.3 Economy State Complexity

The economy transaction log can grow unbounded. Each transaction is:

```typescript
interface TransactionEntry {
  timestamp: Timestamp;
  fromEntity: EntityId;
  toEntity: EntityId;
  resourceType: ResourceType;
  amount: number;
  metadata?: Record<string, unknown>;
}
```

Transaction size: ~64 bytes (compressed).

If each building generates 1 transaction per tick at 0.001 Hz:
- 50,000 buildings × 1 transaction/tick × 0.001 Hz = **50 transactions per second**
- Over 1 hour: **180,000 transactions**
- Over 1 day: **4,320,000 transactions**
- File size (1 day): **~277 MB**

This grows unbounded. We need compaction.

### 4.3 Proposed Solutions — Deep Analysis

#### Solution A: Hierarchical Save

Save at each scale level independently. Each scale can be loaded/saved separately:

```typescript
interface HierarchicalSave {
  version: number;
  metadata: SaveMetadata;

  // Save each scale independently
  planet: PlanetSave | null;
  cities: Map<PlanetId, CitySave>;
  characters: Map<CharacterId, CharacterSaveState>;
  ships: Map<ShipId, ShipSaveState>;
  governance: Map<ColonyId, GovernanceSave>;
  economy: EconomyCheckpoint | null; // Snapshot of economy state
  player: PlayerSave;
}

interface PlanetSave {
  seed: string;
  terraforming: TerraformingProgress;
  resources: ResourcePoolState;
  colonies: ColonyReference[]; // Just references, full state in cities/governance
  events: PlanetEventLog;
}

interface CitySave {
  cityId: CityId;
  buildings: BuildingSave[];
  characters: CharacterSaveState[];
  economy: CityEconomyCheckpoint;
  lastTick: Timestamp;
}

interface EconomyCheckpoint {
  timestamp: Timestamp;
  snapshots: Map<EntityId, EconomyStateSnapshot>;
  pendingTransactions: TransactionEntry[];
  eventLogIndex: number; // Position in the full event log
}
```

**Save file size:**

| Component | Size |
|-----------|------|
| Planet save (seed + state) | ~1–10 MB |
| City saves (500 cities × 2 MB) | ~1 GB |
| Character saves (50K × 1.5 KB) | ~75 MB |
| Ship saves (1K × 5 KB) | ~5 MB |
| Governance saves (10 colonies × 50 KB) | ~500 KB |
| Economy checkpoint | ~2 MB |
| Player save | ~5 KB |
| **Total (50K chars, 500 cities)** | **~1.1 GB** |
| **Total (5K chars, 50 cities)** | **~100 MB** |

**Load behavior:**
- Load the planet first (seed + state)
- Load cities on demand (streaming)
- Load characters for visible cities only
- Load ships for active colonies

**Pros:**
- Streaming support (load what you need, when you need it)
- Each scale is independently upgradable (version per scale)
- Partial saves are possible (save only modified scales)
- Clear separation between scales

**Cons:**
- Total save size is still large (~100 MB – 1 GB)
- Saving is slow (must write all scales)
- Loading is slow (must read all scales)
- Complex serialization (different formats per scale)
- Hard to implement delta saves (need to compare all scales)

#### Solution B: Delta Save

Save only the differences from the previous save:

```typescript
interface DeltaSave {
  version: number;
  parentSaveId: SaveId; // Which save this delta is based on
  timestamp: Timestamp;

  additions: {
    newBuildings: BuildingSave[];
    newCharacters: CharacterSaveState[];
    newShips: ShipSaveState[];
    newTransactions: TransactionEntry[];
  };

  modifications: {
    modifiedBuildings: Map<BuildingId, Partial<BuildingSave>>;
    modifiedCharacters: Map<CharacterId, Partial<CharacterSaveState>>;
    modifiedShips: Map<ShipId, Partial<ShipSaveState>>;
    modifiedTransactions: TransactionEntry[];
  };

  deletions: {
    removedBuildings: BuildingId[];
    removedCharacters: CharacterId[];
    removedShips: ShipId[];
  };
}
```

**Save file size:**

| Scenario | Delta Size |
|----------|-----------|
| Idle game (no activity) | ~10 KB (heartbeat only) |
| Normal play (100 transactions/hour) | ~100 KB per hour |
| Active play (1000 transactions/hour) | ~1 MB per hour |
| Major event (new city founded) | ~2 MB |

**Total after 1 hour of normal play:** ~100 KB  
**Total after 24 hours of normal play:** ~2.4 MB  
**Total after 30 days of normal play:** ~72 MB

**Load behavior:**
- Start with the base save (seed + initial state)
- Apply delta 1 (first hour)
- Apply delta 2 (second hour)
- ...
- Apply delta N (most recent)

This is **O(N)** where N = number of deltas. For 720 deltas (30 days × 24 hours), this means loading the base save and replaying 720 deltas.

**Pros:**
- Extremely compact save files (only changes are saved)
- Fast save operations (just diff against previous state)
- Natural support for replay/simulation (deltas are essentially a replay log)
- Easy to implement rollback (skip the last N deltas)

**Cons:**
- Load time grows with the number of deltas (O(N))
- Cannot seek to arbitrary points in time (must replay all deltas)
- Complex diffing logic (need to compare full state to find differences)
- Version migration is harder (need to apply version-specific diff transformers)
- Risk of corruption (one bad delta corrupts the entire chain)
- No parallelism in load (must replay in order)
- Diffing itself can be expensive (especially for large structures like economy state)

#### Solution C: Seed-Based Save — Recommended

Save the seed for all procedural content. Save only non-procedural state (colonies, characters, ships, economy snapshots). Regenerate procedural content on load:

```typescript
interface SeedBasedSave {
  version: number;
  metadata: SaveMetadata;

  // Procedural seeds (can regenerate everything)
  seeds: {
    planet: string;
    biome: string;
    resourceDistribution: string;
    colonyPlacement: string;
    cityLayout: string;
    characterNames: string;
    buildingVariants: string;
  };

  // Non-procedural state (actual game state)
  planets: Map<PlanetId, PlanetGameState>;
  cities: Map<CityId, CityGameState>;
  characters: Map<CharacterId, CharacterSaveState>;
  ships: Map<ShipId, ShipSaveState>;
  economy: EconomySnapshot;
  governance: Map<ColonyId, GovernanceState>;
  player: PlayerSave;

  // Checkpoint (for fast load from specific point)
  checkpoint?: SaveCheckpoint;
}

interface PlanetGameState {
  terraformingProgress: TerraformingProgress;
  resourcePool: ResourcePoolState;
  colonies: ColonyReference[];
  events: PlanetEventLog;
}
```

**Save file size:**

| Component | Size |
|-----------|------|
| Seeds (7 seeds × 32 bytes each) | ~224 bytes |
| Planet game state | ~500 KB |
| City game state (500 cities × 2 MB) | ~1 GB |
| Character saves (50K × 1.5 KB) | ~75 MB |
| Ship saves (1K × 5 KB) | ~5 MB |
| Economy snapshot (compressed) | ~1 MB |
| Governance state | ~500 KB |
| Player save | ~5 KB |
| **Total (50K chars, 500 cities)** | **~1.1 GB** |
| **Total (5K chars, 50 cities)** | **~50 MB** |
| **Total (500 chars, 5 cities, 1 planet)** | **~5 MB** |

**Note:** Procedural data (biome maps, resource distributions) is NOT saved. It's regenerated from seeds on load. This eliminates the terabytes of procedural data from the save file.

**Load behavior:**
1. Load the seed-based save file (~5–10 MB for a small save).
2. Regenerate planet data from seeds (biome, resources, terrain) — takes 1–10 seconds depending on planet size.
3. Load planet game state (terraforming, resources, colonies) — fast.
4. Load city game state on demand (streaming).
5. Load character state on demand (visible area only).

**Compression:** All save data should be compressed with a fast algorithm (LZ4, Zstd). Typical compression ratio: 3–5× for game save data (character data is highly compressible due to repeated patterns).

**After compression:**

| Scenario | Compressed Size |
|----------|----------------|
| 500 chars, 5 cities, 1 planet | ~1–2 MB |
| 5K chars, 50 cities, 1 planet | ~10–20 MB |
| 50K chars, 500 cities, 1 planet | ~50–100 MB |
| 50K chars, 500 cities, 10 planets | ~200–500 MB |

**Pros:**
- No terabytes of procedural data in saves
- Seed regeneration is version-resilient (same seed → same world)
- Fast save (no regeneration needed — just serialize state)
- Compressed size is reasonable (10–100 MB typical)
- Easy to implement checkpoints (save a snapshot at specific points)
- Supports streaming (load city by city, character by character)

**Cons:**
- Seed regeneration takes time (1–10 seconds per planet)
- Non-deterministic events are lost (if a random event changed something, it's not recoverable from the seed)
- Still requires saving full city state (buildings, characters) — cannot be compressed further without losing fidelity
- Version migration is still needed (if character data structure changes, old saves must be migrated)

### 4.4 Versioning Strategy

```typescript
interface SaveVersion {
  major: number; // Breaking changes (requires migration or refuse to load)
  minor: number; // Non-breaking changes (can auto-migrate)
  patch: number; // Bug fixes (same format)
  engineVersion: string; // Minimum engine version required
}

// Migration system
interface SaveMigration {
  fromVersion: SaveVersion;
  toVersion: SaveVersion;
  transform: (data: unknown) => unknown; // Transform function
}
```

**Migration strategy:**
- Major version changes: Full data migration (requires rewriting the save format). Old save files can be preserved and migrated on-the-fly (with a progress indicator).
- Minor version changes: Incremental migration (field additions/removals). Old save files auto-migrate.
- Patch version changes: No migration needed (format is identical).

**Serialization format:** Use a structured format (Protocol Buffers, MessagePack, or JSON with schema) that supports versioning and migration.

---

## 5. Deterministic Simulation at Multiple Scales

### 5.1 The Problem

The game claims to be deterministic (seeded). But deterministic simulation across heterogeneous platforms (different browsers, GPUs, OSes) is notoriously difficult. The problem manifests at three levels:

1. **Floating point non-determinism**: Different CPUs produce slightly different results for the same floating-point operations (due to FPU precision, instruction ordering, vectorization).
2. **GPU non-determinism**: Different GPU architectures (NVIDIA, AMD, Intel, Apple Silicon) and different driver implementations produce different results for floating-point shaders.
3. **Frame rate variation**: The simulation must produce the same result regardless of how fast or slow the frames are rendered.

#### 5.1.1 WebGL Implementations

The browser landscape is particularly challenging:

| Browser | Platform | GPU Backend | Floating Point Behavior |
|---------|----------|-------------|----------------------|
| Chrome | Windows | ANGLE (D3D11) | Windows-specific FP behavior |
| Chrome | Linux | ANGLE (OpenGL/Vulkan) | Linux-specific FP behavior |
| Chrome | macOS | ANGLE (Metal) | macOS-specific FP behavior |
| Firefox | Windows | DirectX/OpenGL | Mozilla-specific FP behavior |
| Firefox | Linux | OpenGL/Vulkan | Mozilla-specific FP behavior |
| Firefox | macOS | Metal | Mozilla-specific FP behavior |
| Safari | macOS | Metal (native) | Apple-specific FP behavior |
| Safari | iOS | Metal (native) | Apple-specific FP behavior |

Each combination can produce different floating-point results due to:
- **FMA (fused multiply-add)**: Some GPUs/CPU have hardware FMA, others don't. F(x*y + z) vs (x*y) + z can differ in the last bit.
- **Vectorization**: SIMD instructions (SSE, AVX, NEON, AltiVec) may operate on floats differently.
- **Instruction reordering**: Compilers may reorder floating-point operations for performance (which breaks determinism).
- **Precision**: Some GPUs use half-precision (fp16) for intermediate results; others use full float32.

### 5.2 Detailed Problem Analysis

#### 5.2.1 Fixed-Point Arithmetic

Using fixed-point (integer) arithmetic guarantees determinism because integers are always exact:

```typescript
// Instead of:
let populationGrowth = population * growthRate * timeDelta;
// Use:
const FIXED_POINT_SCALE = 10000;
const growthRateFixed = Math.round(growthRate * FIXED_POINT_SCALE); // 0.025 → 250
const populationGrowthFixed = Math.round(population * growthRateFixed) / FIXED_POINT_SCALE;
// Always produces the same result regardless of platform
```

**Trade-offs:**

| Aspect | Floating Point | Fixed Point |
|--------|---------------|-------------|
| Determinism | No (platform-dependent) | Yes (platform-independent) |
| Performance | Hardware-accelerated (FPUs) | Software (integer math, usually fast) |
| Precision | ~7 decimal digits (float32) | Depends on scale (10,000 scale → 4 digits) |
| Overflow | Rare (very large/small numbers) | Common (fixed range) |
| Complexity | Low (native math) | Medium (manual scaling) |
| GPU compatibility | Native | Requires software emulation or integer-only shaders |

**Fixed-point precision example:**
With a scale of 10,000:
- Values from -2,147,483.648 to +2,147,483.647 (int32)
- Precision: 0.0001 (at scale 10,000)
- Can represent: 1 → 1.0000, 100 → 100.0000, 0.5 → 0.5000, 0.0001 → 0.0001

**Precision requirements by simulation layer:**

| Layer | Required Precision | Suggested Scale |
|-------|-------------------|-----------------|
| Character position | ~0.01 m | 10,000 (0.0001 precision) |
| Character velocity | ~0.1 m/s | 1,000 (0.001 precision) |
| Building production | ~0.01 units | 10,000 (0.0001 precision) |
| Economy (money) | ~0.01 credits | 10,000 (0.0001 precision) |
| Planet temperature | ~0.1 °C | 100 (0.01 precision) |
| Planet terraforming | ~0.001 (normalized) | 1,000,000 (need int64) |
| Orbital mechanics | ~0.001 km/s | 100,000 (need int64) |

**Note:** Orbital mechanics and terraforming require int64 (64-bit integers) because of their precision requirements and value ranges. JavaScript `BigInt` can handle this, but it's ~10× slower than regular numbers.

#### 5.2.2 Deterministic Floating Point

Using a library that guarantees deterministic floating-point behavior:

```typescript
// Example libraries (hypothetical, need to verify):
// - fp16: Half-precision floats (reduced precision but consistent)
// - Qoob: Quality-of-order-independent floats
// - deterministic-float: IEEE 754-compliant cross-platform floats

import { deterministicFloat, deterministicAdd, deterministicMul } from 'deterministic-float';

// Always produces the same result:
const result = deterministicAdd(deterministicMul(a, b), c);
```

**Trade-offs:**

| Aspect | Native Float | Deterministic Float Library |
|--------|-------------|---------------------------|
| Determinism | No | Yes (guaranteed) |
| Performance | Hardware (fast) | Software (2–10× slower) |
| Precision | float32 (7 digits) | float32 (7 digits, but order-independent) |
| Complexity | Low | High (must use library everywhere) |
| Ecosystem | Native | Limited |

**Approach:** Replace all floating-point operations with deterministic equivalents. This includes:
- Basic arithmetic (+, -, *, /)
- Trig functions (sin, cos, atan2)
- Vector operations (dot, cross, normalize, lerp)
- Matrix operations (multiply, transform)
- Random number generation (deterministic PRNG)

#### 5.2.3 Tick-Based Simulation (Fixed Timestep)

The simulation runs at a fixed tick rate, independent of frame rate:

```typescript
class SimulationEngine {
  private tickRate: number = 60; // 60 ticks per second
  private tickInterval: number = 1000 / 60; // ~16.67 ms per tick
  private accumulator: number = 0;
  private lastFrameTime: number = 0;
  private fixedState: SimulationState; // Deterministic state (used for replay)
  private interpolatedState: SimulationState; // State for rendering (interpolated)

  gameLoop(currentTime: number): void {
    const frameTime = this.lastFrameTime ? (currentTime - this.lastFrameTime) : this.tickInterval;
    this.lastFrameTime = currentTime;
    this.accumulator += frameTime;

    // Run fixed-tick simulation
    while (this.accumulator >= this.tickInterval) {
      this.tick(); // Deterministic simulation step
      this.accumulator -= this.tickInterval;
    }

    // Render with interpolation (between last tick and next tick)
    const interpolationAlpha = this.accumulator / this.tickInterval;
    this.render(interpolationAlpha);
  }

  tick(): void {
    // Deterministic simulation
    this.fixedState = this.deterministicStep(this.fixedState);
  }
}
```

**Tick rate considerations:**

| Tick Rate | Tick Interval | Suitable For | Computational Cost (per tick) |
|-----------|--------------|--------------|------------------------------|
| 10 Hz | 100 ms | Economy, governance | Low |
| 30 Hz | 33 ms | Character state (low-priority) | Medium |
| 60 Hz | 16.67 ms | Character state (main), city simulation | Medium |
| 120 Hz | 8.33 ms | High-frequency interactions | High |

**Recommended tick rates:**

| Layer | Tick Rate | Reason |
|-------|-----------|--------|
| Economy (building) | 0.001 Hz (1 tick per 1000 s) | Very slow changes |
| Economy (city) | 1 Hz | Medium-speed economic changes |
| Economy (colony) | 0.1 Hz | Governance decisions |
| Character movement (room) | 30–60 Hz | Smooth movement |
| Character movement (space) | 10–30 Hz | Orbital mechanics are slower |
| Rendering | Variable (target 60 FPS) | Frame rate independent |
| Input handling | Variable (on event) | Event-driven |

#### 5.2.4 Network Latency (Server Tick vs Client Tick)

If the simulation is networked, the server and client must stay synchronized:

```
Server:  tick(0), tick(1), tick(2), ...  (60 ticks/sec)
Client:  tick(0)  ...  tick(2)  ...  tick(N)  ...
                    ↑
               Last known server state
               (delayed by network latency, e.g., 50ms = 3 ticks)

Client predicts ahead:
Client:  tick(0)  ...  tick(2)  [tick(3)] [tick(4)] [tick(5)]
                                    ↑         ↑         ↑
                              Server: tick(3) tick(4) tick(5)

If prediction diverges from server state: RECONCILE
  - Roll back to last known server state
  - Re-apply client input
  - Continue
```

**Latency handling:**
- Server ticks at 60 Hz (fixed, deterministic).
- Client ticks at 60 Hz but is always behind the server by the network latency (e.g., 3 ticks at 50ms).
- Client runs a **prediction buffer**: it simulates ahead of the server state using local input.
- When the server state arrives, the client reconciles: roll back prediction, apply server state, re-apply buffered client input.
- This is the same model used in multiplayer games (Quake, Counter-Strike).

### 5.3 Proposed Solutions — Deep Analysis

#### Solution A: Fixed-Point Simulation (Recommended for Critical Path)

All critical simulation math uses fixed-point (integer) arithmetic. Rendering uses floating-point.

```typescript
// Fixed-point number type
class FixedPoint {
  private value: bigint; // int64 internally
  private static scale = BigInt(10000);

  static fromFloat(f: number): FixedPoint {
    return new FixedPoint(BigInt(Math.round(f * 10000)));
  }

  static fromInt(i: number): FixedPoint {
    return new FixedPoint(BigInt(i * 10000));
  }

  add(other: FixedPoint): FixedPoint {
    return new FixedPoint(this.value + other.value);
  }

  mul(other: FixedPoint): FixedPoint {
    return new FixedPoint((this.value * other.value) / FixedPoint.scale);
  }

  toFloat(): number {
    return Number(this.value) / 10000;
  }
}
```

**Performance:**
- int64 (BigInt) operations in JavaScript: ~50–200 ns per operation (depends on V8 version)
- Compared to float32 (native): ~1–10 ns per operation
- **Overhead:** 5–50× slower than native floats

**Per-tick cost:**
- 50,000 characters × 10 fixed-point operations/tick × 100 ns = **50 ms/tick**
- 500 cities × 50 fixed-point operations/tick × 100 ns = **2.5 ms/tick**
- Total simulation: ~55 ms/tick at 60 Hz → **3.3 seconds per second of real time** (5.3× overhead)

**Mitigation:**
- Use int32 (not int64) for most operations (scale = 10,000, range = ±214,748)
- Reserve int64 only for high-precision operations (orbital mechanics, terraforming)
- Batch fixed-point operations (process multiple characters in parallel using typed arrays)
- Use Web Workers for fixed-point simulation (offload from main thread)

#### Solution B: Deterministic Floating Point

Use a library that guarantees deterministic float behavior.

**Performance:**
- Each operation wrapped in a function call: ~50–200 ns (same as BigInt)
- No precision loss (still uses float32)
- No range limitations (unlike fixed-point)
- Can use SIMD if the library supports it

**Per-tick cost:** Same as Solution A (~50 ms/tick for characters).

**Caveat:** Must find a library that actually guarantees determinism across all target browsers/GPUs. This is a non-trivial research problem. Many "deterministic float" libraries only guarantee determinism on a single platform.

#### Solution C: Tick-Based Simulation (Non-Negotiable)

Regardless of fixed-point or deterministic float, the simulation **must** run on a fixed timestep. This is the only way to guarantee frame-rate independence:

```
Real time:  0ms  10ms  20ms  30ms  40ms  50ms  60ms  70ms  80ms  90ms  100ms
Frame:     [f1]  [f2]  [f3]  [f4]  [f5]  [f6]  [f7]  [f8]  [f9]  [f10] [f11]
Tick:               [t1]           [t2]                    [t3]

Frame 1 (0ms): No tick (accumulator = 0)
Frame 2 (10ms): No tick (accumulator = 10)
Frame 3 (20ms): tick(1) fires, accumulator = 0
Frame 4 (30ms): No tick (accumulator = 10)
Frame 5 (40ms): tick(2) fires, accumulator = 0
...
```

If the frame rate drops (e.g., 15 FPS instead of 60 FPS):
- Each frame accumulates more time (4× the tick interval).
- The simulation runs 4× more ticks per frame (catching up).
- The simulation state is still deterministic — it's the same state regardless of frame rate.

If the frame rate is very low (e.g., 5 FPS):
- Each frame accumulates 5× the tick interval.
- The simulation runs 5× more ticks per frame.
- **Risk:** If the accumulator exceeds a threshold (e.g., 500ms), the simulation may fall behind and need to skip frames or reduce simulation depth.

**Recommended safeguard:**

```typescript
const MAX_ACCUMULATOR = 500; // ms — if we're 500ms behind, cap the simulation

if (this.accumulator > MAX_ACCUMULATOR) {
  this.accumulator = MAX_ACCUMULATOR;
  this.warn('Simulation falling behind — capping accumulator');
}
```

### 5.4 Recommendation

**A combination of all three solutions is recommended:**

1. **Fixed-point arithmetic** for critical simulation math (character movement, economy, city simulation). This guarantees deterministic results across all platforms.
2. **Deterministic floating point** for non-critical simulation math (rendering, camera, UI). These don't need to be perfectly deterministic, just consistent enough to look correct.
3. **Tick-based simulation** as the engine architecture. This guarantees frame-rate independence regardless of whether fixed-point or deterministic float is used.

**Priority order for determinism:**
1. **Economy** (must be 100% deterministic — financial state must be consistent across saves/reloads)
2. **Character state** (must be deterministic — position, inventory, relationships)
3. **City simulation** (should be deterministic — minor deviations are acceptable)
4. **Planet generation** (must be deterministic — seeded, but rendering can vary)
5. **Rendering** (best-effort — small visual differences are acceptable)

### 5.5 Browser/GPU Determinism Matrix

| Scenario | Solution A (Fixed-Point) | Solution B (Det. Float) | Solution C (Tick-Based) |
|----------|-------------------------|------------------------|------------------------|
| Chrome on Windows | ✅ Deterministic | ✅ Deterministic | ✅ Deterministic |
| Firefox on Linux | ✅ Deterministic | ✅ Deterministic | ✅ Deterministic |
| Safari on macOS | ✅ Deterministic | ✅ Deterministic | ✅ Deterministic |
| Chrome on Android | ✅ Deterministic | ⚠️ May vary (GPU) | ✅ Deterministic |
| Safari on iOS | ✅ Deterministic | ⚠️ May vary (GPU) | ✅ Deterministic |
| WebGL on different GPUs | ⚠️ BigInt overhead high | ❌ GPU floats may vary | ⚠️ Depends on A/B |

---

## 6. Character State at Multiple Scales

### 6.1 The Problem

A single character exists at multiple scales simultaneously:

```
Character "Alice":
  - Room scale: Walking from bedroom to kitchen (nav mesh pathfinding)
  - City scale: Walking from house to workplace (road graph pathfinding)
  - Planet scale: Flying from planet A to planet B (geodesic pathfinding)
  - Space scale: Piloting spaceship through orbit (orbital mechanics)
  - Economy scale: Producing goods at workplace (building economy tick)
  - Social scale: Working with other characters (relationship state)
  - Governance scale: Voting on colony policies (colony satisfaction)
```

The character's state must be consistent across all these scales. If Alice is piloting a spaceship (space scale), her room-scale state (position in bedroom) is irrelevant but still exists (she has an idle room-state). If she lands and exits the ship, her space-scale state (orbit position) becomes irrelevant but must be preserved.

### 6.2 Detailed Problem Analysis

#### 6.2.1 Scale-Specific State

Each scale has its own state subset:

```typescript
interface CharacterState {
  // Universal (all scales)
  id: CharacterId;
  name: string;
  age: number;
  skills: CharacterSkills;
  health: HealthState;
  inventory: Item[];
  economy: CharacterEconomy;
  relationships: Relationship[];

  // Scale-specific
  room?: RoomScaleState;
  city?: CityScaleState;
  planet?: PlanetScaleState;
  space?: SpaceScaleState;
  economy?: EconomyScaleState;
  social?: SocialScaleState;
  governance?: GovernanceScaleState;
}

interface RoomScaleState {
  scale: 'room';
  position: Vector3; // Position in room
  velocity: Vector3;
  navMesh: NavMeshRef;
  currentPolygon: PolygonId;
  nextWaypoint: Vector3;
  activity: 'idle' | 'walking' | 'interacting' | 'working';
  interactedObject?: ObjectId;
}

interface CityScaleState {
  scale: 'city';
  position: Vector3; // City coordinates
  velocity: Vector3;
  roadGraph: RoadGraphRef;
  currentNode: RoadNodeId;
  nextNodeId: RoadNodeId;
  activity: 'walking' | 'driving' | 'waiting';
  destination?: CityDestination;
  vehicle?: VehicleId;
}

interface PlanetScaleState {
  scale: 'planet';
  position: SphericalPosition; // Latitude, longitude, altitude
  velocity: Vector3; // In planet-relative coordinates
  activity: 'flying' | 'landed' | 'orbiting';
  vehicle?: VehicleId;
  destination?: PlanetDestination;
}

interface SpaceScaleState {
  scale: 'space';
  position: Vector3; // In solar system coordinates
  velocity: Vector3;
  currentTransfer: OrbitalTransfer | null;
  activity: 'piloting' | 'docked' | 'in-transit' | 'orbiting';
  shipId: ShipId;
  destination?: PlanetDestination;
  fuel: number;
}

interface EconomyScaleState {
  scale: 'economy';
  employed: boolean;
  employer?: BuildingId;
  currentTask?: TaskId;
  productivity: number; // 0.0 – 1.0 (affected by health, skills, morale)
  income: number; // Per tick
}

interface SocialScaleState {
  scale: 'social';
  mood: MoodState;
  stress: number; // 0.0 – 1.0
  relationships: Map<CharacterId, Relationship>;
  socialActivity: 'isolated' | 'talking' | 'working_together' | 'celebrating';
}

interface GovernanceScaleState {
  scale: 'governance';
  satisfaction: number; // 0.0 – 1.0 (colony satisfaction contributed by this character)
  politicalView: PoliticalView;
  votingBehavior: VotingBehavior;
  influence: number; // Social/political influence (0.0 – 1.0)
}
```

#### 6.2.2 State Transitions

A character transitions between states when:

1. **Scale transitions:** Walking → Flying → Piloting → Docked → Walking
2. **Activity transitions:** Idle → Walking → Working → Idle
3. **Economy transitions:** Unemployed → Employed → Unemployed → Self-Employed
4. **Social transitions:** Isolated → Talking → Celebrating → Isolated

The most complex transitions involve **scale transitions** combined with **activity transitions**:

```
Walking (room, building A) →
  Walking (city, road segment) →
  Flying (planet, air vehicle) →
  Piloting (space, spaceship) →
  Docked (space, at planet B) →
  Walking (planet, surface) →
  Walking (city, road segment) →
  Walking (room, building B)
```

This is a **full journey** with 7 state transitions across 4 scales. Each transition must:
1. Save the current state (for undo/restore purposes).
2. Update the current scale's position to the transition point.
3. Transition the character's active state to the new scale's mode.
4. Clear inactive scale states (room-scale nav mesh is cleared when on space scale).
5. Update the economy state (e.g., salary stops while in transit).
6. Update the social state (e.g., mood changes during long journeys).

#### 6.2.3 Ship-as-Sub-City Problem

When a character pilots a ship, the ship is a **sub-city**:

```
Ship State:
  ├── Characters (crew): Each character has ship-scale state
  ├── Rooms (ship sections): Each room has room-scale state
  ├── Economy: Ship economy (food, power, propellant)
  ├── Mission: Current mission objectives
  └── Docked at: Planet or space station reference

Character State (while piloting):
  ├── SpaceScaleState: Position, velocity, transfer
  ├── RoomScaleState: INACTIVE (preserved, not ticked)
  ├── CityScaleState: INACTIVE (preserved, not ticked)
  ├── PlanetScaleState: INACTIVE (preserved, not ticked)
  ├── EconomyScaleState: Producing (ship economy)
  ├── SocialScaleState: Socializing (with other crew)
  └── GovernanceScaleState: Affected by ship governance
```

**Key insight:** The ship's economy runs independently of the planet's economy. The ship's food production feeds the crew, but doesn't affect the planet's food pool (unless the ship is docked and selling food). The ship's power consumption is separate from the planet's power grid.

This creates a **hierarchical economy** where the ship is a sub-economy within the colony's economy.

### 6.3 Proposed Solutions — Deep Analysis

#### Solution A: Unified Character State Machine

One monolithic state machine with states for every possible scale + activity combination:

```typescript
interface CharacterStateMachine {
  currentState: CharacterState;

  // One huge state machine
  transitions: Map<CharacterState, TransitionRule[]>;
}

// State space:
// Room: 5 activities × 1 nav mesh = 5 states
// City: 3 activities × 1 road graph = 3 states
// Planet: 3 activities × 1 planet surface = 3 states
// Space: 4 activities × 1 solar system = 4 states
// Economy: 4 employment states
// Social: 4 social activities
// Governance: 3 political states

// Total state space: 5 × 3 × 3 × 4 × 4 × 4 × 3 = 2,880 states
// Transitions: ~15,000 (each state has ~5–10 possible transitions)
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| State machine (full) | ~2.5 MB (2,880 states × ~900 bytes per state) |
| Transition rules | ~1 MB (15,000 transitions × ~70 bytes per rule) |
| Character state | ~50 KB per character |

**Total for 50,000 characters:** ~2.5 GB (state machine is shared) + 2.5 GB (per-character state) = **~5 GB**

**State transition cost:** O(1) — just look up the current state and find the matching transition.

**Pros:**
- Simple to reason about (one state machine)
- Easy to enumerate all possible states and transitions
- No ambiguity (each character is in exactly one state)
- Easy to serialize (just save the current state)

**Cons:**
- State explosion (2,880 states for just the scale/combination states)
- Hard to add new scales (must update the entire state machine)
- Hard to test (must test every possible transition)
- State machine becomes a maintenance burden
- The full state machine is large (2.5 MB for the structure alone)

#### Solution B: Scale-Specific State Machines

Each scale has its own state machine. Transitions between state machines happen at scale boundaries:

```typescript
class CharacterStateEngine {
  private roomStateMachine: StateMachine<RoomState>;
  private cityStateMachine: StateMachine<CityState>;
  private planetStateMachine: StateMachine<PlanetState>;
  private spaceStateMachine: StateMachine<SpaceState>;
  private economyStateMachine: StateMachine<EconomyState>;
  private socialStateMachine: StateMachine<SocialState>;
  private governanceStateMachine: StateMachine<GovernanceState>;

  // Active state machine (the one that's currently "in control")
  private activeScale: Scale;

  // Each scale machine only tracks states for its scale
  // Room: 5 states (idle, walking, interacting, working, sleeping)
  // City: 3 states (walking, driving, waiting)
  // Planet: 3 states (flying, landed, orbiting)
  // Space: 4 states (piloting, docked, in-transit, orbiting)
  // Economy: 4 states (unemployed, employed, self-employed, retired)
  // Social: 4 states (isolated, talking, working together, celebrating)
  // Governance: 3 states (passive, engaged, leading)

  // Total: 5 + 3 + 3 + 4 + 4 + 4 + 3 = 26 states (vs 2,880 in Solution A)

  tick(): void {
    // Tick only the active scale's state machine
    const activeMachine = this.getScaleMachine(this.activeScale);
    activeMachine.tick();

    // Check if a scale transition is needed
    const newScale = this.checkForScaleTransition();
    if (newScale !== this.activeScale) {
      this.transitionScale(newScale);
    }
  }

  transitionScale(from: Scale, to: Scale): void {
    // Save current scale state
    this.saveScaleState(this.activeScale);
    // Restore target scale state
    this.restoreScaleState(to);
    // Activate target scale
    this.activeScale = to;
    // Update cross-scale state (economy, social, governance)
    this.updateCrossScaleState();
  }
}
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| State machines (7 machines, total ~26 states) | ~50 KB (shared) |
| Transition rules (between scales: 26 transitions × 10 options = 260 rules) | ~20 KB (shared) |
| Per-character state (current state + saved scale states) | ~50 KB + 20 KB (saved) = ~70 KB per character |

**Total for 50,000 characters:** ~50 KB (shared) + 20 KB (shared) + 3.5 MB (per-character) = **~3.6 MB**

**Compared to Solution A (5 GB):** **~1,400× more memory efficient.**

**State transition cost:** O(1) for intra-scale, O(N) for inter-scale (where N = number of cross-scale state updates, typically 3–5).

**Pros:**
- Minimal state explosion (26 states vs 2,880)
- Scales are independent (add/remove scales without touching others)
- Easy to serialize (just save the active scale state + any saved scale states)
- Easy to reason about (each scale machine is small and focused)
- Memory efficient (small state machines + per-character state)

**Cons:**
- Scale transitions are explicit (must handle each transition case)
- Cross-scale state updates (economy, social, governance) must be managed manually
- Hard to implement "multi-scale" activities (e.g., talking on the phone while flying a spaceship)
- Need to handle edge cases (what if a scale transition is interrupted mid-way?)

#### Solution C: Character Instance per Scale

One character object per scale. They reference the same player:

```typescript
class CharacterEngine {
  private playerRef: PlayerRef;
  private roomCharacter: Character; // Character at room scale
  private cityCharacter: Character; // Character at city scale
  private planetCharacter: Character; // Character at planet scale
  private spaceCharacter: Character; // Character at space scale
}

class Character {
  id: CharacterId; // Same ID across all scales
  scale: Scale;
  state: CharacterState; // Scale-appropriate state
  engine: CharacterEngine; // Reference back to the engine
}

// When a scale transition happens:
// 1. Save the current scale's state
// 2. Activate the target scale's character
// 3. The target scale's character state is restored from saved state

// Character at room scale:
roomCharacter.state = { scale: 'room', position: Vector3, navMesh: ..., activity: 'walking' }

// Character at space scale:
spaceCharacter.state = { scale: 'space', position: Vector3, velocity: Vector3, activity: 'piloting' }
```

**Memory footprint:**

| Component | Size |
|-----------|------|
| Character instance (per scale) | ~50 KB per scale |
| Character engine (shared) | ~100 bytes |
| Saved state (per scale) | ~50 KB per scale |

**Total per character (7 scales × 50 KB saved state + 50 KB active state + 100 bytes engine):** ~400.1 KB per character.

**Total for 50,000 characters:** ~20 GB (50,000 × 400 KB).

**State transition cost:** O(N) where N = number of scale state copies. For a full journey: ~7 scale state copies = 7 × 50 KB = 350 KB copied per transition.

**Pros:**
- Clean separation — each scale's character is independent
- Easy to debug (each scale's state is clearly separated)
- Easy to serialize (just serialize the active character state)
- Each scale can have different update rates

**Cons:**
- **Memory is prohibitive** (20 GB for 50K characters) — this is 7× more than Solution B
- State synchronization between scales is manual (must copy state on transition)
- Redundant data (some state is the same across scales — name, age, skills, inventory)
- Difficult to implement cross-scale interactions (can the room-scale character interact with the space-scale character?)
- Each scale has a full character object (redundant)

### 6.4 Recommendation: Solution B (Scale-Specific State Machines) — With Hybrid Enhancement

**Solution B** (scale-specific state machines) is the clear winner for memory efficiency and maintainability. However, it can be enhanced with a **hybrid state** approach:

```typescript
class CharacterStateEngine {
  // Core state (shared across all scales)
  private coreState: CoreCharacterState;

  // Scale-specific state machines (one per scale)
  private scaleMachines: Map<Scale, StateMachine<unknown>>;

  // Current active scale
  private activeScale: Scale;

  // Saved states (for scale transitions)
  private savedStates: Map<Scale, CharacterState>;

  tick(): void {
    // Tick the active scale's state machine
    const machine = this.scaleMachines.get(this.activeScale);
    machine?.tick();

    // Tick cross-scale state (always active)
    this.coreState.economy.tick();
    this.coreState.social.tick();
    this.coreState.governance.tick();

    // Check for scale transitions
    this.checkForScaleTransition();
  }

  transitionScale(to: Scale): void {
    // 1. Save active scale state
    this.savedStates.set(this.activeScale, this.getCurrentState());

    // 2. Restore target scale state (if exists)
    this.restoreState(to);

    // 3. Update cross-scale state based on the new scale
    this.updateCrossScaleState();

    // 4. Activate target scale
    this.activeScale = to;
  }
}

interface CoreCharacterState {
  id: CharacterId;
  name: string;
  age: number;
  skills: CharacterSkills;
  health: HealthState;
  inventory: Item[];
  economy: CharacterEconomy;
  social: SocialState;
  governance: GovernanceState;
  flags: CharacterFlags;
}
```

**Enhanced memory footprint:**

| Component | Size |
|-----------|------|
| Core state (shared) | ~20 KB per character |
| Scale machines (7, shared) | ~50 KB total |
| Transition rules (shared) | ~20 KB total |
| Saved scale states (up to 7) | ~50 KB × 7 = ~350 KB per character (max) |
| Current scale state | ~50 KB per character |
| **Total per character** | **~100–400 KB** (depending on active scales) |
| **Total for 50K characters** | **~5–20 MB** (with pruning of saved states) |

**Key optimization:** Prune saved scale states that haven't been active in a long time (e.g., > 1 hour). This reduces the worst case from 350 KB to ~50 KB per character (only the most recently active scale is saved).

**Final memory estimate (with pruning):**

| Component | Size (per character) | Size (50K characters) |
|-----------|---------------------|----------------------|
| Core state | ~20 KB | 1 GB |
| Current scale state | ~20 KB | 1 GB |
| Pruned saved states | ~5 KB | 250 MB |
| State machines (shared) | ~4 bytes (pointer) | 200 KB |
| **Total** | **~45 KB** | **~2.25 GB** |

---

## 7. Economy Tick Rate and Performance

### 7.1 The Problem

The economic simulation has the following scale:

| Layer | Tick Rate | Entity Count | Total Ticks/Second |
|-------|-----------|-------------|-------------------|
| Building economy | 0.001 Hz | 50,000 buildings | 50 ticks/second |
| City economy | 1 Hz | 500 cities | 500 ticks/second |
| Trade economy | 0.01 Hz | 100 trade routes | 1 tick/second |
| Colony economy | 0.1 Hz | 10 colonies | 1 tick/second |
| Planet economy | 0.0001 Hz | 1 planet | 0.0001 tick/second |

**Total simulation workload:** 551.0001 ticks/second.

Each tick involves processing all entities at that layer. The computational cost varies by layer:

| Layer | Work per Entity | Work per Tick | Work per Second |
|-------|----------------|--------------|----------------|
| Building | ~100 ops | 50 × 100 = 5,000 ops | 50 ticks × 5,000 = 250,000 ops |
| City | ~5,000 ops | 5,000 ops | 500 ticks × 5,000 = 2,500,000 ops |
| Trade | ~1,000 ops | 1,000 ops | 1 tick × 1,000 = 1,000 ops |
| Colony | ~10,000 ops | 10,000 ops | 1 tick × 10,000 = 10,000 ops |
| **Total** | | | **~2,761,000 ops/second** |

This is a **rough estimate**. The actual number of operations per tick depends on:
- The number of active entities (buildings that are producing/consuming)
- The complexity of each entity's economy (simple: produce/consume; complex: multi-resource trade)
- The number of cross-layer interactions (building → city → colony → trade)

### 7.2 Detailed Problem Analysis

#### 7.2.1 The 20-Step Co-Simulation Loop

The city spec mentions a 20-step co-simulation loop at 1 Hz. This means each city tick processes 20 sub-steps:

```
City Tick (1 Hz):
  Step 1: Process building-level production (aggregates from buildings)
  Step 2: Process building-level consumption
  Step 3: Calculate city-level resource demand
  Step 4: Calculate city-level resource supply
  Step 5: Balance demand/supply (shortage/surplus)
  Step 6: Calculate city treasury income (taxes, fees)
  Step 7: Calculate city treasury expenses (maintenance, services)
  Step 8: Update city budget
  Step 9: Update RCI demand
  Step 10: Process special events (bonuses, disasters)
  Step 11: Process character-level employment
  Step 12: Process character-level consumption
  Step 13: Process character-level income
  Step 14: Calculate city happiness metrics
  Step 15: Process building maintenance (decay)
  Step 16: Process building upgrades (if affordable)
  Step 17: Process building demolitions (if unaffordable)
  Step 18: Send aggregated state to colony economy
  Step 19: Process inter-city trade settlement
  Step 20: Save tick checkpoint (for rollback/debug)
```

**Cost per city tick (20 steps × 5,000 city entities):** ~100,000 ops per tick.
**Cost for 500 cities at 1 Hz:** 500 × 100,000 = 50,000,000 ops/second = **50 million ops/second**.

Wait — this doesn't match the earlier estimate. Let me recalculate:

The 20-step loop is per city, and each step processes the city's economy. If the city has 500 buildings (50K / 100), then each step processes 500 building states:

```
Step 1 (building production): 500 buildings × 100 ops = 50,000 ops
Step 2 (building consumption): 500 buildings × 100 ops = 50,000 ops
...
Total per step: ~50,000 ops
Total per tick (20 steps): 20 × 50,000 = 1,000,000 ops per city tick
Total for 500 cities at 1 Hz: 500 × 1,000,000 = 500,000,000 ops/second
```

That's **500 million operations per second** — roughly the equivalent of a modern CPU doing ~100M–500M instructions per second on a single core (assuming each "op" is ~1–5 CPU instructions).

This is already at the limit of what a single JavaScript thread can handle in 1 second (assuming 100M ops/sec for JS). At 60 FPS (16.67 ms per frame), the simulation would consume ~8.3 ms per frame just for city economy ticks — leaving ~8.3 ms for rendering, character updates, input handling, and everything else.

#### 7.2.2 Scaling to Full Solar System

If we scale up to 10 planets with colonies:

| Layer | Tick Rate | Entity Count (×10) | Total Ticks/Second | Ops/Second (estimated) |
|-------|-----------|-------------------|-------------------|----------------------|
| Building economy | 0.001 Hz | 500,000 buildings | 500 ticks/sec | 2.5 million ops |
| City economy | 1 Hz | 5,000 cities | 5,000 ticks/sec | 5 billion ops |
| Trade economy | 0.01 Hz | 1,000 trade routes | 10 ticks/sec | 10,000 ops |
| Colony economy | 0.1 Hz | 100 colonies | 10 ticks/sec | 100,000 ops |
| Planet economy | 0.0001 Hz | 10 planets | 0.001 tick/sec | Negligible |
| **Total** | | | | **~5 billion ops/sec** |

**5 billion operations per second.** On a modern CPU (3–4 GHz), this is 1.25–1.67 seconds of compute per second of simulation time. This requires **parallelism** (multiple threads/Web Workers) to execute within a single frame.

### 7.3 Proposed Solutions — Deep Analysis

#### Solution A: Batched Economy Tick (Web Workers)

Run all economy instances in a single tick, distributed across Web Workers:

```typescript
class BatchedEconomyEngine {
  private workers: WorkerPool; // Web Workers
  private buildingQueue: EconomyJob[]; // Jobs for building ticks
  private cityQueue: EconomyJob[]; // Jobs for city ticks
  private tradeQueue: EconomyJob[]; // Jobs for trade ticks
  private colonyQueue: EconomyJob[]; // Jobs for colony ticks

  processTick(): void {
    // 1. Gather all jobs for each layer
    this.buildingQueue = this.gatherBuildingJobs(); // 50,000 jobs (50 at 0.001 Hz)
    this.cityQueue = this.gatherCityJobs(); // 500 jobs (500 at 1 Hz)
    this.tradeQueue = this.gatherTradeJobs(); // 10 jobs (1 at 0.01 Hz)
    this.colonyQueue = this.gatherColonyJobs(); // 1 job (1 at 0.1 Hz)

    // 2. Dispatch to workers (parallel processing)
    const buildingResults = this.dispatchWorkers(this.buildingQueue, 'building');
    const cityResults = this.dispatchWorkers(this.cityQueue, 'city');
    const tradeResults = this.dispatchWorkers(this.tradeQueue, 'trade');
    const colonyResults = this.dispatchWorkers(this.colonyQueue, 'colony');

    // 3. Wait for all results
    // 4. Merge results (aggregate, reconcile cross-tier)

    // 5. Apply cross-tier updates (building → city → colony → trade)
    this.applyCrossTierUpdates(buildingResults, cityResults, tradeResults, colonyResults);
  }

  private dispatchWorkers(jobs: EconomyJob[], tier: Tier): Promise<EconomyResult[]> {
    // Distribute jobs across workers (round-robin or work-stealing)
    const chunks = this.chunkJobs(jobs, workers.length);
    const promises = chunks.map((chunk, i) => {
      this.workers[i].postMessage({ tier, jobs: chunk });
      return this.workers[i].onMessage();
    });
    return Promise.all(promises);
  }
}
```

**Performance characteristics:**

| Metric | Single Thread | 4 Workers | 8 Workers |
|--------|--------------|-----------|-----------|
| Building ticks (50) | 500 ms | 125 ms | 62.5 ms |
| City ticks (500) | 5,000 ms | 1,250 ms | 625 ms |
| Trade ticks (1) | 1 ms | 1 ms | 1 ms |
| Colony ticks (1) | 1 ms | 1 ms | 1 ms |
| **Total** | **5,502 ms** | **1,277 ms** | **649.5 ms** |

**Note:** These are rough estimates. The actual time depends on the work per tick (500M–5B ops/sec). At 500M ops/sec on a single core, the city ticks alone take ~1 second. With 4 workers: 250 ms. With 8 workers: 125 ms.

**Memory footprint:**

| Component | Size |
|-----------|------|
| Worker pool | ~1 MB (8 workers × 128 KB overhead) |
| Job queue (50K building jobs) | ~2 MB (50K × 40 bytes) |
| Job queue (500 city jobs) | ~100 KB |
| Job queue (100 trade jobs) | ~4 KB |
| Job queue (10 colony jobs) | ~400 bytes |
| Worker message channel | ~512 KB |
| **Total** | **~2.6 MB** |

**Pros:**
- Scales linearly with number of workers (up to the number of CPU cores)
- Each worker processes independent jobs (no synchronization needed within a worker)
- Easy to implement with Web Workers (built-in to browsers)
- Can distribute work by tier (building workers, city workers, trade workers)

**Cons:**
- Cross-tier synchronization is complex (building results must be merged before city processing)
- Worker message overhead (serialization/deserialization between main thread and workers)
- Worker creation has latency (startup time ~10–50 ms per worker)
- Web Workers don't have direct access to the DOM (must communicate via messages)
- Debugging multi-worker code is harder
- At 8 workers, the main thread still spends ~650 ms per tick (10 ticks → 6.5 seconds per second of simulation time, which is 6.5× real time)
- **Critical bottleneck:** City ticks at 500M ops/sec require 4–8 workers even at 1 Hz. Scaling to 10 planets (5B ops/sec) would require 40–80 workers, which is impractical in a browser.

#### Solution B: Lazy Economy Tick

Only tick buildings/cities that are active (visible, owned, or have pending transactions):

```typescript
class LazyEconomyEngine {
  private allBuildings: Map<BuildingId, BuildingEconomy>;
  private activeBuildings: Set<BuildingId>; // Buildings that need ticking
  private tickMask: Map<Tier, TickMask>; // Bitmask of active entities per tier

  tick(): void {
    // Only tick active buildings
    const activeBuildingIds = this.getActiveBuildings(); // Filter to visible/owned
    const results = this.batchTick(activeBuildingIds, 'building');

    // Only tick cities with active buildings
    const activeCityIds = this.getActiveCities();
    const cityResults = this.batchTick(activeCityIds, 'city');

    // Apply cross-tier updates
    this.applyCrossTierUpdates(results, cityResults);
  }

  getActiveBuildings(): BuildingId[] {
    // A building is active if:
    // 1. It's visible (player is on the same planet or viewing the city)
    // 2. It's owned (player owns it or is a visitor)
    // 3. It has a pending transaction
    // 4. Its economy state changed recently (cache warming)
    // 5. It's scheduled for a tick (based on tick rate)

    return this.activeBuildings.filter(id => {
      const building = this.allBuildings.get(id);
      return building && (
        building.isVisible() ||
        building.isOwned() ||
        building.hasPendingTransactions() ||
        building.needsTick()
      );
    });
  }
}
```

**Performance characteristics:**

| Scenario | Active Buildings | Active Cities | Tick Time |
|----------|-----------------|--------------|-----------|
| Idle game (1 planet, 1 city) | 100 (of 50,000) | 1 (of 500) | ~50 ms |
| Normal play (1 planet, 3 cities) | 500 (of 50,000) | 3 (of 500) | ~250 ms |
| Full planet view (1 planet, 50 cities) | 10,000 (of 50,000) | 50 (of 500) | ~2.5 seconds |
| Full solar system (10 planets, 500 cities) | 500,000 (all) | 5,000 (all) | ~25 seconds |

**Note:** The lazy approach doesn't help for full solar system view (all entities are active). It only helps when the player is focused on a small subset.

**Memory footprint:** Same as Solution A (~2.6 MB for the engine), but with less data in the active queues.

**Pros:**
- Dramatically reduces tick time when the player is focused on a small area
- No additional memory overhead (just a filter)
- Natural fit for the "visible area" model (player only sees part of the world)
- Easy to implement (just filter active entities)

**Cons:**
- Doesn't help when the player is viewing the full solar system (all entities are active)
- Hard to determine "active" (visible + owned + pending transactions is a heuristic, not a guarantee)
- Inactive buildings accumulate economic pressure (tax debt, decay, etc.) — must be applied on next tick
- Re-activating an inactive building requires recomputing its state from scratch (expensive)
- Lazy ticking breaks determinism (different players viewing different areas get different tick results)

#### Solution C: Server Economy Tick — Not Recommended for Browser

Run economy on the server. Client receives tick results:

```
Client → Server:
  - Input (character movement, building management)
  - Query (current state of visible entities)

Server → Client:
  - Tick results (updated state of visible entities)
  - Delta state (changes since last tick)
  - Prediction correction (if client prediction diverged)
```

**Performance characteristics:**

| Metric | Value |
|--------|-------|
| Server computation | Same as client (500M–5B ops/sec) |
| Network bandwidth (tick results) | 10–100 KB/tick (compressed delta) |
| Network latency | 50–200 ms (typical internet) |
| Client tick rate | Limited by network (10–20 Hz max) |

**Pros:**
- Offloads computation from client (works on low-end devices)
- Server can use native C/C++ (faster than JS)
- Server enforces determinism (single authoritative source)
- No worker overhead

**Cons:**
- **Network latency makes the game unplayable** (50–200 ms input lag)
- Server cost (hosting 50,000+ economic simulation instances)
- Bandwidth cost (sending tick results to thousands of clients)
- Single point of failure (server goes down → game stops)
- Hard to scale (one server per game session is expensive)
- **Not feasible for a browser-based game** (latency is the killer)

### 7.4 Recommendation: Hybrid of A + B

**Combine batched ticks (Solution A) with lazy ticking (Solution B):**

```typescript
class HybridEconomyEngine {
  private workers: WorkerPool;
  private lazyFilter: LazyEconomyFilter;
  private batchScheduler: TickScheduler;

  tick(): void {
    // 1. Determine which entities are active (lazy filtering)
    const activeBuildings = this.lazyFilter.getActiveEntities('building');
    const activeCities = this.lazyFilter.getActiveEntities('city');

    // 2. Batch active entities into work items
    const buildingJobs = this.batchIntoJobs(activeBuildings);
    const cityJobs = this.batchIntoJobs(activeCities);

    // 3. Distribute to workers
    this.dispatchWorkers({
      building: buildingJobs,
      city: cityJobs,
    });

    // 4. Merge results
    this.mergeResults();

    // 5. Schedule next tick (advance the batch scheduler)
    this.batchScheduler.advance();
  }
}
```

**Performance profile (1 planet, 500 buildings visible):**

| Metric | Value |
|--------|-------|
| Active buildings | 500 (of 50,000) |
| Active cities | 1 (of 500) |
| Building tick time (5 workers) | ~100 ms |
| City tick time (2 workers) | ~50 ms |
| Trade tick time (1 worker) | ~1 ms |
| Colony tick time (1 worker) | ~1 ms |
| **Total tick time** | **~152 ms** |
| **Ticks per second at 60 FPS** | **6 ticks/second** (100% frame budget = 16.67 ms per tick) |

Wait — 152 ms is more than 1 frame (16.67 ms). The simulation cannot keep up at 60 FPS with 500 active buildings and 5 workers.

**Required adjustments:**
1. **Reduce tick frequency:** City economy at 0.1 Hz instead of 1 Hz → 10× fewer city ticks.
2. **Increase worker count:** 20 workers → ~30 ms per tick.
3. **Reduce work per tick:** Simplify the 20-step loop (e.g., 10 steps instead of 20).
4. **Optimize operations:** Use typed arrays, SIMD, or WASM for hot paths.

**Adjusted estimate (with all optimizations):**

| Metric | Value |
|--------|-------|
| Active buildings | 500 |
| Active cities | 1 |
| Building tick time (20 workers) | ~25 ms |
| City tick time (20 workers) | ~10 ms |
| **Total tick time** | **~35 ms** |
| **Ticks per second at 60 FPS** | **~2 ticks/second** (35 ms per tick × 2 ticks = 70 ms per 100 ms window) |

At 2 ticks per second, the simulation can update building and city states 2 times per second while maintaining 60 FPS rendering. This is acceptable for city simulation (the game is not a real-time strategy game — it's a simulation game).

For full solar system (10 planets, 5,000 cities):

| Metric | Value |
|--------|-------|
| Active cities | 5,000 |
| City tick time (20 workers) | ~250 ms |
| **Ticks per second at 60 FPS** | **0 ticks/second** (simulation cannot keep up) |

**Conclusion:** For full solar system simulation, the economy must be heavily lazy-ticked. The player should only ever see a subset of the solar system at a time, and only that subset should be ticked in real time. The rest of the solar system should tick at a reduced rate (e.g., 0.001 Hz for off-screen planets).

### 7.5 Final Performance Summary

| Scenario | Active Entities | Tick Rate | Tick Time | Feasible at 60 FPS? |
|----------|----------------|-----------|-----------|-------------------|
| 1 city, 500 buildings | 500 buildings | 0.001 Hz buildings, 0.1 Hz city | 35 ms/tick | ✅ Yes (2 ticks/sec) |
| 10 cities, 5,000 buildings | 5,000 buildings | 0.001 Hz buildings, 0.1 Hz city | 350 ms/tick | ❌ No (0.28 ticks/sec) |
| 100 cities, 50,000 buildings | 50,000 buildings | 0.001 Hz buildings, 0.1 Hz city | 3,500 ms/tick | ❌ No (0.028 ticks/sec) |
| 1 planet, 1 city (lazy, 100 active) | 100 buildings | 0.001 Hz buildings, 0.1 Hz city | 7 ms/tick | ✅ Yes (8 ticks/sec) |
| Full solar system, all visible | 500,000 buildings | 0.001 Hz buildings, 0.1 Hz city | 35,000 ms/tick | ❌ Impossible |

**Key takeaway:** The economy simulation **cannot** run at full resolution across all scales simultaneously. A combination of:
- **Lazy ticking** (only tick what's visible/owned)
- **Reduced tick rates** for off-screen entities (0.001 Hz instead of 0.001 Hz for off-screen buildings — i.e., tick once per hour instead of once per 17 minutes)
- **Server-side simulation** for off-screen entities (tick at reduced rate, sync periodically)
- **WASM acceleration** for hot paths (building economy, city economy)

...is required to make the simulation feasible.

---

## Appendix A: Glossary

| Term | Definition |
|------|-----------|
| Tick | A single iteration of the simulation loop for a given layer |
| Tick Rate | Number of ticks per second (Hz) |
| Tick Interval | Time between ticks (1 / tick rate) |
| Layer | A scale of the simulation (building, city, colony, etc.) |
| Economy Tier | A sub-component of the economy model (building economy, city economy, etc.) |
| Transaction | A flow of resources/money between two economic entities |
| Reconciliation | The process of resolving conflicts between concurrent state changes |
| Serialization | Converting in-memory state to a saveable format (JSON, binary, etc.) |
| Deserialization | Restoring state from a saved format |
| Delta | The difference between the current state and a previous state |
| Checkpoint | A saved point in time that can be used for fast load or rollback |
| Fixed-Point | Integer arithmetic that represents fractional values using a scale factor |
| Deterministic | Producing the same result given the same input, on any platform |
| Non-Deterministic | Producing different results given the same input, depending on platform |

## Appendix B: Key Open Questions

| Question | Status | Notes |
|----------|--------|-------|
| What is the actual precision required for economic calculations? | TODO | Depends on game design (small economy vs. massive trade empire) |
| What is the maximum number of buildings per city? | TODO | Depends on rendering constraints |
| Can Web Workers access shared memory (SharedArrayBuffer)? | TODO | Requires cross-origin isolation headers |
| What is the actual tick time for WASM-based economy simulation? | TODO | Requires benchmarking |
| How should trade routes be modeled (graph edges, paths, or both)? | TODO | Depends on trade gameplay |
| Should terraforming be part of the planet economy or a separate system? | TODO | Depends on gameplay design |
| How should resource conflicts be resolved at the player level? | TODO | Depends on diplomatic gameplay |
| What is the acceptable simulation lag for a full solar system? | TODO | 1 second? 10 seconds? 60 seconds? |
| Should the economy use event sourcing (log-based) or CQRS (state + events)? | TODO | Event sourcing is more complex but supports replay |
| How should save versioning be handled for the economy layer? | TODO | Economy model may change between versions |
| Can character state transitions be pre-computed or must they be computed on demand? | TODO | Depends on pathfinding integration |
| What is the maximum number of concurrent economy layers? | TODO | 7 in the model, but may be more in practice |
| How should the game handle disconnected players' economies? | TODO | Should they keep ticking? At what rate? |
| What is the impact of economy tick rate on player engagement? | TODO | Faster ticks feel more responsive but cost more compute |

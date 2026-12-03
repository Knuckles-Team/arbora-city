# Spec: Neural Governance Implementation Plan (CIVORA-PLAN)

## Overview

This implementation plan documents how to build the neural governance system described in [CIVORA-ARCH](./neural-governance-spectra.md) and the procedural planet elevation system described in [PLANET-ELEV](./procedural-planet-elevation.md), integrated into the existing Arbora City engine.

## Current State

The Arbora City engine has:
- ✅ Procedural city generation from seed (worldgen.ts, sim.ts)
- ✅ Building placement via zone spawns (no hardcoded coordinates)
- ✅ Connector/governance fleet from seed (ecosystem.ts, generateFleetFromSeed)
- ✅ Economy system (core/economy.ts)
- ✅ Simulation loop (core/sim.ts, tickSim)
- ✅ Renderer (render3d, render2d)
- ✅ 3D sphere rendering (planet/sphere.ts, planet/surface.ts)
- ✅ 2D canvas rendering (render2d.ts)

Missing for neural governance:
- ❌ Neural network implementation (matrix math, activation functions)
- ❌ Actor network (per-settlement priority generation)
- ❌ Critic network (shared value estimation)
- ❌ PPO learning loop (online training)
- ❌ State vector encoding (settlement → 32-dim)
- ❌ Worker allocator (priority → workforce distribution)
- ❌ Neural governance visualization panel (toggleable UI)

## Implementation Phases

### Phase 0: Prerequisites (This Turn)

**Goal:** Fix TypeScript compilation errors, establish build pipeline.

**Actions:**
1. Fix all 386 TypeScript errors in src/engine/render3d/scene.ts (module resolution, THREE namespace)
2. Fix module resolution errors (src/engine/engine/bootstrap.ts imports)
3. Verify `pnpm run typecheck` passes with 0 errors

**Verification:** `pnpm run typecheck` exits with 0 errors, `pnpm test` runs successfully.

### Phase 1: Neural Network Foundation (3-4 turns)

**Goal:** Implement the core neural network library with matrix operations, forward pass, and basic PPO training.

**File Structure:**
```
src/engine/core/neural-governance/
├── matrix.ts             # Custom matrix math
├── nn.ts                 # Neural network class
├── types.ts              # Type definitions
└── __tests__/
    ├── matrix.test.ts    # Unit tests for matrix ops
    └── nn.test.ts        # Unit tests for network forward pass
```

**Components to Implement:**
1. `matrix.ts` — Custom linear algebra:
   - `matMul(a, b)` — Matrix multiplication
   - `matAdd(a, b)` — Element-wise addition
   - `matScale(a, s)` — Scale matrix by scalar
   - `dot(a, b)` — Dot product
   - `relu(x)` — ReLU activation
   - `elu(x)` — ELU activation
   - `softmax(x)` — Softmax normalization
   - `matrand(rows, cols, seed)` — Random weight initialization (Xavier/He)

2. `nn.ts` — Neural network class:
   - `class NeuralNetwork { layers: Layer[] }`
   - `forward(input: number[]): number[]` — Forward pass
   - `save(): number[][]` — Serialize weights
   - `load(weights: number[][])` — Deserialize weights
   - `getActivations(input: number[]): number[][]` — For visualization

3. `types.ts` — TypeScript types:
   - `Layer = { weights: Float32Array, biases: Float32Array, activation: 'elu'|'linear'|'softmax' }`
   - `NetworkConfig = { layerSizes: number[], activations: string[] }`
   - `WeightMatrix = Float32Array`

**Testing:**
- Matrix multiply: verify dimensions, numerical accuracy
- Forward pass: verify no NaN/Inf, output dimensions correct
- Softmax: verify sum = 1.0
- Activation functions: verify correct output ranges

### Phase 2: Actor Network & State Encoding (3-4 turns)

**Goal:** Implement the Actor network with proper state encoding and priority output.

**File Structure:**
```
src/engine/core/neural-governance/
├── actor.ts              # Actor network (per settlement)
├── state.ts              # State vector encoding
├── priorities.ts         # Priority definitions
├── types.ts              # (extended)
└── __tests__/
    ├── actor.test.ts
    ├── state.test.ts
    └── priorities.test.ts
```

**Components to Implement:**
1. `actor.ts` — Actor network:
   - `class Actor extends NeuralNetwork`
   - Constructor: 32→64→64→64→10 (softmax output)
   - `forward(state: StateVector): PriorityVector`
   - `seededInit(seed: number)` — Initialize with random weights from seed

2. `state.ts` — State vector encoding:
   - `class StateEncoder`
   - `encode(settlement: SettlementState): StateVector` (32 floats)
   - Handles normalization to [0, 1] or [-1, 1] ranges

3. `priorities.ts` — Priority vector + worker allocator:
   - `interface PriorityVector` (10 floats, sum = 1)
   - `interface WorkforceAllocation` (6 worker categories)
   - `allocate(priority: PriorityVector, totalWorkers: number, settlement: SettlementState): WorkforceAllocation`

**Testing:**
- Actor forward pass with known state → valid priority vector
- State encoding: verify all features normalize correctly
- Worker allocation: verify sum = totalWorkers

### Phase 3: Critic & PPO Learning (4-5 turns)

**Goal:** Implement the Critic network and PPO training loop for online learning.

**File Structure:**
```
src/engine/core/neural-governance/
├── critic.ts             # Critic network (shared, training only)
├── trainer.ts            # PPO training loop
├── reward.ts             # Reward computation
├── types.ts              # (extended)
└── __tests__/
    ├── critic.test.ts
    ├── trainer.test.ts
    └── reward.test.ts
```

**Components to Implement:**
1. `critic.ts` — Critic network:
   - `class Critic extends NeuralNetwork`
   - Constructor: (SETTLEMENT_COUNT×32 + 8) → 64 → 64 → 1 (scalar)
   - `forward(globalState: number[]): number` — V(s) value estimate

2. `trainer.ts` — PPO training:
   - `class PPOTrainer`
   - `collectRollout(actor: Actor, n: number): Rollout`
   - `computeAdvantage(rewards: number[], values: number[]): number[]`
   - `updateActor(actor: Actor, critic: Critic, rollout: Rollout): void`
   - `updateCritic(critic: Critic, rollout: Rollout): void`
   - `step()`: collect → compute → update → repeat

3. `reward.ts` — Reward computation:
   - `interface SettlementReward`
   - `computeReward(rewards: SettlementReward): number`
   - `extractFromState(state: SettlementState): SettlementReward`

**Hyperparameters (from spec):**
- ε (clip) = 0.2
- γ (discount) = 0.99
- λ (GAE) = 0.95
- Learning rate = 3e-4
- Rollout length = 100 ticks
- Update epochs = 4
- Entropy bonus = 0.01

**Testing:**
- Critic forward pass: verify scalar output
- PPO update: verify loss decreases over known problem
- Reward extraction: verify correct values from settlement state

### Phase 4: Integration with Arbora City (3-4 turns)

**Goal:** Connect neural governance to existing economy, simulation, and layout systems.

**File Structure:**
```
src/engine/core/
├── economy.ts            # (extended) — receives worker allocations
├── sim.ts                # (extended) — integration point
├── governance.ts         # Public API: createGovernor(), updateAllSettlements()
└── __tests__/
    ├── integration.test.ts
    └── governor.test.ts
```

**Components to Implement:**
1. `governance.ts` — Public API:
   - `createGovernor(seed: number, settlementCount: number): Governor`
   - `Governor.updateAll(settlements: SettlementState[]): void`
     - For each settlement: encode state → forward through actor → get priority → allocate workers → return WorkforceAllocation[]
   - `Governor.learn()` (if enabled): PPO update cycle
   - `Governor.exportWeights(): Record<string, number[][]>`
   - `Governor.importWeights(weights: Record<string, number[][]>): void`

2. `economy.ts` — Integration:
   - Receive `WorkforceAllocation` from governor
   - Distribute workers to buildings based on allocation
   - Compute economic output based on worker distribution

3. `sim.ts` — Integration:
   - Call `governor.updateAll()` each tick
   - Collect rewards every 100 ticks for learning
   - Pass worker allocations to economy layer

**Testing:**
- Integration test: full simulation loop with governance active
- Verify settlements adapt: when food drops, priority for food increases
- Verify different seeds produce different strategies

### Phase 5: Visualization Panel (3-4 turns)

**Goal:** Build the toggleable neural governance visualization panel in the UI.

**File Structure:**
```
src/engine/core/ui/
├── neural-governance-panel.ts  # UI component for governance visualization
├── priority-bars.ts           # Priority bar rendering
├── weights-heatmap.ts         # Weight matrix heatmap
├── learning-curves.ts         # Loss/reward curve rendering
└── types.ts                   # Types for visualization
```

**Components to Implement:**
1. `neural-governance-panel.ts` — Main panel component:
   - Toggle button (show/hide)
   - Tabbed interface: Priority Bars | Weights | Learning | Workforce
   - Real-time updates at 10 FPS (not every tick, to avoid blocking)

2. `priority-bars.ts` — Priority visualization:
   - Horizontal bars for each of 10 priorities
   - Color: gradient from dark (low) to bright (high)
   - Percentages shown

3. `weights-heatmap.ts` — Weight visualization:
   - Matrix display for each layer
   - Color: green (positive), red (negative), blue (zero)
   - Clickable: hover to see weight value

4. `learning-curves.ts` — Learning visualization:
   - Line chart: policy loss over time
   - Line chart: critic value error over time
   - Line chart: settlement reward over time
   - Use Canvas API for rendering (no external libs)

5. `types.ts` — Types for visualization:
   - `GovernorVisualization = { priorities, weights, activations, losses, rewards }`
   - Methods to extract from Governor state

**Testing:**
- Panel renders correctly (visual inspection)
- Priority bars update in real-time
- Weight heatmap renders at acceptable performance

### Phase 6: Performance & Optimization (2-3 turns)

**Goal:** Optimize for hyperscaling — support 100+ settlements with minimal overhead.

**Optimization Targets:**
1. **SIMD acceleration** — Use SIMD if available (Web SIMD API)
2. **Typed arrays** — All matrices use Float32Array
3. **Batched inference** — Process all settlements in one forward pass
4. **Cache activations** — Reuse activation matrices between calls
5. **Lazy evaluation** — Only compute priorities when requested (not every tick)
6. **Parallel execution** — Web Workers for batched settlement updates

**Architecture for Hyper-Scale:**

```
Worker Pool Architecture:
┌─────────────────────────────────────────────────┐
│  Main Thread                                     │
│                                                  │
│  [Governor] → distribute to workers             │
│    ↓                                              │
│  [Worker Pool] (N workers)                      │
│    ↓                                              │
│  [Settlement Batch 1] → Actor forward pass       │
│  [Settlement Batch 2] → Actor forward pass       │
│  [Settlement Batch 3] → Actor forward pass       │
│    ↓                                              │
│  [Governor] → collect results, allocate workers  │
└─────────────────────────────────────────────────┘

For 100 settlements:
- 4 workers × 25 settlements per batch
- Each batch: 25 × Actor forward pass (~1ms each)
- Total: ~4ms for all 100 settlements
- Pooled: ~1ms amortized (due to batching)
```

## Testing Strategy

### Unit Tests

| Test Suite | File | Tests |
|---|---|---|
| Matrix ops | `matrix.test.ts` | matMul, matAdd, matScale, dot, relu, elu, softmax, matrand |
| Network | `nn.test.ts` | forward, save/load, getActivations |
| Actor | `actor.test.ts` | forward with known state, seeded init, priority dimensions |
| State encoder | `state.test.ts` | normalize, encode, all 32 features |
| Worker allocator | `priorities.test.ts` | sum=total, bounds, edge cases |
| Critic | `critic.test.ts` | forward, scalar output, gradient flow |
| PPO trainer | `trainer.test.ts` | rollout, advantage, actor update, critic update |
| Reward | `reward.test.ts` | computeReward, extractFromState |
| Governor integration | `governor.test.ts` | updateAll, learn, export/import |

### Integration Tests

| Test Suite | Description |
|---|---|
| `integration.test.ts` | Full simulation with governance active |
| `adaptation.test.ts` | Verify settlements learn to adapt to conditions |
| `multi-settlement.test.ts` | Verify multiple settlements coexist |
| `performance.test.ts` | Verify performance at 1, 10, 100 settlements |

### Visual Tests

| Test Suite | Description |
|---|---|
| `viz.test.ts` | Verify UI panels render correctly |
| `priority-bars.test.ts` | Verify priority bar rendering |
| `weights-heatmap.test.ts` | Verify weight heatmap rendering |

## File Structure (Complete)

```
src/engine/core/neural-governance/
├── index.ts              # Public API
├── matrix.ts             # Custom matrix math
├── nn.ts                 # Neural network class
├── actor.ts              # Actor network (per settlement)
├── critic.ts             # Critic network (shared, training only)
├── trainer.ts            # PPO training loop
├── state.ts              # State vector encoding
├── priorities.ts         # Priority definitions, worker allocator
├── reward.ts             # Reward computation
├── governance.ts         # Governor (public API)
├── types.ts              # TypeScript types
├── __tests__/
│   ├── matrix.test.ts
│   ├── nn.test.ts
│   ├── actor.test.ts
│   ├── state.test.ts
│   ├── priorities.test.ts
│   ├── critic.test.ts
│   ├── trainer.test.ts
│   ├── reward.test.ts
│   └── governor.test.ts
└── viz/
    ├── neural-governance-panel.ts
    ├── priority-bars.ts
    ├── weights-heatmap.ts
    ├── learning-curves.ts
    └── types.ts
```

## Dependencies

No external dependencies for neural network. All matrix math is custom JavaScript.

For the visualization panel:
- Canvas API (built-in, no dependencies)
- Three.js (peer dependency, for 3D rendering if needed)

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| PPO learning diverges | Medium | High | Start with frozen weights (no learning), enable learning gradually |
| Performance degrades with many settlements | Medium | Medium | Use Web Workers, batched inference, cache activations |
| State encoding doesn't capture enough info | Low | Medium | Start with 32 features, add more if needed |
| Priorities don't lead to good behavior | Medium | Low | Start with hand-tuned priors, let PPO refine |
| Visualization panel blocks main thread | Low | Medium | Render at 10 FPS, not every tick |

## Success Criteria

| Criterion | Threshold | Verification |
|---|---|---|
| TypeScript compilation | 0 errors | `pnpm run typecheck` |
| Unit tests pass | 100% of tests | `pnpm test` |
| Learning works | Settlemen

# Spec: Neural Governance System (CIVORA-ARCH)

## Overview

A multi-settlement governance system where each settlement has its own neural network "governor" that continuously produces priority vectors driving all construction, resource allocation, and workforce decisions. No hard-coded if/then rules at the governance layer.

## Architecture Choice: MAPPO (Multi-Agent Proximal Policy Optimization)

### Why MAPPO

| Criterion | MAPPO | MADDPG | Custom Simple NN |
|---|---|---|---|
| **Learning stability** | ★★★★★ (PPO clipping) | ★★★☆☆ (off-policy instability) | ★☆☆☆☆ (no learning) |
| **Scalability** | ★★★★★ (decentralized actors) | ★★★★☆ (shared critic) | ★★★★★ (trivial) |
| **Implementation complexity** | ★★★☆☆ | ★★★☆☆ | ★★★★★ (trivial) |
| **Multi-agent coordination** | ★★★★★ (centralized critic) | ★★★★☆ (centralized critic) | ★☆☆☆☆ (none) |
| **Browser execution cost** | ★★★★★ (tiny actor) | ★★★★☆ (tiny actor) | ★★★★★ (micro) |
| **Observability** | ★★★★☆ (clear loss curves) | ★★★☆☆ (less stable) | ★★★★★ (full transparency) |
| **Multi-settlement support** | ★★★★★ (one actor per settlement) | ★★★★★ (one actor per settlement) | ★★★★★ (one network per settlement) |

**Decision: Phase 1 uses a lightweight custom Actor-Critic with PPO-style online learning. Phase 2 upgrades to full MAPPO.**

### Architecture Rationale

1. **Decentralized actors per settlement** — Each settlement runs its own Actor independently. No global communication overhead during simulation.
2. **Shared critic during training** — A single Critic network evaluates the joint state of all settlements, enabling coordinated learning without runtime coupling.
3. **PPO-style clipping** — Ensures online learning never diverges catastrophically (clip ratio ε=0.2, same as original PPO paper).
4. **Custom matrix implementation** — No TensorFlow.js dependency. All linear algebra is hand-optimized JavaScript for sub-100μs inference per settlement per tick.

## Network Architecture

### Actor Network (Per Settlement)

```
┌─────────────────────────────────────────────────┐
│  Actor(π) — Per settlement                       │
│                                                   │
│  Layer 0: Input (state vector, 32 floats)         │
│    ↓                                              │
│  Layer 1: Dense(32 → 64) + ELU                   │
│    ↓                                              │
│  Layer 2: Dense(64 → 64) + ELU                   │
│    ↓                                              │
│  Layer 3: Dense(64 → 64) + ELU                   │
│    ↓                                              │
│  Layer 4: Output(64 → NUM_PRIORITIES) + Softmax  │
│    ↓                                              │
│  Priority vector (NUM_PRIORITIES floats, sum=1)  │
└─────────────────────────────────────────────────┘
```

**Input: 32 features** (see State Vector below)
**Hidden: 3 layers × 64 neurons** (192 parameters per layer = 576 hidden params)
**Output: 10 priority dimensions** (see Priorities below)

**Total Actor params: ~32×64 + 64×64 + 64×64 + 64×10 + biases = 2048 + 4096 + 4096 + 640 + 101 = 10,891**

### Critic Network (Shared, training only)

```
┌─────────────────────────────────────────────────┐
│  Critic(V) — Shared across all settlements       │
│                                                   │
│  Layer 0: Global state (SETTLEMENT_COUNT × 32 +   │
│           global_context, ~SETTLEMENT_COUNT×32+8) │
│    ↓                                              │
│  Layer 1: Dense(input → 64) + ELU                │
│    ↓                                              │
│  Layer 2: Dense(64 → 64) + ELU                   │
│    ↓                                              │
│  Layer 3: Dense(64 → 1) + Linear (scalar value)  │
│    ↓                                              │
│  V(s) — scalar state value                       │
└─────────────────────────────────────────────────┘
```

**Total Critic params: ~640 + 4096 + 65 = 4,801 (scales with settlement count at input only)**

## State Vector (32 Features per Settlement)

Each settlement's Actor receives a normalized 32-dimensional state vector:

| Index | Feature | Description | Normalized Range |
|---|---|---|---|
| 0-3 | Resources (4 floats) | Food, Materials, Energy, Luxury reserves | [0, 1] |
| 4-7 | Production Rates (4 floats) | Current per-tick production rates | [0, 1] |
| 8-9 | Population | Total pop, Housing capacity | [0, 1] |
| 10-13 | Workforce Allocation (4 floats) | Workers in food/military/trade/research | [0, 1] |
| 14-17 | Building Inventory (4 floats) | Count of food/military/trade/tech buildings | [0, 1] |
| 18 | Threat Level | Neighbor hostility / raid risk | [0, 1] |
| 19 | Season/Time | 0=Spring, 0.25=Summer, 0.5=Fall, 0.75=Winter | [0, 1) |
| 20-23 | Adjacent Settlements (4 floats) | Proximity/relations to neighbors (0=none) | [0, 1] |
| 24-27 | Infrastructure | Roads, Ports, Walls, Markets (count/cap) | [0, 1] |
| 28-31 | Recent Performance (4 floats) | Past 4 ticks of growth/food/material/energy delta | [-1, 1] |

## Priority Vector (10 Dimensions)

The Actor outputs a softmax'd 10-dim priority vector (sums to 1.0):

| Index | Priority | What It Controls |
|---|---|---|
| 0 | `build_food` | Construct farms, granaries, fishing ports |
| 1 | `build_housing` | Construct residential buildings |
| 2 | `build_military` | Construct barracks, walls, towers |
| 3 | `build_trade` | Construct markets, warehouses, ports |
| 4 | `build_technology` | Construct labs, universities, libraries |
| 5 | `build_infrastructure` | Construct roads, ports, walls |
| 6 | `explore` | Send scouts, discover new resources |
| 7 | `defend` | Recruit militia, fortify borders |
| 8 | `research` | Invest in tech tree advancement |
| 9 | `trade` | Send trade caravans to other settlements |

## Worker Allocator

The priority vector is NOT a direct order — it's a target distribution. A Worker Allocator maps priorities to concrete workforce allocations:

```typescript
interface PriorityVector {
  build_food: number;       // 0.0 – 1.0
  build_housing: number;
  build_military: number;
  build_trade: number;
  build_technology: number;
  build_infrastructure: number;
  explore: number;
  defend: number;
  research: number;
  trade: number;
}

interface WorkforceAllocation {
  foodWorkers: number;       // Workers assigned to food production
  militaryWorkers: number;   // Workers assigned to military construction/defense
  tradeWorkers: number;      // Workers assigned to trade
  researchWorkers: number;   // Workers assigned to research
  constructionWorkers: number; // Workers assigned to building construction
  explorerWorkers: number;   // Workers assigned to exploration
  idleWorkers: number;       // Unassigned workers
}
```

**Mapping function (deterministic, not neural):**
1. Normalize priorities to sum to 1.0 (softmax already does this)
2. Apply settlement-specific modifiers (terrain bonuses, resource bonuses)
3. Constrain by available workers, resource budgets, building caps
4. Distribute: `workers[i] = totalWorkers × priority[i] × modifier[i]`

## Learning Engine (Online PPO Updates)

### Reward Function

```typescript
interface SettlementReward {
  growth: number;           // Population change (positive = growth)
  food_surplus: number;     // Food production - consumption
  material_surplus: number; // Material production - consumption
  defense_level: number;    // Military strength relative to threat
  happiness: number;        // Worker satisfaction (0-1)
  expansion: number;        // New territory/resources gained
  diversity: number;        // Variety of building types (encourages balanced growth)
}

// Composite reward
function computeReward(rewards: SettlementReward): number {
  return (
    rewards.growth * 2.0 +
    rewards.food_surplus * 1.0 +
    rewards.material_surplus * 0.8 +
    rewards.defense_level * 1.5 +
    rewards.happiness * 1.0 +
    rewards.expansion * 0.5 +
    rewards.diversity * 0.3
  );
}
```

### PPO Update Loop

```
For each settlement (actor) and shared (critic):
  1. Collect rollout: [state, priority, reward, next_state] for N ticks
  2. Compute advantage: A = R - V(s) + γ·V(s')
  3. Compute policy ratio: r = π_new(a|s) / π_old(a|s)
  4. Clip surrogate: L = E[min(r·A, clip(r, 1-ε, 1+ε)·A)]
  5. Update actor: gradient step on L
  6. Update critic: MSE on V(s) vs target (R + γ·V(s'))
  7. Reset: π_old = π_new
```

### Hyperparameters

| Parameter | Value | Rationale |
|---|---|---|
| ε (clip) | 0.2 | Standard PPO clip (OpenAI baseline) |
| γ (discount) | 0.99 | Long-term planning |
| λ (GAE) | 0.95 | Generalized Advantage Estimation |
| Learning rate | 3e-4 | Standard for PPO |
| Rollout length | 100 ticks | Enough signal for stable updates |
| Update epochs | 4 | Balance speed vs learning quality |
| Entropy bonus | 0.01 | Encourage exploration |

## Multi-Settlement Coordination

### Phase 1: Independent Settlements

Each settlement has its own Actor with independent weights. No inter-settlement communication during governance. Trade/diplomacy priorities are output by the Actor but handled by the economy engine.

### Phase 2: Shared Critic (Training)

A single Critic network sees all settlements' states simultaneously:
```
critic_input = [settlement_0_state, settlement_1_state, ..., global_context]
```
This enables coordinated learning — the Critic can learn that "if settlement A builds barracks and settlement B builds markets, the combined reward is higher than either alone."

### Phase 3: Communication Protocols

Future extension: settlements can send messages to each other, encoded as additional state features in the Actor input (indices 20-23 for adjacency, extended to N neighbors).

## Visualization Panel

A toggleable UI panel showing:

### 1. Priority Bars (per settlement)
```
Settlement: Harbor City
┌──────────────────────────────────────────┐
│ build_food:       ████████████░░  72%    │
│ build_housing:    ███████░░░░░░░  45%    │
│ build_military:   ████░░░░░░░░░░  24%    │
│ build_trade:      ████████████████  96%  │
│ build_technology: ████████░░░░░░░░  54%  │
│ build_infrastructure: ████████████████  93% │
│ explore:          ██░░░░░░░░░░░░░░  12%  │
│ defend:           ████░░░░░░░░░░░░░  20% │
│ research:         ████████░░░░░░░░░  50% │
│ trade:            ████████████████░░  88% │
└──────────────────────────────────────────┘
```

### 2. Neural Weights Heatmap
A matrix visualization showing all weights between layers (Layer 0→1, 1→2, 2→3, 3→4).
- Green = positive weight (activates next neuron)
- Red = negative weight (inhibits next neuron)
- Blue = zero/neutral

### 3. Activation Heatmap
Shows the activation values at each hidden neuron. Green = high activation, red = low.

### 4. Learning Curves
- Policy loss curve (should converge toward 0)
- Critic value error curve (MSE)
- Reward over time (settlement progress)

### 5. Workforce Allocation
```
Workforce: 150 total
├── Food:       45 workers (30%)
├── Military:   15 workers (10%)
├── Trade:      40 workers (27%)
├── Research:   30 workers (20%)
├── Construction: 15 workers (10%)
└── Idle:       5 workers (3%)
```

## Performance Budget

| Metric | Budget | Notes |
|---|---|---|
| Inference time (per settlement) | < 50μs | Matrix multiply: 32×64→64×64→64×64→64×10 |
| Memory per settlement | < 50KB | 10,891 params × 4 bytes = ~44KB |
| Total memory (10 settlements) | < 500KB | 10× Actor + 1× Critic |
| Learning update interval | Every 100 ticks | Collects 100-tick rollout |
| Critic update cost | < 200μs | 1 network update per rollout |

## File Structure

```
src/engine/core/neural-governance/
├── index.ts              # Public API: createGovernor(), updateSettlement()
├── matrix.ts             # Custom matrix math (mul, add, matmul, relu, softmax)
├── nn.ts                 # Neural network class (forward, save, load)
├── actor.ts              # Actor network (per settlement)
├── critic.ts             # Critic network (shared, training only)
├── trainer.ts            # PPO training loop (online updates)
├── state.ts              # State vector encoding (settlement → 32-dim)
├── priorities.ts         # Priority definitions, worker allocator
├── types.ts              # TypeScript types
└── __tests__/            # Unit tests
    ├── actor.test.ts
    ├── critic.test.ts
    ├── trainer.test.ts
    ├── state.test.ts
    └── priorities.test.ts
```

## Testing Strategy

| Test | Description |
|---|---|
| Actor forward pass | Verify dimensions, no NaN/Inf, softmax sums to 1 |
| Critic forward pass | Verify scalar output, stable gradients |
| PPO update stability | Verify loss decreases over 1000 updates on known problem |
| State encoding | Verify all 32 features normalize to [0,1] or [-1,1] |
| Worker allocation | Verify sum of allocations = total workers |
| Multi-settlement isolation | Verify each settlement's Actor is independent |
| Learning on known problem | Verify settlements learn to prioritize food when starving |
| Priority diversity | Verify settlements on different terrain develop different strategies |

## Integration with Existing Systems

### Economy
- Economy provides state vector (resources, buildings, population)
- Economy receives worker allocations from the Worker Allocator
- Economy distributes workers to buildings based on allocations

### Worldgen (Planet)
- Worldgen provides terrain data (biome, elevation, resources)
- Terrain affects settlement modifiers (forest = +food, mountain = +military)
- Settlements are placed on terrain based on their AI-governed preferences

### Layout
- Layout uses priority vector to determine building order
- High `build_food` → place farms first
- High `build_military` → place barracks and walls first

### Simulation
- Simulation tick: state → Actor → priority → allocator → workers → buildings
- Simulation tick: reward computation → PPO update (if learning enabled)

### Fidelity
- Fidelity checks that settlements are actually using the neural governor (not fallback rules)
- Fidelity checks that different seeds produce different settlement strategies

## Future Extensions

1. **Citizen-level NN**: Each citizen has a tiny network for personal decisions (job, housing, leisure)
2. **Settlement diplomacy**: NN learns trade deals, treaties, wars
3. **Multi-modal state**: Add terrain, weather, season, disasters as input features
4. **Transfer learning**: Pretrain actors on random worlds, fine-tune on specific scenarios
5. **Human-in-the-loop**: Let operators adjust priority targets (like a dial), and the NN adapts around that

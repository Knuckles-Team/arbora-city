# CITY-EMPIRE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The empire simulation is a separate layer from the city simulation. It manages governance models, citizen satisfaction, policy actions, inter-colony diplomacy, and colony evolution. The empire layer integrates with the city simulation through satisfaction impacts on citizen behavior, policy effects on infrastructure, and diplomatic events visible in the activity feed. Colony records serialize with the city state (CITY-RUNTIME-R003.1) and persist across sessions.

The interstellar economy, world events, megastructures and in-world news extend the empire layer. One `stepEmpire` function ticks them in order from the seed.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: state saves with the city save of `CITY-RUNTIME-R003.1`; the engine keeps no other durable state
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including a phone browser on an iPhone 14 and a Galaxy S20; an optional server within a 4 GB budget
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: `stepEmpire` runs in 2 ms or less per game day for 20 colonies on the phone profile; governance panels update within one frame
- **Constraints**: no network code in `src/engine/empire/`; every draw uses the seeded generator; colony records save with the city state
- **Scale/Scope**: 10 rollups; about 90 rows; 5 governance models; 8 satisfaction categories; 4 megastructure kinds; 5 event kinds

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Play rows add game content and no name-keyed branch.
- R-III Live and demo never mix unlabelled: pass. Play state carries the provenance of its save and is labelled as play.
- R-IV Generated assets are built, never committed: pass. Rows commit data and code, not built assets.
- R-V Budgets are gates: pass. Each budget names its test in the performance spec.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every piece, item and recipe is original content of this repository.
- R-VIII Combat is play, never signal: pass for the harness city. Play rows act only on fictional game entities, are labelled as play and never act on an Arbora entity.
- R-IX The city never decides; Arbora authorizes: pass. Every write enters through the control verbs and the host-provided source.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Every random draw uses the seeded generator and every clock is the simulation clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

| File | Purpose |
|---|---|
| `src/engine/empire/governance.ts` | Governance models, policy options, visual effects, model selection |
| `src/engine/empire/satisfaction.ts` | Satisfaction calculation, categories, trends, history |
| `src/engine/empire/policies.ts` | Policy types, preview, history, policy effects on satisfaction |
| `src/engine/empire/diplomacy.ts` | Diplomacy panel, trade initiation, alliance management, diplomatic events |
| `src/engine/empire/trade.ts` | Trade route management, resource flow, route capacity and travel time |
| `src/engine/empire/economy.ts` | Colony economy, resource management, trade impact on economy |
| `src/engine/empire/relations.ts` | Diplomatic state between colonies, alliance/conflict tracking |
| `src/engine/empire/evolution.ts` | Colony simulation, crises, governance shifts, collapse, independence |
| `src/engine/empire/colony.ts` | ColonyRecord type, serialization, visualization, persistence |
| `tests/engine/empire/governance.test.ts` | Governance model data, selection/change, visual identity |
| `tests/engine/empire/satisfaction.test.ts` | Satisfaction categories, policy effects, trends |
| `tests/engine/empire/policies.test.ts` | Policy types, preview, history |
| `tests/engine/empire/diplomacy.test.ts` | Diplomacy panel, diplomatic events |
| `tests/engine/empire/trade.test.ts` | Trade route management, resource flow |
| `tests/engine/empire/relations.test.ts` | Alliances and conflicts |
| `tests/engine/empire/evolution.test.ts` | Independent colony simulation, crises, collapse, independence |
| `tests/engine/empire/economy.test.ts` | Colony economy, resource management, trade impact |
| `tests/engine/empire/identity.test.ts` | Colony record, serialization, visualization |
| `e2e/empire/browser.ts` | Full integration: governance, satisfaction, diplomacy, evolution, identity |
| `src/engine/empire/step.ts` | The one `stepEmpire` function: markets, events, megastructures, news |
| `src/engine/empire/market.ts` | System markets, price from demand over supply |
| `src/engine/empire/arbitrage.ts` | Arbitrage preview with fee, time and risk |
| `src/engine/empire/traderoute.ts` | Route discovery, safety, distance and profit |
| `src/engine/empire/specialization.ts` | Player roles and their modifiers |
| `src/engine/empire/events.ts` | The event machine and the seeded draw |
| `src/engine/empire/economicEvents.ts` | Crashes and booms |
| `src/engine/empire/pirateEvents.ts` | Pirate raids on routes |
| `src/engine/empire/hazardEvents.ts` | Asteroid, flare and gravity-wave hazards |
| `src/engine/empire/festivals.ts` | Festivals |
| `src/engine/empire/mega.ts` | The megastructure lifecycle |
| `src/engine/empire/habitat.ts` | Habitat colonies |
| `src/engine/empire/dysonRing.ts` | Dyson ring output |
| `src/engine/empire/orbitalElevator.ts` | Orbital elevator lifts |
| `src/engine/empire/shipyard.ts` | Ship build and repair |
| `src/engine/empire/news.ts` | The news desk |
| `src/engine/empire/celebrity.ts` | Player notoriety |
| `src/engine/empire/politics.ts` | Elections and scandals |
| `src/engine/empire/sportsNews.ts` | Race and tournament news |
| `e2e/empire/economy.browser.ts` | Served proof for the economy |
| `e2e/empire/events.browser.ts` | Served proof for events |
| `e2e/empire/mega.browser.ts` | Served proof for megastructures |
| `e2e/empire/news.browser.ts` | Served proof for news |

## Phase 0: Research

Unknown: whether the fixed int8 governor tables, calibrated offline, beat the rules fallback; a seeded headless comparison answers it. The reward terms for offline calibration of the governor and the rejected online-learning design are in [research.md](research.md).

## Phase 1: Design

1. **Owner.** This repository, `src/engine/empire/`.
2. **Cohesion.** Governance, satisfaction and policies change together; markets, events and routes change together; megastructures and news change with the step.
3. **Dependency direction.** The empire layer depends on the world simulation, the control verbs and the save; those depend on nothing in the empire layer.
4. **Interface depth.** `stepEmpire` for the simulation and the control verbs for player actions. Callers: the sim worker `step` and `CITY-CONTROL`.
5. **Special cases.** Every event kind uses the one event machine; every megastructure kind uses the one lifecycle machine.
6. **State.** Events use `EventMachine` (`CITY-EMPIRE-R008.1`); megastructures use `MegaMachine` (`CITY-EMPIRE-R009.1`); trades and alliances are records of the relations state.
7. **Environment.** Environment. The host injects the transport; tier, seed and tick rate are `MountOptions` fields with stated defaults. No environment variable exists.

### Empire layer architecture

```
EMPIRE LAYER
├── Governance (governance.ts)
│   ├── GovernanceModel: Democracy, Council, Technocracy, Autocracy, Custom
│   ├── policyOptions[]: available policies per model (FR-001)
│   ├── citizenParticipation: 0–1
│   ├── visualEffects[]: governance-based visual modifiers (FR-001)
│   └── Selection/change: selectGovernanceModel(id), governance_change event (FR-001)
├── Satisfaction (satisfaction.ts)
│   ├── Categories: housing, food, health, education, work, entertainment, safety, freedom (FR-002)
│   ├── Calculation: weighted average of categories (FR-002)
│   ├── Policy effects: each policy affects specific categories (FR-002)
│   └── Trends: history tracking and trend display (FR-002)
├── Policies (policies.ts)
│   ├── Types: zoning, taxation, infrastructure, diplomacy, terraforming (FR-003)
│   ├── Preview: expected effects before applying (FR-003)
│   └── History: all policy actions recorded with outcomes (FR-003)
├── Diplomacy (diplomacy.ts)
│   ├── Panel: other colonies' info (governance, economy, satisfaction, trade goods) (FR-004)
│   ├── Trade: routes between colonies with capacity and travel time (FR-004)
│   ├── Alliances: agreements, military cooperation, shared research (FR-004)
│   ├── Conflicts: sanctions, blockades, war (FR-004)
│   └── Events: diplomatic events (agreements, sanctions, missions) (FR-004)
├── Evolution (evolution.ts)
│   ├── Independent simulation: AI colonies evolve independently (FR-005)
│   ├── Governance shifts: Democracy↔Autocracy based on satisfaction (FR-005)
│   ├── Crises: natural disasters, economic collapse, political unrest (FR-005)
│   ├── Collapse: satisfaction zero → citizens disperse, city ruins (FR-005)
│   └── Independence: subordinated colony breaks away (FR-005)
├── Economy, events, megastructures and news (market.ts, events.ts, mega.ts, news.ts)
│   ├── One stepEmpire function ticks them once per game day (FR-007 to FR-010)
│   └── Events, routes and structures share the seeded generator
└── Colony Identity (colony.ts)
    ├── ColonyRecord: id, name, governance, satisfaction, population, etc. (FR-006)
    ├── Serialization: persists with city state (FR-006)
    └── Visualization: governance-based visual identity (FR-006)
```

### Integration points

- **CITY-WORLD**: satisfaction impacts citizen behavior in the city simulation; policy effects modify infrastructure; diplomatic events visible in activity feed (R010)
- **CITY-CONTROL**: policy actions go through the action interface (preview/confirm/run)
- **CITY-HUD**: satisfaction report, policy panel, diplomacy panel render as HUD overlays (R002, R003, R004)
- **CITY-SOURCE**: inter-colony communication uses the space network (Arbora events, R004)
- **CITY-PLANET**: colony identity ties to planet location and planetary context; trade routes use planet routes (R007)
- **CITY-RUNTIME**: colony records serialize with city state for persistence (R006)
- **CITY-RENDER**: governance visual modifiers applied to building rendering (R001, R006)

## Phase 2: Task approach

Governance and satisfaction first, then policies, diplomacy and evolution, then markets, events, megastructures and news over the one step.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The sim worker -> `step` -> `stepEmpire` -> `updateSystemMarket` | `drawEvents` | `maintain` | `reportEvent`; `CITY-CONTROL` verbs -> `selectGovernanceModel` | `applyPolicy` | `establishTradeRoute`.

## Cross-repo seams

none

## Neural settlement governor

The planetary settler preview runs one bounded governor step per simulated day. Each colony stores its own population, food, budget, occupied expansion lots and latest decision. The model reads normalized food, housing, jobs, reserve pressure, labour availability and growth opportunity. Its outputs rank farm, housing, workshop and reserve priorities. The settlement simulation validates affordability, keeps a cash reserve, uses one available lot at most, and updates the ledger independently of model output.

Calibrate a small shared 6 → 8 → 4 network against explicit synthetic policy scenarios, quantize the weights and reuse scratch buffers. Per-settlement independence comes from local state and tick history. The first model uses fixed weights. The headless runner exercises the same settlement tick and can compare it with the rule baseline using `pnpm playtest:headless --settlement --seed 42 --ticks 24 --governor neural` or `--governor rules`. Those runs start from controlled test fixtures. A browser development instance continues independently from saved conditions, inputs and events. A later learning system needs versioned per-colony weights and a benchmark showing useful adaptation within a measured device budget.

The visible preview reports decisions, and completed projects update the same body-fixed settlement and night lights. Proof covers deterministic replays, different outcomes under different shortages, refusal on an empty budget and persisted growth.

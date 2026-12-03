# CITY-EMPIRE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The empire simulation is a separate layer from the city simulation. It manages governance models, citizen satisfaction, policy actions, inter-colony diplomacy, and colony evolution. The empire layer integrates with the city simulation through satisfaction impacts on citizen behavior, policy effects on infrastructure, and diplomatic events visible in the activity feed. Colony records serialize with the city state (CITY-RUNTIME-R003.1) and persist across sessions.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: colony records serialize with the city state (CITY-RUNTIME-R003.1)
- **Testing**: Vitest suites under `tests/engine/empire/`; Playwright suite `e2e/empire.browser.ts`
- **Target Platform**: Evergreen browsers

## Empire Layer Architecture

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
└── Colony Identity (colony.ts)
    ├── ColonyRecord: id, name, governance, satisfaction, population, etc. (FR-006)
    ├── Serialization: persists with city state (FR-006)
    └── Visualization: governance-based visual identity (FR-006)
```

## Integration Points

- **CITY-WORLD**: satisfaction impacts citizen behavior in the city simulation; policy effects modify infrastructure; diplomatic events visible in activity feed (R010)
- **CITY-CONTROL**: policy actions go through the action interface (preview/confirm/run)
- **CITY-HUD**: satisfaction report, policy panel, diplomacy panel render as HUD overlays (R002, R003, R004)
- **CITY-SOURCE**: inter-colony communication uses the space network (Arbora events, R004)
- **CITY-PLANET**: colony identity ties to planet location and planetary context; trade routes use planet routes (R007)
- **CITY-RUNTIME**: colony records serialize with city state for persistence (R006)
- **CITY-RENDER**: governance visual modifiers applied to building rendering (R001, R006)

## File Structure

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
| `e2e/empire.browser.ts` | Full integration: governance, satisfaction, diplomacy, evolution, identity |


## Neural settlement governor

The planetary settler preview runs one bounded governor step per simulated day. Each colony stores its own population, food, budget, occupied expansion lots and latest decision. The model reads normalized food, housing, jobs, reserve pressure, labour availability and growth opportunity. Its outputs rank farm, housing, workshop and reserve priorities. The settlement simulation validates affordability, keeps a cash reserve, uses one available lot at most, and updates the ledger independently of model output.

Calibrate a small shared 6 → 8 → 4 network against explicit synthetic policy scenarios, quantize the weights and reuse scratch buffers. Per-settlement independence comes from local state and tick history. The first model uses fixed weights. The headless runner exercises the same settlement tick and can compare it with the rule baseline using `pnpm playtest:headless --settlement --seed 42 --ticks 24 --governor neural` or `--governor rules`. Those runs start from controlled test fixtures. A browser development instance continues independently from saved conditions, inputs and events. A later learning system needs versioned per-colony weights and a benchmark showing useful adaptation within a measured device budget.

The visible preview reports decisions, and completed projects update the same body-fixed settlement and night lights. Proof covers deterministic replays, different outcomes under different shortages, refusal on an empty budget and persisted growth.

# CITY-EMPIRE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The empire simulation is a separate layer from the city simulation. It manages governance models, citizen satisfaction, policy actions, inter-colony diplomacy, and colony evolution. The empire layer integrates with the city simulation through satisfaction impacts on citizen behavior, policy effects on infrastructure, and diplomatic events visible in the activity feed.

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
│   ├── policyOptions[]: available policies per model
│   ├── citizenParticipation: 0–1
│   └── visualEffects[]: governance-based visual modifiers
├── Satisfaction (satisfaction.ts)
│   ├── Categories: housing, food, health, education, work, entertainment, safety, freedom
│   ├── Calculation: weighted average of categories
│   ├── Policy effects: each policy affects specific categories
│   └── Trends: history tracking and trend display
├── Policies (policies.ts)
│   ├── Types: zoning, taxation, infrastructure, diplomacy, terraforming
│   ├── Preview: expected effects before applying
│   └── History: all policy actions recorded with outcomes
├── Diplomacy (diplomacy.ts)
│   ├── Panel: other colonies' info (governance, economy, satisfaction, trade goods)
│   ├── Trade: routes between colonies with capacity and travel time
│   ├── Alliances: agreements, military cooperation, shared research
│   └── Events: diplomatic events (agreements, sanctions, missions)
├── Evolution (evolution.ts)
│   ├── Independent simulation: AI colonies evolve independently
│   ├── Governance shifts: Democracy↔Autocracy based on satisfaction
│   ├── Crises: natural disasters, economic collapse, political unrest
│   └── Colony growth: population, infrastructure, satisfaction fluctuations
└── Colony Identity (colony.ts)
    ├── ColonyRecord: id, name, governance, satisfaction, population, etc.
    ├── Serialization: persists with city state
    └── Visualization: governance-based visual identity
```

## Integration Points

- **CITY-WORLD**: satisfaction impacts citizen behavior in the city simulation; policy effects modify infrastructure
- **CITY-CONTROL**: policy actions go through the action interface (preview/confirm/run)
- **CITY-HUD**: satisfaction report, policy panel, diplomacy panel render as HUD overlays
- **CITY-SOURCE**: inter-colony communication uses the space network (Arbora events)
- **CITY-PLANET**: colony identity ties to planet location and planetary context
- **CITY-RUNTIME**: colony records serialize with city state for persistence
- **CITY-RENDER**: governance visual modifiers applied to building rendering

## File Structure

| File | Purpose |
|---|---|
| `src/engine/empire/governance.ts` | Governance models, policy options, visual effects |
| `src/engine/empire/satisfaction.ts` | Satisfaction calculation, categories, trends |
| `src/engine/empire/policies.ts` | Policy types, preview, history |
| `src/engine/empire/diplomacy.ts` | Diplomacy panel, trade, alliances, events |
| `src/engine/empire/trade.ts` | Trade route management, resource flow |
| `src/engine/empire/relations.ts` | Diplomatic state between colonies |
| `src/engine/empire/evolution.ts` | Colony simulation, crises, independent evolution |
| `src/engine/empire/colony.ts` | ColonyRecord, serialization, visualization |
| `tests/engine/empire/governance.test.ts` | Governance model tests |
| `tests/engine/empire/satisfaction.test.ts` | Satisfaction calculation tests |
| `tests/engine/empire/policies.test.ts` | Policy types, preview, history tests |
| `tests/engine/empire/diplomacy.test.ts` | Diplomacy panel, trade, alliances tests |
| `tests/engine/empire/evolution.test.ts` | Colony simulation tests |
| `tests/engine/empire/identity.test.ts` | Colony identity and serialization tests |
| `e2e/empire.browser.ts` | Full integration: governance, satisfaction, diplomacy, evolution |

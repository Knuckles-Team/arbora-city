# CITY-EMPIRE — Tasks

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

Each task is one atomic change. A task is a function or a test file. A task must compile.

| # | Task | Depends on | Spec row |
|---|---|---|---|
| T001 | Add `GovernanceModel` type and model definitions in `src/engine/empire/governance.ts` | — | FR-001 |
| T002 | Add `tests/engine/empire/governance.test.ts` verifying governance model data | T001 | FR-001 |
| T003 | Add governance model selection and change logic in `src/engine/empire/governance.ts` (`selectGovernanceModel`, `governance_change` event) | T001 | FR-001 |
| T004 | Add `tests/engine/empire/governance.test.ts` verifying model selection and change | T003 | FR-001 |
| T005 | Add governance visual identity modifiers in `src/engine/empire/governance.ts` (`getVisualModifiers`) | T001 | FR-001 |
| T006 | Add `src/engine/empire/satisfaction.ts` with 8 satisfaction categories | T004 | FR-002 |
| T007 | Add `tests/engine/empire/satisfaction.test.ts` verifying category calculation | T006 | FR-002 |
| T008 | Add policy effects on satisfaction in `src/engine/empire/policies.ts` | T006 | FR-003 |
| T009 | Add `tests/engine/empire/satisfaction.test.ts` verifying policy effects | T008 | FR-002 |
| T010 | Add satisfaction trends tracking in `src/engine/empire/satisfaction.ts` (`recordSatisfaction`, `satisfactionHistory[]`) | T006 | FR-002 |
| T011 | Add policy types (zoning, taxation, infrastructure, diplomacy, terraforming) in `src/engine/empire/policies.ts` | T008 | FR-003 |
| T012 | Add `tests/engine/empire/policies.test.ts` verifying policy types | T011 | FR-003 |
| T013 | Add policy preview logic in `src/engine/empire/policies.ts` (`previewPolicy`) | T008 | FR-003 |
| T014 | Add policy history in `src/engine/empire/policies.ts` (`recordPolicy`, `policyHistory[]`) | T013 | FR-003 |
| T015 | Add diplomacy panel logic in `src/engine/empire/diplomacy.ts` (`openDiplomacy`, `colonyInfo`) | T008 | FR-004 |
| T016 | Add `tests/engine/empire/diplomacy.test.ts` verifying diplomacy panel | T015 | FR-004 |
| T017 | Add trade route management in `src/engine/empire/trade.ts` (`establishTradeRoute`, resource flow) | T015 | FR-004 |
| T018 | Add `tests/engine/empire/trade.test.ts` verifying trade routes | T017 | FR-004 |
| T019 | Add alliance and conflict management in `src/engine/empire/relations.ts` (`proposeAlliance`, diplomatic state) | T017 | FR-004 |
| T020 | Add diplomatic event generation in `src/engine/empire/diplomacy.ts` (`generateDiplomaticEvent`) | T019 | FR-004 |
| T021 | Add colony evolution simulation in `src/engine/empire/evolution.ts` (`evolveColony`, independent AI simulation) | T008 | FR-005 |
| T022 | Add `tests/engine/empire/evolution.test.ts` verifying independent colony simulation | T021 | FR-005 |
| T023 | Add colony crisis generation in `src/engine/empire/evolution.ts` (`generateColonyCrisis`) | T021 | FR-005 |
| T024 | Add `tests/engine/empire/evolution.test.ts` verifying crises | T023 | FR-005 |
| T025 | Add colony collapse and independence in `src/engine/empire/evolution.ts` (satisfaction zero → collapse, subordinated → independence) | T021 | FR-005 |
| T026 | Add `tests/engine/empire/evolution.test.ts` verifying collapse and independence | T025 | FR-005 |
| T027 | Add `ColonyRecord` type and serialization in `src/engine/empire/colony.ts` | T008 | FR-006 |
| T028 | Add `tests/engine/empire/identity.test.ts` verifying colony serialization | T027 | FR-006 |
| T029 | Add colony visualization modifiers in `src/engine/empire/colony.ts` (`getColonyVisuals`) | T027 | FR-006 |
| T030 | Add `tests/engine/empire/identity.test.ts` verifying colony visualization | T029 | FR-006 |
| T031 | Wire governance to HUD: satisfaction report panel in `src/engine/core/ui.ts` | T010 | FR-002 |
| T032 | Wire policies to HUD: policy panel in `src/engine/core/ui.ts` | T013 | FR-003 |
| T033 | Wire diplomacy to HUD: diplomacy panel in `src/engine/core/ui.ts` | T015 | FR-004 |
| T034 | Wire colony records to save/load: integrate with CITY-RUNTIME-R003.1 | T028 | FR-006 |
| T035 | Wire governance visuals to render: apply governance modifiers in `src/engine/render3d/` | T005, T029 | FR-001, FR-006 |
| T036 | Add `src/engine/empire/economy.ts` for colony economy and resource management | T017 | FR-004 |
| T037 | Add `tests/engine/empire/economy.test.ts` verifying colony economy | T036 | FR-004 |
| T038 | Add `e2e/empire.browser.ts` Playwright suite: governance, satisfaction, diplomacy, evolution, identity | T031, T032, T033, T034, T035 | All |
| T039 | Add `specs/empire/test-spec.md` covering all empire rows | T038 | All |

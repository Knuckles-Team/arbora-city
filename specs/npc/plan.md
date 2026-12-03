# CITY-NPC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One governor ranks goal classes per settlement. A utility layer, behaviour trees and the schedule machine turn each goal into events and tasks. Perception, alertness and the social layers feed the same decision order.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; mobile profile of a 2022 phone
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: governor pass under 0.05 ms; 400 active citizens in under 2 ms per tick; at most 100 drawn NPCs on mobile
- **Constraints**: deterministic under a seed; no clock or unseeded random value in `src/engine/npc/`
- **Scale/Scope**: 2000 simulated crowd agents, 400 active citizens, 6 goal classes

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Agents come from the registry; this spec adds only play and scenery citizens.
- R-III Live and demo never mix unlabelled: pass. Play characters carry the label `Play character: not an agent`.
- R-IV Generated assets are built, never committed: pass. No row adds an asset.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Alertness, emotion, cover, task, sleep and trade each name their machine, edges and edge test.
- R-VII Original identity: pass. No row copies another work.
- R-VIII Combat is play, never signal: pass. Combat rows run only inside the combat play mode and target only play characters.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; agents act through their runs.
- R-X Demo is never a fallback: pass. The demo seeds the same governor.
- R-XI The simulation is deterministic: pass. Every draw uses `fnv1a32` of the citizen id and the tick.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/npc/governor.ts         (new)
src/engine/npc/goals.ts            (new)
src/engine/npc/utility.ts          (new)
src/engine/npc/goalTrees.ts        (new)
src/engine/npc/stepCitizens.ts     (new)
src/engine/npc/alertness.ts        (new)
src/engine/npc/dayPlan.ts          (new)
src/game/ai/ai/                    (existing, implemented rows)
src/game/npc/npc/                  (existing, implemented rows)
src/game/dialogue/dialogue/        (existing, implemented rows)
e2e/npc.browser.ts                 (new)
tests/engine/npc/                  (new)
```

## Phase 0: Research

No unknowns. The governor follows the settlement governor plan in `specs/empire/plan.md`: a small fixed-weight network calibrated against explicit scenarios, with a rule baseline. Behaviour trees, utility scoring and finite machines are textbook methods with fixed constants in the rows.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Goals, trees, perception and the social layers change together through one citizen step.
3. **Dependency direction.** The citizen step depends on the schedule machine and routing of `CITY-TRAFFIC`; traffic depends on nothing here.
4. **Interface depth.** `governorTick`, `allocateGoals`, `stepCitizens`, `Decider.push` and `dialogueRoute`. Callers: `step` and the dialogue panel.
5. **Special cases.** Agents and crowds are excluded by one rule in `allocateGoals` and `dialogueRoute`; no layer branches on a role name.
6. **State.** Machines: `AlertnessMachine` (3 states, 4 edges), `EmotionMachine` (5 states, 14 edges), `CoverMachine` (4 states, 6 edges), `TaskMachine` (5 states, 7 edges), `SleepMachine` (4 states, 5 edges), `TradeMachine` (3 states, 5 edges).
7. **Environment.** The host injects the transport; the seed and tick come from the runtime. No environment variable exists.

## Phase 2: Task approach

Governor and allocator first, then utility and trees, then perception, alertness and the social layers, then the daily life layers, then the play-mode combat layers. Wiring and browser proofs follow each rollup.

## Complexity Tracking

- R-VIII needs no exception since constitution 1.2.0: `CITY-NPC-R004`, `R010.9`, `R011` and `R017.7` act only on play characters in the combat play mode.

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- npc`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The sim worker -> `step` (`src/engine/runtime/step.ts`) -> `governorTick` -> `allocateGoals` -> `stepCitizens` -> `tickTree` -> schedule events and tasks. The dialogue panel (`src/engine/core/ui.ts`) -> `openDialogue` -> `dialogueRoute`. `PlayerCommand` -> `commandFollow`.

## Cross-repo seams

none

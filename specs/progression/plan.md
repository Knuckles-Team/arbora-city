# CITY-PROGRESSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One game-event stream, derived from the simulation step, feeds missions, XP, achievements, challenges, milestones and the tutorial. Each system is a small module with data tables and one machine where it has a lifecycle.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `zod` 4.6 for table schemas; dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the engine keeps no durable state; the save profile of `CITY-RUNTIME-R003.1` holds XP, level, achievements, tutorial state and rating
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers; mobile profile of a 2022 phone
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: `emit` for 6 subscribers under 0.2 ms per tick; a panel opens under 100 ms
- **Constraints**: no wall-clock read; every reward, claim and unlock applies once
- **Scale/Scope**: 5 machines, 6 event subscribers, 100 levels, 6 ranked tiers

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code; ranked results come from the host.
- R-II The city is a projection of classes: pass. Progression is play state, never a platform fact.
- R-III Live and demo never mix unlabelled: pass. Progression runs in both and persists in the save only.
- R-IV Generated assets are built, never committed: pass. No row adds an asset.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Missions and the tutorial name their machines, edges and edge tests.
- R-VII Original identity: pass. No row copies another work.
- R-VIII Combat is play, never signal: pass. No row adds an action that harms an entity; rewards, ranks and challenges are never a score against the player.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. Demo progression saves like any other.
- R-XI The simulation is deterministic: pass. Challenges draw with `fnv1a32(seed, day)` and every reset follows the game clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/progression/events.ts      (new)
src/engine/progression/missions.ts    (new)
src/engine/progression/objectives.ts  (new)
src/engine/progression/rewards.ts     (new)
src/engine/progression/xp.ts          (new)
src/engine/progression/levels.ts      (new)
src/engine/progression/levelUp.ts     (new)
src/engine/progression/achievements.ts (new)
src/engine/progression/challenges.ts  (new)
src/engine/progression/milestones.ts  (new)
src/engine/progression/seasons.ts     (new)
src/engine/progression/ranked.ts      (new)
src/engine/progression/tutorial.ts    (new)
e2e/progression.browser.ts            (new)
tests/engine/progression/             (new)
```

## Phase 0: Research

No unknowns. Level curves, challenge templates and rating updates are standard methods with fixed starting constants in the rows. A measurement on this platform replaces each constant.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Every system reads the one event stream and changes with its data table.
3. **Dependency direction.** Progression depends on the simulation step and the save schema; nothing in the simulation depends on progression.
4. **Interface depth.** `emit(event)` is the one entry; the panels read module state. Callers of `emit`: `step`.
5. **Special cases.** Rewards use one path (`grantRewards` to `awardXp`); no system pays by its own route.
6. **State.** `PlayMissionMachine` (`R001.1`, 5 states, 6 edges) and `TutorialMachine` (`R006.1`, 5 states, 9 edges). Other systems hold counters and flags.
7. **Environment.** The host injects the ranked results, the speech and the rarity aggregate; the seed and tick come from the runtime. No environment variable exists.

## Phase 2: Task approach

The event stream first, then XP and levels, then missions and rewards, then achievements, then challenges and seasons, then the ranked ladder and the tutorial.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- progression`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`step` (`src/engine/runtime/step.ts`) -> `emit` (`src/engine/progression/events.ts`) -> `tutorial.send`, `trackObjectives`, `checkAchievements`, `advanceChallenges`, `checkMilestones`, `awardXp`. The clock day event -> `generateChallenges`, `closeWindows`, `seasonStep`.

## Cross-repo seams

none

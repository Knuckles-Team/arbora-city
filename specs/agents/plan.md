# CITY-AGENTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`deriveRoster` turns `agents.library.list` into citizens. Event handlers in `src/engine/agents/` turn task, schedule, step and hand-off reads into transitions of the existing agent state machine and trip requests of the existing router. The inspector joins the reads and names each gap.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vitest` 5
- **Storage**: N/A: the engine keeps no durable state
- **Testing**: Vitest suites under `tests/engine/agents/`
- **Project Type**: library
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Performance Goals**: `deriveRoster` for 1000 agents in under 10 ms; 200 rigs inside the budget of `CITY-PERF`
- **Constraints**: no agent or pack name in engine code; the city writes no memory
- **Scale/Scope**: 21 rows over 12 new source files

## Constitution Check

- R-I The engine shows; the host fetches: pass. Reads come through `CitySource`.
- R-II The city is a projection of classes: pass. Faction and look come from ids and pack keys.
- R-III Live and demo never mix unlabelled: pass. Every citizen carries provenance.
- R-VI Every lifecycle is an explicit machine: pass. Task state uses `AGENT_TRANSITIONS`; schedules use `CitizenScheduleMachine`.
- R-VIII Combat is play, never signal: pass. `CITY-AGENTS-R012` gates it.
- R-IX The city never decides; Arbora authorizes: pass. Dialogue and decisions go through `CITY-CONTROL`.
- R-X Demo is never a fallback: pass. A failed read keeps the last roster and shows the gap.
- R-XI The simulation is deterministic: pass. `CITY-AGENTS-R013`.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/agents/roster.ts      (new)
src/engine/agents/appearance.ts  (new)
src/engine/agents/faction.ts     (new)
src/engine/agents/routines.ts    (new)
src/engine/agents/task.ts        (new)
src/engine/agents/steps.ts       (new)
src/engine/agents/memory.ts      (new)
src/engine/agents/reputation.ts  (new)
src/engine/agents/speech.ts      (new)
src/engine/agents/handoff.ts     (new)
src/engine/agents/crowd.ts       (new)
src/engine/agents/inspector.ts   (new)
src/engine/core/npcDialogue.ts   (changed)
tests/engine/agents/*.test.ts    (new)
tests/fixtures/arbora/*.json     (new)
```

## Phase 0: Research

No unknowns. The Arbora operations were read from the served specifications, and each added field is served by an arbora row cited in the requirements.

## Phase 1: Design

1. **Owner.** This repository owns the forms; arbora owns the reads; medulla owns the facts.
2. **Cohesion.** Each file changes with one read.
3. **Dependency direction.** `src/engine/agents/` depends on `sim.ts`, the router and the catalog; only the runtime depends on it.
4. **Interface depth.** `deriveRoster` and one handler per event family. Callers: `createCityRuntime` and `applyEvent`.
5. **Special cases.** An agent with no pack, no schedule, no score or no memory shows its gap; no per-agent branch exists.
6. **State.** The citizen state machine is `AGENT_TRANSITIONS`; the routine wait is derived from the last read time.
7. **Environment.** None: the host injects the transport.

## Phase 2: Task approach

Roster and look first, then faction, then task and steps, then routines, memory, score, speech, crowd and the inspector.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`.

## Production caller chain

`createCityRuntime` -> `CitySource.agents()` -> `deriveRoster` -> `world` characters. `pollEvents` -> `applyEvent` -> `catalog.effectFor` -> `src/engine/agents/<handler>.ts` -> `transition` in `src/engine/core/sim.ts` and `planTrip`. Changed path: `createNpcDialogueManager` in `src/engine/core/npcDialogue.ts` shows run output and no generated line.

## Cross-repo seams

- `ARBORA-OPS-R912`, `ARBORA-OPS-R023`, `ARBORA-OPS-R021.4`, `ARBORA-OPS-R022.2.2`, `ARBORA-OPS-R844` and `ARBORA-OPS-R954` provide the data the forms show. Contract: [contracts/arbora-reads.md](contracts/arbora-reads.md).

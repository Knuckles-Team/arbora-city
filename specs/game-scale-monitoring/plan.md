# GAME-SCALE-MONITORING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Scale monitoring tracks the health and performance of all meshed servers. The system monitors CPU, memory, network, player count, and message bus throughput. Automated alerts trigger scaling actions when thresholds are exceeded.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture. All game systems.
- **Storage**: In-memory metrics.
- **Testing**: Vitest contract tests.
- **Target Platform**: Game servers. Web browser for dashboards.
- **Project Type**: Monitoring subsystem.
- **Performance Goals**: Metrics collection within one second.
- **Constraints**: Simple threshold-based alerts. No machine learning at MVP.
- **Scale/Scope**: Monitor up to one hundred meshed servers.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/scale/cpu.ts   (planned)
src/game/scale/memory.ts   (planned)
src/game/scale/network.ts   (planned)
src/game/scale/players.ts   (planned)
src/game/scale/bus.ts   (planned)
src/game/scale/alert.ts   (planned)
src/game/scale/autoscale.ts   (planned)
src/game/scale/dashboard.ts   (planned)
src/game/scale/history.ts   (planned)
src/game/scale/report.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/scale/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/scale/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/scale/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Monitoring must compile. Metrics collection must not impact gameplay.

## Production caller chain

Entry: `src/game/scale/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SCALE-MONITORING-R001` runs in `src/game/scale/cpu.ts` (planned).

## Cross-repo seams

None.

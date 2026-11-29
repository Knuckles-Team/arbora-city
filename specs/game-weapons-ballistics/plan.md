# GAME-WEAPONS-BALLISTICS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ballistics system handles bullet physics for all weapon types. The system handles projectile motion, bullet drop, damage falloff, armor penetration, and ricochet.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Physics engine.
- **Storage**: In-memory ballistics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Ballistics calculation within one millisecond.
- **Constraints**: Simple physics model. No complex fluid dynamics.
- **Scale/Scope**: All weapon types share one ballistics engine.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/weapons/weapons/ballistics/trajectory.ts
src/game/weapons/weapons/core/ballistics.ts
src/game/weapons/weapons/types.ts
src/game/weapons/weapons/ballistics/drop.ts
src/game/weapons/weapons/ballistics/falloff.ts
src/game/weapons/weapons/ballistics/penetrate.ts
src/game/weapons/weapons/ballistics/ricochet.ts
src/game/weapons/weapons/ballistics/velocity.ts
src/game/weapons/weapons/ballistics/wind.ts
src/game/weapons/weapons/ballistics/spread.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/weapons/weapons/ballistics/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/weapons/weapons/ballistics/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/weapons/weapons/ballistics/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/weapons/weapons/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Ballistics must compile. Calculations must be fast.

## Production caller chain

Entry: `src/game/weapons/weapons/ballistics/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-WEAPONS-BALLISTICS-R001` runs in `src/game/weapons/weapons/ballistics/trajectory.ts`.

## Cross-repo seams

None.

# GAME-PHYSICS-COLLISIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Collision system manages all collision detection and response. The system handles sphere, box, and capsule collision shapes, collision pairs, and collision callbacks.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Game mechanics. Rendering engine.
- **Storage**: In-memory collision state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Collision detection within one millisecond.
- **Constraints**: Simple AABB and sphere collisions at MVP. No complex mesh collisions.
- **Scale/Scope**: Up to five thousand collision pairs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/physics/collisions/index.ts
src/game/physics/collisions/shape.ts
src/game/types/physics.ts
src/game/physics/collisions/detect.ts
src/game/physics/collisions/resolve.ts
src/game/physics/collisions/raycast.ts
src/game/physics/collisions/callback.ts
src/game/physics/collisions/ignore.ts
src/game/physics/collisions/overlap.ts
src/game/physics/collisions/transform.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/physics/collisions/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/physics/collisions/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/physics/collisions/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/types/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Collisions must compile. Detection must be fast.

## Production caller chain

Entry: `src/game/physics/collisions/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-PHYSICS-COLLISIONS-R001` runs in `src/game/physics/collisions/index.ts`.

## Cross-repo seams

None.

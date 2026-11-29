# GAME-FPS-CONTROLS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

FPS controls provide first-person character movement. The system handles WASD input, sprinting, jumping, crouching, and collision detection with the game world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Input system (GAME-INPUT). Physics engine (GAME-PHYSICS).
- **Storage**: In-memory position and velocity.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Player controller.
- **Performance Goals**: Movement response within one hundred milliseconds.
- **Constraints**: No complex physics at MVP. Simple AABB collision only.
- **Scale/Scope**: Up to one player character controlled at a time.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/fps/controls/movement.ts   (planned)
src/game/fps/controls/sprint.ts   (planned)
src/game/fps/controls/jump.ts   (planned)
src/game/fps/controls/crouch.ts   (planned)
src/game/fps/controls/look.ts   (planned)
src/game/fps/controls/pointer.ts   (planned)
src/game/fps/controls/prone.ts   (planned)
src/game/fps/controls/gravity.ts   (planned)
src/game/fps/controls/collision.ts   (planned)
src/game/fps/controls/slide.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/fps/controls/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/fps/controls/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/fps/controls/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

FPS controls must compile. Movement must be smooth at 60 frames per second.

## Production caller chain

Entry: `src/game/fps/controls/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-FPS-CONTROLS-R001` runs in `src/game/fps/controls/movement.ts` (planned).

## Cross-repo seams

None.

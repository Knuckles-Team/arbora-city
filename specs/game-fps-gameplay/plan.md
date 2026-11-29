# GAME-FPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The FPS module captures mouse input with the Pointer Lock API and translates keyboard and mouse events into camera movement and rotation. A separate raycast fires on click and reports hits against the tile map. A jump system applies gravity and ground detection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None. All input handling uses browser APIs directly.
- **Storage**: Input state (key pressed, mouse delta) in a mutable state object.
- **Testing**: Vitest contract tests against the movement and rotation functions.
- **Target Platform**: Web browser with Pointer Lock API support.
- **Project Type**: Input subsystem.
- **Performance Goals**: Input processing under one millisecond per frame.
- **Constraints**: No external input library. Use browser DOM events only.
- **Scale/Scope**: One player, one camera.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text

```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/fps/gameplay/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/fps/gameplay/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/fps/gameplay/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Each input module must have a corresponding test file. Input modules must not import rendering code. The input state is passed to the renderer and the simulation as a readonly snapshot.

## Production caller chain

Entry: `src/game/fps/gameplay/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-FPS-R001` runs in `src/game/fps/gameplay/index.ts` (planned).

## Cross-repo seams

None. This spec is self-contained within the game repository.

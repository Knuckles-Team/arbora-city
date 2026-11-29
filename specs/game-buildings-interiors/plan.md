# GAME-BUILDINGS-INTERIORS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Interior system manages all building interiors. The system handles room generation, room navigation, furniture, interactable objects, and interior lighting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City buildings. Rendering engine.
- **Storage**: In-memory room data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: City engine.
- **Performance Goals**: Interior load within two seconds.
- **Constraints**: Simple room geometry at MVP. No full interior detail.
- **Scale/Scope**: Up to five hundred buildings with interiors.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/buildings/interiors/rooms.ts
src/game/buildings/interiors/navigate.ts
src/game/buildings/interiors/furniture.ts
src/game/buildings/interiors/interact.ts
src/game/buildings/interiors/doors.ts
src/game/buildings/interiors/lighting.ts
src/game/buildings/interiors/npcs.ts
src/game/buildings/interiors/visibility.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/buildings/interiors/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/buildings/interiors/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/buildings/interiors/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/buildings/`, `src/game/buildings/doors/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Interiors must compile. Navigation must work within rooms.

## Production caller chain

Entry: `src/game/buildings/interiors/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-BUILDINGS-INTERIORS-R001` runs in `src/game/buildings/interiors/rooms.ts`.

## Cross-repo seams

None.

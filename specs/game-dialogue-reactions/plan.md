# GAME-DIALOGUE-REACTIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reaction system manages NPC responses in dialogue. The system handles mood tracking, reaction selection, and response variation based on context.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Dialogue trees. NPC AI.
- **Storage**: In-memory NPC mood data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Dialogue subsystem.
- **Performance Goals**: Reaction selection within one hundred milliseconds.
- **Constraints**: Simple mood system at MVP. No complex personality models.
- **Scale/Scope**: All NPCs have mood tracking.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/dialogue/dialogue/reactions/mood.ts
src/game/dialogue/dialogue/reactions/select.ts
src/game/dialogue/dialogue/reactions/modify.ts
src/game/dialogue/dialogue/reactions/display.ts
src/game/dialogue/dialogue/reactions/animation.ts
src/game/dialogue/dialogue/reactions/sound.ts
src/game/dialogue/dialogue/reactions/decay.ts
src/game/dialogue/dialogue/reactions/mood-dialogue.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/dialogue/dialogue/reactions/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/dialogue/dialogue/reactions/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/dialogue/dialogue/reactions/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/dialogue/dialogue/choices/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Reactions must compile. Mood system must be consistent.

## Production caller chain

Entry: `src/game/dialogue/dialogue/reactions/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-DIALOGUE-REACTIONS-R001` runs in `src/game/dialogue/dialogue/reactions/mood.ts`.

## Cross-repo seams

None.

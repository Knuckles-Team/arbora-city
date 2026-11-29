# GAME-NPC-DIALOGUE-COMBAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Combat dialogue system manages NPC combat speech. The system handles alert calls, attack commands, retreat calls, banter, and combat mood response.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Dialogue system. Combat system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Dialogue play within one hundred milliseconds.
- **Constraints**: Simple dialogue at MVP. No contextual awareness.
- **Scale/Scope**: All NPCs have combat dialogue.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/npc/npc/dialogue/combat/alert.ts
src/game/npc/npc/dialogue/combat/index.ts
src/game/npc/npc/dialogue/combat/attack.ts
src/game/npc/npc/dialogue/combat/retreat.ts
src/game/npc/npc/dialogue/combat/banter.ts
src/game/npc/npc/dialogue/combat/death.ts
src/game/npc/npc/dialogue/combat/random.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/npc/npc/dialogue/combat/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/npc/npc/dialogue/combat/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/npc/npc/dialogue/combat/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/npc/npc/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Dialogue must compile. Speech must be clear.

## Production caller chain

Entry: `src/game/npc/npc/dialogue/combat/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-NPC-DIALOGUE-COMBAT-R001` runs in `src/game/npc/npc/dialogue/combat/alert.ts`.

## Cross-repo seams

None.

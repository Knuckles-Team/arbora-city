# GAME-ECONOMY-CURRENCY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Currency system manages player money. The system handles currency types, wallet management, balance tracking, and financial transactions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Shop system.
- **Storage**: Cloud-stored money data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Transaction within one second.
- **Constraints**: Single currency at MVP. Multiple currencies later.
- **Scale/Scope**: Up to one million players with wallets.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/economy/economy/currency/create.ts
src/game/economy/economy/currency/test/test-001.ts
src/game/economy/economy/currency/types.ts
src/game/economy/economy/currency/query.ts
src/game/economy/economy/currency/test/test-002.ts
src/game/economy/economy/currency/add.ts
src/game/economy/economy/currency/test/test-003.ts
src/game/economy/economy/currency/remove.ts
src/game/economy/economy/currency/test/test-004.ts
src/game/economy/economy/currency/transfer.ts
src/game/economy/economy/currency/spend.ts
src/game/economy/economy/currency/earn.ts
src/game/economy/economy/currency/test/test-007.ts
src/game/economy/economy/currency/history.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/economy/economy/currency/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/economy/economy/currency/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/economy/economy/currency/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Currency must compile. Balance calculations must be accurate.

## Production caller chain

Entry: `src/game/economy/economy/currency/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-ECONOMY-CURRENCY-R001` runs in `src/game/economy/economy/currency/create.ts`.

## Cross-repo seams

None.

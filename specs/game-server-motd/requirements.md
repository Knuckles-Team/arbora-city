# GAME-SERVER-MOTD — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-SERVER-MOTD-R001` | **Display MOTD.** The game displays the message of the day to connecting players. Caller chain: `src/game/server/server/index.ts`. Shape: `src/game/server/server/index.ts`, `src/game/server/server/motd/index.ts`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/server-motd/index.test.ts::display_motd` (planned, unit): the row holds when this case passes. |
| `GAME-SERVER-MOTD-R002` | **Persist MOTD.** The game persists the MOTD across server restarts. Caller chain: `src/game/server/server/index.ts` -> `src/game/server/server/motd/index.ts` -> `MotdManager`. Shape: `src/game/server/server/motd/index.ts` exports `MotdEntry`, `MotdManager`, `MotdRotator`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/server-motd/index.test.ts::persist_motd` (planned, unit): the row holds when this case passes. |
| `GAME-SERVER-MOTD-R003` | **Rotate MOTD daily.** The game rotates the message of the day daily. Caller chain: `src/game/server/server/index.ts` -> `src/game/server/server/motd/index.ts` -> `MotdManager`. Shape: `src/game/server/server/motd/index.ts` exports `MotdEntry`, `MotdManager`, `MotdRotator`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/server-motd/index.test.ts::rotate_motd_daily` (planned, unit): the row holds when this case passes. |

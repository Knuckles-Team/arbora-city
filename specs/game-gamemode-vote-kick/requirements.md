# GAME-GAMEMODE-VOTE-KICK — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-GAMEMODE-VOTE-KICK-R001` | **Initiate vote kick.** The game initiates a vote to kick a player. Caller chain: `src/game/gamemode/index.ts`. Shape: `src/game/gamemode/index.ts`, `src/game/gamemode/vote-kick/index.ts`, `src/game/gamemode/vote-kick/initiate.ts`; it reuses `joinAsSpectator` from `src/game/gamemode/spectate-join/index.ts`. Depends: none. | `tests/game/gamemode-vote-kick/index.test.ts::initiate_vote_kick` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-KICK-R002` | **Display vote kick.** The game displays the vote kick to all players. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-kick/index.ts` -> `src/game/gamemode/vote-kick/display.ts` -> `getVoteKickDisplay()`. Shape: `src/game/gamemode/vote-kick/display.ts` exports `VoteKickDisplay`, `getVoteKickDisplay`, `getVoteProgress`, `getTimeRemaining`; it reuses `getVoteKickState` from `src/game/gamemode/vote-kick/initiate.ts`. Depends: GAME-GAMEMODE-VOTE-KICK-R001. | `tests/game/gamemode-vote-kick/display.test.ts::display_vote_kick` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-KICK-R003` | **Resolve vote kick.** The game resolves the vote kick based on results. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-kick/index.ts`. Shape: `src/game/gamemode/vote-kick/index.ts`, `src/game/gamemode/vote-kick/resolve.ts`; it reuses `initiateVoteKick` from `src/game/gamemode/vote-kick/initiate.ts`. Depends: GAME-GAMEMODE-VOTE-KICK-R001, GAME-GAMEMODE-VOTE-KICK-R002. | `tests/game/gamemode-vote-kick/index.test.ts::resolve_vote_kick` (planned, unit): the row holds when this case passes. |

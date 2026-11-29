# GAME-GAMEMODE-VOTE-TIME — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-GAMEMODE-VOTE-TIME-R001` | **Initiate time vote.** The game initiates a vote to extend time limit. Caller chain: `src/game/gamemode/index.ts`. Shape: `src/game/gamemode/index.ts`, `src/game/gamemode/vote-time/index.ts`, `src/game/gamemode/vote-time/initiate.ts`; it reuses `joinAsSpectator` from `src/game/gamemode/spectate-join/index.ts`. Depends: none. | `tests/game/gamemode-vote-time/index.test.ts::initiate_time_vote` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-TIME-R002` | **Display time options.** The game displays time extension options. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-time/index.ts` -> `src/game/gamemode/vote-time/options.ts` -> `getTimeOptions()`. Shape: `src/game/gamemode/vote-time/options.ts` exports `TimeOptionDisplay`, `getTimeOptions`, `getLeadingOption`, `getVoteProgress`; it reuses `getTimeVoteState` from `src/game/gamemode/vote-time/initiate.ts`. Depends: GAME-GAMEMODE-VOTE-TIME-R001. | `tests/game/gamemode-vote-time/options.test.ts::display_time_options` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-TIME-R003` | **Update time limit.** The game updates the match time limit on vote. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-time/index.ts`. Shape: `src/game/gamemode/vote-time/index.ts`, `src/game/gamemode/vote-time/update.ts`; it reuses `initiateTimeVote` from `src/game/gamemode/vote-time/initiate.ts`. Depends: GAME-GAMEMODE-VOTE-TIME-R001, GAME-GAMEMODE-VOTE-TIME-R002. | `tests/game/gamemode-vote-time/index.test.ts::update_time_limit` (planned, unit): the row holds when this case passes. |

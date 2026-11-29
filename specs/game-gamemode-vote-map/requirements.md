# GAME-GAMEMODE-VOTE-MAP — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-GAMEMODE-VOTE-MAP-R001` | **Present map options.** The game presents available map options for voting. Caller chain: `src/game/gamemode/index.ts`. Shape: `src/game/gamemode/index.ts`, `src/game/gamemode/vote-map/index.ts`, `src/game/gamemode/vote-map/options.ts`; it reuses `joinAsSpectator` from `src/game/gamemode/spectate-join/index.ts`. Depends: none. | `tests/game/gamemode-vote-map/index.test.ts::present_map_options` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-MAP-R002` | **Collect vote.** The game collects a player's vote for a map. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-map/index.ts` -> `src/game/gamemode/vote-map/collect.ts` -> `collectVote()`. Shape: `src/game/gamemode/vote-map/collect.ts` exports `collectVote`, `getVoteCount`, `getAllVotes`; it reuses `getVoteOptions` from `src/game/gamemode/vote-map/options.ts`. Depends: GAME-GAMEMODE-VOTE-MAP-R001. | `tests/game/gamemode-vote-map/collect.test.ts::collect_vote` (planned, unit): the row holds when this case passes. |
| `GAME-GAMEMODE-VOTE-MAP-R003` | **Change map on vote.** The game changes the map based on vote results. Caller chain: `src/game/gamemode/index.ts` -> `src/game/gamemode/vote-map/index.ts` -> `src/game/gamemode/vote-map/change.ts` -> `changeMap()`. Shape: `src/game/gamemode/vote-map/change.ts`, `src/game/gamemode/vote-map/index.ts` exports `MapChangeResult`, `changeMap`, `hasMajority`; it reuses `getVoteOptions` from `src/game/gamemode/vote-map/options.ts`. Depends: GAME-GAMEMODE-VOTE-MAP-R001, GAME-GAMEMODE-VOTE-MAP-R002. | `tests/game/gamemode-vote-map/change.test.ts::change_map_on_vote` (planned, unit): the row holds when this case passes. |

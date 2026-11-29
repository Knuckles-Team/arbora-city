# GAME-AI-EXPLORATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-EXPLORATION-R001 | Unit | Exercise the behaviour of: Explore an area. | The case passes and the game state matches the row. | `tests/game/ai-exploration/types.test.ts::explore_an_area` (planned) |
| T-1002 | GAME-AI-EXPLORATION-R002 | Unit | Exercise the behaviour of: Discover area. | The case passes and the game state matches the row. | `tests/game/ai-exploration/explore.test.ts::discover_area` (planned) |
| T-1003 | GAME-AI-EXPLORATION-R003 | Unit | Exercise the behaviour of: Track area coverage. | The case passes and the game state matches the row. | `tests/game/ai-exploration/track.test.ts::track_area_coverage` (planned) |
| T-1004 | GAME-AI-EXPLORATION-R004 | Unit | Exercise the behaviour of: Share discovered areas. | The case passes and the game state matches the row. | `tests/game/ai-exploration/share.test.ts::share_discovered_areas` (planned) |

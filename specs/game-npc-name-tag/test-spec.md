# GAME-NPC-NAME-TAG — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-NAME-TAG-R001 | Integration | Exercise the behaviour of: Render NPC name tag. | The case passes and the game state matches the row. | `tests/game/npc/test-name-tag.test.ts::Name tag rendering should render a name tag` |
| T-1002 | GAME-NPC-NAME-TAG-R002 | Integration | Exercise the behaviour of: Distance cull name tags. | The case passes and the game state matches the row. | `tests/game/npc/test-name-tag.test.ts::Distance culling should cull distant name tags` |
| T-1003 | GAME-NPC-NAME-TAG-R003 | Integration | Exercise the behaviour of: Customize name tag style. | The case passes and the game state matches the row. | `tests/game/npc/test-name-tag.test.ts::Name tag styling should customize name tag style` |
| T-1004 | GAME-NPC-NAME-TAG-R004 | Integration | Exercise the behaviour of: Track name tag position. | The case passes and the game state matches the row. | `tests/game/npc/test-name-tag.test.ts::Position tracking should track position` |

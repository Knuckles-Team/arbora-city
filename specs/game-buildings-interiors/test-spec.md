# GAME-BUILDINGS-INTERIORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-INTERIORS-R001 | Contract | Generate rooms. | Rooms generated inside building. | `tests/game/buildings-interiors/test-001.test.ts` |
| T-1002 | GAME-BUILDINGS-INTERIORS-R002 | Contract | Move between rooms. | Player moves to new room. | `tests/game/buildings-interiors/test-002.test.ts` |
| T-1003 | GAME-BUILDINGS-INTERIORS-R003 | Contract | Place furniture. | Furniture placed in room. | `tests/game/buildings-interiors/test-003.test.ts` |
| T-1004 | GAME-BUILDINGS-INTERIORS-R004 | Contract | Interact with object. | Interaction triggered. | `tests/game/buildings-interiors/test-004.test.ts` |
| T-1005 | GAME-BUILDINGS-INTERIORS-R005 | Contract | Open door. | Door opens. | `tests/game/buildings-interiors/test-005.test.ts` |
| T-1006 | GAME-BUILDINGS-INTERIORS-R006 | Contract | Light room. | Room illuminated. | `tests/game/buildings-interiors/test-006.test.ts` |
| T-1007 | GAME-BUILDINGS-INTERIORS-R007 | Contract | Spawn NPC. | NPC spawned in room. | `tests/game/buildings-interiors/test-007.test.ts` |
| T-1008 | GAME-BUILDINGS-INTERIORS-R008 | Contract | Check visibility. | Visibility determined. | `tests/game/buildings-interiors/test-008.test.ts` |

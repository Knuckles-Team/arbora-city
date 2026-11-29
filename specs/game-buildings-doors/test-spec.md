# GAME-BUILDINGS-DOORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-DOORS-R001 | Contract | Interact with door. | Door opens. | `tests/game/buildings-doors/test-001.test.ts` |
| T-1002 | GAME-BUILDINGS-DOORS-R002 | Contract | Close door. | Door closes. | `tests/game/buildings-doors/test-002.test.ts` |
| T-1003 | GAME-BUILDINGS-DOORS-R003 | Contract | Lock door. | Door locked. | `tests/game/buildings-doors/test-003.test.ts` |
| T-1004 | GAME-BUILDINGS-DOORS-R004 | Contract | Unlock door. | Door unlocked. | `tests/game/buildings-doors/test-004.test.ts` |
| T-1005 | GAME-BUILDINGS-DOORS-R005 | Contract | Jam door. | Door jammed. | `tests/game/buildings-doors/test-005.test.ts` |
| T-1006 | GAME-BUILDINGS-DOORS-R006 | Contract | Destroy door. | Door destroyed. | `tests/game/buildings-doors/test-006.test.ts` |
| T-1007 | GAME-BUILDINGS-DOORS-R007 | Contract | Open door. | Door closes automatically. | `tests/game/buildings-doors/test-007.test.ts` |
| T-1008 | GAME-BUILDINGS-DOORS-R008 | Contract | Open door. | Door sound played. | `tests/game/buildings-doors/test-008.test.ts` |

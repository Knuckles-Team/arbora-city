# GAME-PHYSICS-PARTICLE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-PARTICLE-R001 | Contract | Update. | Position updated. | `tests/game/physics-particle/test-001.test.ts` |
| T-1002 | GAME-PHYSICS-PARTICLE-R002 | Contract | Detect. | Collision detected. | `tests/game/physics-particle/test-002.test.ts` |
| T-1003 | GAME-PHYSICS-PARTICLE-R003 | Contract | Apply. | Forces applied. | `tests/game/physics-particle/test-003.test.ts` |
| T-1004 | GAME-PHYSICS-PARTICLE-R004 | Contract | Manage. | Lifecycle managed. | `tests/game/physics-particle/test-004.test.ts` |

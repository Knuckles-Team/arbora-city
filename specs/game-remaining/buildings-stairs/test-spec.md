# GAME-BUILDINGS-STAIRS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-STAIRS-R001 | Contract | Generate stairs. | Stairs placed in building. | `buildings-stairs/test-001.ts` |
| T-1002 | GAME-BUILDINGS-STAIRS-R002 | Contract | Place elevator. | Elevator placed. | `buildings-stairs/test-002.ts` |
| T-1003 | GAME-BUILDINGS-STAIRS-R003 | Contract | Walk on stairs. | Player moves between floors. | `buildings-stairs/test-003.ts` |
| T-1004 | GAME-BUILDINGS-STAIRS-R004 | Contract | Enter elevator. | Player rides elevator. | `buildings-stairs/test-004.ts` |
| T-1005 | GAME-BUILDINGS-STAIRS-R005 | Contract | Call elevator. | Elevator summoned. | `buildings-stairs/test-005.ts` |
| T-1006 | GAME-BUILDINGS-STAIRS-R006 | Contract | Count floors. | Floor count returned. | `buildings-stairs/test-006.ts` |

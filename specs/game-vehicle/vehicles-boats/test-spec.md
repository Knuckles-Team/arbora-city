# GAME-VEHICLES-BOATS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLES-BOATS-R001 | Contract | Define boat. | Boat type created. | `vehicles-boats/test-001.ts` |
| T-1002 | GAME-VEHICLES-BOATS-R002 | Contract | Enter boat. | Player entered boat. | `vehicles-boats/test-002.ts` |
| T-1003 | GAME-VEHICLES-BOATS-R003 | Contract | Exit boat. | Player exited boat. | `vehicles-boats/test-003.ts` |
| T-1004 | GAME-VEHICLES-BOATS-R004 | Contract | Steer boat. | Boat turns. | `vehicles-boats/test-004.ts` |
| T-1005 | GAME-VEHICLES-BOATS-R005 | Contract | Throttle boat. | Boat moves. | `vehicles-boats/test-005.ts` |
| T-1006 | GAME-VEHICLES-BOATS-R006 | Contract | Calculate resistance. | Resistance applied. | `vehicles-boats/test-006.ts` |
| T-1007 | GAME-VEHICLES-BOATS-R007 | Contract | Spawn passengers. | Passengers spawned. | `vehicles-boats/test-007.ts` |
| T-1008 | GAME-VEHICLES-BOATS-R008 | Contract | Boat hits. | Collision handled. | `vehicles-boats/test-008.ts` |

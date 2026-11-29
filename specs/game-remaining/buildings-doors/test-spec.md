# GAME-BUILDINGS-DOORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDINGS-DOORS-R001 | Contract | Interact with door. | Door opens. | `buildings-doors/test-001.ts` |
| T-1002 | GAME-BUILDINGS-DOORS-R002 | Contract | Close door. | Door closes. | `buildings-doors/test-002.ts` |
| T-1003 | GAME-BUILDINGS-DOORS-R003 | Contract | Lock door. | Door locked. | `buildings-doors/test-003.ts` |
| T-1004 | GAME-BUILDINGS-DOORS-R004 | Contract | Unlock door. | Door unlocked. | `buildings-doors/test-004.ts` |
| T-1005 | GAME-BUILDINGS-DOORS-R005 | Contract | Jam door. | Door jammed. | `buildings-doors/test-005.ts` |
| T-1006 | GAME-BUILDINGS-DOORS-R006 | Contract | Destroy door. | Door destroyed. | `buildings-doors/test-006.ts` |
| T-1007 | GAME-BUILDINGS-DOORS-R007 | Contract | Open door. | Door closes automatically. | `buildings-doors/test-007.ts` |
| T-1008 | GAME-BUILDINGS-DOORS-R008 | Contract | Open door. | Door sound played. | `buildings-doors/test-008.ts` |

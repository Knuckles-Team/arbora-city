# GAME-PHYSICS-EXPLOSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-EXPLOSION-R001 | Contract | Calculate. | Radius calculated. | `physics-explosion/test-001.ts` |
| T-1002 | GAME-PHYSICS-EXPLOSION-R002 | Contract | Apply. | Force applied. | `physics-explosion/test-002.ts` |
| T-1003 | GAME-PHYSICS-EXPLOSION-R003 | Contract | Calculate. | Damage calculated. | `physics-explosion/test-003.ts` |
| T-1004 | GAME-PHYSICS-EXPLOSION-R004 | Contract | Propagate. | Shockwave propagates. | `physics-explosion/test-004.ts` |
| T-1005 | GAME-PHYSICS-EXPLOSION-R005 | Contract | Destroy. | Objects destroyed. | `physics-explosion/test-005.ts` |

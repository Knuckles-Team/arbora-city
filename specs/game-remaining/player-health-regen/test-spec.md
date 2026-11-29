# GAME-PLAYER-HEALTH-REGEN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-HEALTH-REGEN-R001 | Contract | Set. | Rate set. | `player-health-regen/test-001.ts` |
| T-1002 | GAME-PLAYER-HEALTH-REGEN-R002 | Contract | Start. | Regen started. | `player-health-regen/test-002.ts` |
| T-1003 | GAME-PLAYER-HEALTH-REGEN-R003 | Contract | Damage. | Regen paused. | `player-health-regen/test-003.ts` |
| T-1004 | GAME-PLAYER-HEALTH-REGEN-R004 | Contract | Item. | Rate increased. | `player-health-regen/test-004.ts` |

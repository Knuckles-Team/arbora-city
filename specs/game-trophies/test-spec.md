# GAME-TROPHIES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TROPHIES-R001 | Contract | Unlock a trophy. | Trophy unlocked. | `trophies/test-001.ts` |
| T-1002 | GAME-TROPHIES-R002 | Contract | Display trophies. | Unlocked trophies shown. | `trophies/test-002.ts` |
| T-1003 | GAME-TROPHIES-R003 | Contract | Sync trophies. | Trophy progress synchronized. | `trophies/test-003.ts` |
| T-1004 | GAME-TROPHIES-R004 | Contract | Check trophy. | Status returned. | `trophies/test-004.ts` |
| T-1005 | GAME-TROPHIES-R005 | Contract | Complete task. | Trophy earned. | `trophies/test-005.ts` |
| T-1006 | GAME-TROPHIES-R006 | Contract | Display trophies. | Rarity shown. | `trophies/test-006.ts` |

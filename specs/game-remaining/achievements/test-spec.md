# GAME-ACHIEVEMENTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ACHIEVEMENTS-R001 | Contract | Define an achievement. | Achievement created. | `achievements/test-001.ts` |
| T-1002 | GAME-ACHIEVEMENTS-R002 | Contract | Check an achievement. | Achievement status returned. | `achievements/test-002.ts` |
| T-1003 | GAME-ACHIEVEMENTS-R003 | Contract | Unlock an achievement. | Achievement unlocked. | `achievements/test-003.ts` |
| T-1004 | GAME-ACHIEVEMENTS-R004 | Contract | Display achievements. | Unlocked achievements shown. | `achievements/test-004.ts` |
| T-1005 | GAME-ACHIEVEMENTS-R005 | Contract | Track progress. | Progress displayed. | `achievements/test-005.ts` |
| T-1006 | GAME-ACHIEVEMENTS-R006 | Contract | Unlock achievement. | Reward granted. | `achievements/test-006.ts` |
| T-1007 | GAME-ACHIEVEMENTS-R007 | Contract | Unlock achievement. | Notification displayed. | `achievements/test-007.ts` |
| T-1008 | GAME-ACHIEVEMENTS-R008 | Contract | Apply filter. | Filtered achievement list shown. | `achievements/test-008.ts` |

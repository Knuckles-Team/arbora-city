# GAME-WANTED-LEVELS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WANTED-LEVELS-R001 | Contract | Player commits crime. | Wanted level increased. | `wanted-levels/test-001.ts` |
| T-1002 | GAME-WANTED-LEVELS-R002 | Contract | Timer expires. | Wanted level decreased. | `wanted-levels/test-002.ts` |
| T-1003 | GAME-WANTED-LEVELS-R003 | Contract | Update wanted level. | Wanted stars displayed. | `wanted-levels/test-003.ts` |
| T-1004 | GAME-WANTED-LEVELS-R004 | Contract | Wanted level increase. | Law enforcement spawned. | `wanted-levels/test-004.ts` |
| T-1005 | GAME-WANTED-LEVELS-R005 | Contract | Player escapes all enforcement. | Wanted level cleared. | `wanted-levels/test-005.ts` |
| T-1006 | GAME-WANTED-LEVELS-R006 | Contract | Player commits crime. | Wanted increase calculated. | `wanted-levels/test-006.ts` |
| T-1007 | GAME-WANTED-LEVELS-R007 | Contract | Track evasion time. | Wanted decay calculated. | `wanted-levels/test-007.ts` |
| T-1008 | GAME-WANTED-LEVELS-R008 | Contract | Query wanted. | Wanted level returned. | `wanted-levels/test-008.ts` |

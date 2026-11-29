# GAME-UI-PAUSE-MENU — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-UI-PAUSE-MENU-R001 | Contract | Trigger. | Menu shown. | `ui-pause-menu/test-001.ts` |
| T-1002 | GAME-UI-PAUSE-MENU-R002 | Contract | Resume. | Game resumed. | `ui-pause-menu/test-002.ts` |
| T-1003 | GAME-UI-PAUSE-MENU-R003 | Contract | Save and quit. | Game saved and quit. | `ui-pause-menu/test-003.ts` |
| T-1004 | GAME-UI-PAUSE-MENU-R004 | Contract | Quit. | Returned to menu. | `ui-pause-menu/test-004.ts` |
| T-1005 | GAME-UI-PAUSE-MENU-R005 | Contract | Settings. | Settings opened. | `ui-pause-menu/test-005.ts` |

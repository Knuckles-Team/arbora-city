# GAME-HUD-NOTIFICATIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-NOTIFICATIONS-R001 | Contract | Show. | Notification shown. | `hud-notifications/test-001.ts` |
| T-1002 | GAME-HUD-NOTIFICATIONS-R002 | Contract | Dismiss. | Notification dismissed. | `hud-notifications/test-002.ts` |
| T-1003 | GAME-HUD-NOTIFICATIONS-R003 | Contract | Auto-dismiss. | Notification auto-dismissed. | `hud-notifications/test-003.ts` |
| T-1004 | GAME-HUD-NOTIFICATIONS-R004 | Contract | Queue. | Notification queued. | `hud-notifications/test-004.ts` |
| T-1005 | GAME-HUD-NOTIFICATIONS-R005 | Contract | Priority. | Priority notification shown. | `hud-notifications/test-005.ts` |
| T-1006 | GAME-HUD-NOTIFICATIONS-R006 | Contract | Custom. | Text set. | `hud-notifications/test-006.ts` |

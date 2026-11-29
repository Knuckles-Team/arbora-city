# GAME-UI-NOTIFICATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-UI-NOTIFICATION-R001 | Contract | Create. | Notification created. | `ui-notification/test-001.ts` |
| T-1002 | GAME-UI-NOTIFICATION-R002 | Contract | Display. | Notification displayed. | `ui-notification/test-002.ts` |
| T-1003 | GAME-UI-NOTIFICATION-R003 | Contract | Queue. | Queue managed. | `ui-notification/test-003.ts` |
| T-1004 | GAME-UI-NOTIFICATION-R004 | Contract | Dismiss. | Notification dismissed. | `ui-notification/test-004.ts` |
| T-1005 | GAME-UI-NOTIFICATION-R005 | Contract | Timeout. | Notification expired. | `ui-notification/test-005.ts` |

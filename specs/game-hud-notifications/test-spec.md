# GAME-HUD-NOTIFICATIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-NOTIFICATIONS-R001 | Unit | Exercise the behaviour of: Show a notification. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-NOTIFICATIONS-R002 | Unit | Exercise the behaviour of: Dismiss a notification. | The case passes and the game state matches the row. | `tests/game/hud-notifications/dismiss.test.ts::dismiss_a_notification` (planned) |
| T-1003 | GAME-HUD-NOTIFICATIONS-R003 | Unit | Exercise the behaviour of: Auto-dismiss notification. | The case passes and the game state matches the row. | `tests/game/hud-notifications/autodismiss.test.ts::auto_dismiss_notification` (planned) |
| T-1004 | GAME-HUD-NOTIFICATIONS-R004 | Unit | Exercise the behaviour of: Queue notifications. | The case passes and the game state matches the row. | `tests/game/hud-notifications/queue.test.ts::queue_notifications` (planned) |
| T-1005 | GAME-HUD-NOTIFICATIONS-R005 | Unit | Exercise the behaviour of: Priority notification. | The case passes and the game state matches the row. | `tests/game/hud-notifications/priority.test.ts::priority_notification` (planned) |
| T-1006 | GAME-HUD-NOTIFICATIONS-R006 | Unit | Exercise the behaviour of: Custom notification text. | The case passes and the game state matches the row. | `tests/game/hud-notifications/custom.test.ts::custom_notification_text` (planned) |

# GAME-HUD-NOTIFICATION-TYPES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-NOTIFICATION-TYPES-R001 | Unit | Exercise the behaviour of: Classify notification. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-NOTIFICATION-TYPES-R002 | Unit | Exercise the behaviour of: Set notification icon. | The case passes and the game state matches the row. | `tests/game/hud-notif-types/icon.test.ts::set_notification_icon` (planned) |
| T-1003 | GAME-HUD-NOTIFICATION-TYPES-R003 | Unit | Exercise the behaviour of: Order by priority. | The case passes and the game state matches the row. | `tests/game/hud-notif-types/priority.test.ts::order_by_priority` (planned) |

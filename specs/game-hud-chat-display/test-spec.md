# GAME-HUD-CHAT-DISPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-CHAT-DISPLAY-R001 | Unit | Exercise the behaviour of: Render chat message. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-CHAT-DISPLAY-R002 | Unit | Exercise the behaviour of: Format chat by source. | The case passes and the game state matches the row. | `tests/game/hud-chat-display/format.test.ts::format_chat_by_source` (planned) |
| T-1003 | GAME-HUD-CHAT-DISPLAY-R003 | Unit | Exercise the behaviour of: Store chat history. | The case passes and the game state matches the row. | `tests/game/hud-chat-display/history.test.ts::store_chat_history` (planned) |
| T-1004 | GAME-HUD-CHAT-DISPLAY-R004 | Unit | Exercise the behaviour of: Scroll chat. | The case passes and the game state matches the row. | `tests/game/hud-chat-display/scroll.test.ts::scroll_chat` (planned) |

# GAME-HUD-CHAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-CHAT-R001 | Unit | Exercise the behaviour of: Display a chat message. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-CHAT-R002 | Unit | Exercise the behaviour of: Accept chat input. | The case passes and the game state matches the row. | `tests/game/hud-chat/input.test.ts::accept_chat_input` (planned) |
| T-1003 | GAME-HUD-CHAT-R003 | Unit | Exercise the behaviour of: Send a chat message. | The case passes and the game state matches the row. | `tests/game/hud-chat/send.test.ts::send_a_chat_message` (planned) |
| T-1004 | GAME-HUD-CHAT-R004 | Unit | Exercise the behaviour of: Switch chat channel. | The case passes and the game state matches the row. | `tests/game/hud-chat/channel.test.ts::switch_chat_channel` (planned) |
| T-1005 | GAME-HUD-CHAT-R005 | Unit | Exercise the behaviour of: Store chat history. | The case passes and the game state matches the row. | `tests/game/hud-chat/history.test.ts::store_chat_history` (planned) |
| T-1006 | GAME-HUD-CHAT-R006 | Unit | Exercise the behaviour of: Filter chat. | The case passes and the game state matches the row. | `tests/game/hud-chat/filter.test.ts::filter_chat` (planned) |
| T-1007 | GAME-HUD-CHAT-R007 | Unit | Exercise the behaviour of: Show sender name. | The case passes and the game state matches the row. | `tests/game/hud-chat/name.test.ts::show_sender_name` (planned) |
| T-1008 | GAME-HUD-CHAT-R008 | Unit | Exercise the behaviour of: Auto-scroll chat. | The case passes and the game state matches the row. | `tests/game/hud-chat/scroll.test.ts::auto_scroll_chat` (planned) |

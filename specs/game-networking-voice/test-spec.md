# GAME-NETWORKING-VOICE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-VOICE-R001 | Unit | Exercise the behaviour of: Initiate a voice stream. | The case passes and the game state matches the row. | `tests/game/networking-voice/index.test.ts::initiate_a_voice_stream` (planned) |
| T-1002 | GAME-NETWORKING-VOICE-R002 | Unit | Exercise the behaviour of: Receive a voice stream. | The case passes and the game state matches the row. | `tests/game/networking-voice/stream.test.ts::receive_a_voice_stream` (planned) |
| T-1003 | GAME-NETWORKING-VOICE-R003 | Unit | Exercise the behaviour of: Toggle push-to-talk. | The case passes and the game state matches the row. | `tests/game/networking-voice/ptt.test.ts::toggle_push_to_talk` (planned) |
| T-1004 | GAME-NETWORKING-VOICE-R004 | Unit | Exercise the behaviour of: Join a voice channel. | The case passes and the game state matches the row. | `tests/game/networking-voice/channel.test.ts::join_a_voice_channel` (planned) |
| T-1005 | GAME-NETWORKING-VOICE-R005 | Unit | Exercise the behaviour of: Leave a voice channel. | The case passes and the game state matches the row. | `tests/game/networking-voice/channel.test.ts::leave_a_voice_channel` (planned) |
| T-1006 | GAME-NETWORKING-VOICE-R006 | Unit | Exercise the behaviour of: Mute and unmute. | The case passes and the game state matches the row. | `tests/game/networking-voice/mute.test.ts::mute_and_unmute` (planned) |
| T-1007 | GAME-NETWORKING-VOICE-R007 | Unit | Exercise the behaviour of: Voice spatialization. | The case passes and the game state matches the row. | `tests/game/networking-voice/spatial.test.ts::voice_spatialization` (planned) |
| T-1008 | GAME-NETWORKING-VOICE-R008 | Unit | Exercise the behaviour of: Voice activity detection. | The case passes and the game state matches the row. | `tests/game/networking-voice/vad.test.ts::voice_activity_detection` (planned) |
| T-1009 | GAME-NETWORKING-VOICE-R009 | Unit | Exercise the behaviour of: Adjust voice volume. | The case passes and the game state matches the row. | `tests/game/networking-voice/volume.test.ts::adjust_voice_volume` (planned) |
| T-1010 | GAME-NETWORKING-VOICE-R010 | Unit | Exercise the behaviour of: Echo cancellation. | The case passes and the game state matches the row. | `tests/game/networking-voice/echo.test.ts::echo_cancellation` (planned) |

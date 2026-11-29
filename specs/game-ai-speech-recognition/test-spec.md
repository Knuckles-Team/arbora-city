# GAME-AI-SPEECH-RECOGNITION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-SPEECH-RECOGNITION-R001 | Unit | Exercise the behaviour of: Capture voice input. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/types.test.ts::capture_voice_input` (planned) |
| T-1002 | GAME-AI-SPEECH-RECOGNITION-R002 | Unit | Exercise the behaviour of: Convert speech to text. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/recognition.test.ts::convert_speech_to_text` (planned) |
| T-1003 | GAME-AI-SPEECH-RECOGNITION-R003 | Unit | Exercise the behaviour of: Match a voice command. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/audio-input.test.ts::match_a_voice_command` (planned) |
| T-1004 | GAME-AI-SPEECH-RECOGNITION-R004 | Unit | Exercise the behaviour of: Execute a voice command. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/execute.test.ts::execute_a_voice_command` (planned) |
| T-1005 | GAME-AI-SPEECH-RECOGNITION-R005 | Unit | Exercise the behaviour of: Define a voice command. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/define.test.ts::define_a_voice_command` (planned) |
| T-1006 | GAME-AI-SPEECH-RECOGNITION-R006 | Unit | Exercise the behaviour of: Show recognition feedback. | The case passes and the game state matches the row. | `tests/game/ai-speech-recognition/feedback.test.ts::show_recognition_feedback` (planned) |

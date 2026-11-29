# GAME-NETWORKING-VOICE-ACT — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NETWORKING-VOICE-ACT-R001` | **Set activation type.** The game sets the voice activation type (push-to-talk or voice-activated). Caller chain: `src/game/networking/networking/index.ts` -> `src/game/networking/networking/voice-activation/type.ts` -> `ActivationTypeSetter`. Shape: `src/game/networking/networking/voice-activation/type.ts` exports `ActivationType`, `ActivationTypeSetter`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/net-voice-activation/type.test.ts::set_activation_type` (planned, unit): the row holds when this case passes. |
| `GAME-NETWORKING-VOICE-ACT-R002` | **Set activation threshold.** The game sets the microphone sensitivity threshold. Caller chain: `src/game/networking/networking/index.ts` -> `src/game/networking/networking/voice-activation/threshold.ts` -> `ThresholdSetter`. Shape: `src/game/networking/networking/voice-activation/threshold.ts` exports `ThresholdSetter`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/net-voice-activation/threshold.test.ts::set_activation_threshold` (planned, unit): the row holds when this case passes. |
| `GAME-NETWORKING-VOICE-ACT-R003` | **Toggle voice activation.** The game toggles voice activation on and off. Caller chain: `src/game/networking/networking/index.ts` -> `src/game/networking/networking/voice-activation/toggle.ts` -> `VoiceActivationToggle`. Shape: `src/game/networking/networking/voice-activation/toggle.ts` exports `VoiceActivationToggle`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/net-voice-activation/toggle.test.ts::toggle_voice_activation` (planned, unit): the row holds when this case passes. |

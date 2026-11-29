# GAME-SETTINGS-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SETTINGS-AUDIO-R001 | Contract | Set master. | Volume set. | `settings-audio/test-001.ts` |
| T-1002 | GAME-SETTINGS-AUDIO-R002 | Contract | Set music. | Volume set. | `settings-audio/test-002.ts` |
| T-1003 | GAME-SETTINGS-AUDIO-R003 | Contract | Set SFX. | Volume set. | `settings-audio/test-003.ts` |
| T-1004 | GAME-SETTINGS-AUDIO-R004 | Contract | Set voice. | Volume set. | `settings-audio/test-004.ts` |
| T-1005 | GAME-SETTINGS-AUDIO-R005 | Contract | Toggle mute. | Mute toggled. | `settings-audio/test-005.ts` |
| T-1006 | GAME-SETTINGS-AUDIO-R006 | Contract | Save. | Settings saved. | `settings-audio/test-006.ts` |
| T-1007 | GAME-SETTINGS-AUDIO-R007 | Contract | Load. | Settings loaded. | `settings-audio/test-007.ts` |
| T-1008 | GAME-SETTINGS-AUDIO-R008 | Contract | Apply preset. | Preset applied. | `settings-audio/test-008.ts` |

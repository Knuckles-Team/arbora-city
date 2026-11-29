# GAME-NETWORKING-VOICE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-VOICE-R001 | Contract | Initiate voice stream. | WebRTC stream initiated. | `networking-voice/test-001.ts` |
| T-1002 | GAME-NETWORKING-VOICE-R002 | Contract | Receive voice stream. | Audio decoded and played. | `networking-voice/test-002.ts` |
| T-1003 | GAME-NETWORKING-VOICE-R003 | Contract | Toggle push-to-talk. | Voice active while held, muted otherwise. | `networking-voice/test-003.ts` |
| T-1004 | GAME-NETWORKING-VOICE-R004 | Contract | Join a voice channel. | Player joined and can speak. | `networking-voice/test-004.ts` |
| T-1005 | GAME-NETWORKING-VOICE-R005 | Contract | Leave a voice channel. | Player removed from channel. | `networking-voice/test-005.ts` |
| T-1006 | GAME-NETWORKING-VOICE-R006 | Contract | Mute microphone. | Microphone muted for all listeners. | `networking-voice/test-006.ts` |
| T-1007 | GAME-NETWORKING-VOICE-R007 | Contract | Position a player in world. | Voice spatialized to correct direction and distance. | `networking-voice/test-007.ts` |
| T-1008 | GAME-NETWORKING-VOICE-R008 | Contract | Player speaks. | Only active speech transmitted. | `networking-voice/test-008.ts` |
| T-1009 | GAME-NETWORKING-VOICE-R009 | Contract | Adjust player voice volume. | Voice volume adjusted. | `networking-voice/test-009.ts` |
| T-1010 | GAME-NETWORKING-VOICE-R010 | Contract | Play and record simultaneously. | Echo reduced by cancellation. | `networking-voice/test-010.ts` |

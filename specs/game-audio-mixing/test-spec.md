# GAME-AUDIO-MIXING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-MIXING-R001 | Contract | Mix. | Channels mixed. | `audio-mixing/test-001.ts` |
| T-1002 | GAME-AUDIO-MIXING-R002 | Contract | Apply. | Envelope applied. | `audio-mixing/test-002.ts` |
| T-1003 | GAME-AUDIO-MIXING-R003 | Contract | Duck. | Audio ducked. | `audio-mixing/test-003.ts` |
| T-1004 | GAME-AUDIO-MIXING-R004 | Contract | Prioritize. | Prioritized. | `audio-mixing/test-004.ts` |
| T-1005 | GAME-AUDIO-MIXING-R005 | Contract | Crossfade. | Crossfade played. | `audio-mixing/test-005.ts` |

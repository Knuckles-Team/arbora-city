# GAME-WEATHER-IMPACT-GAME — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-IMPACT-GAME-R001 | Contract | Rain. | Traction reduced. | `weather-impact-gameplay/test-001.ts` |
| T-1002 | GAME-WEATHER-IMPACT-GAME-R002 | Contract | Fog. | Visibility reduced. | `weather-impact-gameplay/test-002.ts` |
| T-1003 | GAME-WEATHER-IMPACT-GAME-R003 | Contract | Snow. | Movement slowed. | `weather-impact-gameplay/test-003.ts` |
| T-1004 | GAME-WEATHER-IMPACT-GAME-R004 | Contract | Rain. | Sound travels further. | `weather-impact-gameplay/test-004.ts` |
| T-1005 | GAME-WEATHER-IMPACT-GAME-R005 | Contract | Rain. | Range reduced. | `weather-impact-gameplay/test-005.ts` |

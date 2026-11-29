# GAME-WEATHER-TIME — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-TIME-R001 | Contract | Progress time. | Time advances. | `weather-time/test-001.ts` |
| T-1002 | GAME-WEATHER-TIME-R002 | Contract | Render sunrise. | Sunrise visual shown. | `weather-time/test-002.ts` |
| T-1003 | GAME-WEATHER-TIME-R003 | Contract | Render sunset. | Sunset visual shown. | `weather-time/test-003.ts` |
| T-1004 | GAME-WEATHER-TIME-R004 | Contract | Adjust light. | Ambient light adjusted. | `weather-time/test-004.ts` |
| T-1005 | GAME-WEATHER-TIME-R005 | Contract | Adjust sun. | Sun position updated. | `weather-time/test-005.ts` |
| T-1006 | GAME-WEATHER-TIME-R006 | Contract | Enable night vision. | Night vision active. | `weather-time/test-006.ts` |
| T-1007 | GAME-WEATHER-TIME-R007 | Contract | Track moon. | Moon phase tracked. | `weather-time/test-007.ts` |
| T-1008 | GAME-WEATHER-TIME-R008 | Contract | Time changes. | NPC behavior adjusted. | `weather-time/test-008.ts` |

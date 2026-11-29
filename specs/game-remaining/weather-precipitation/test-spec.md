# GAME-WEATHER-PRECIPITATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-PRECIPITATION-R001 | Contract | Generate rain. | Rain particles generated. | `weather-precipitation/test-001.ts` |
| T-1002 | GAME-WEATHER-PRECIPITATION-R002 | Contract | Generate snow. | Snow particles generated. | `weather-precipitation/test-002.ts` |
| T-1003 | GAME-WEATHER-PRECIPITATION-R003 | Contract | Apply physics. | Particle physics applied. | `weather-precipitation/test-003.ts` |
| T-1004 | GAME-WEATHER-PRECIPITATION-R004 | Contract | Render particles. | Particles rendered. | `weather-precipitation/test-004.ts` |
| T-1005 | GAME-WEATHER-PRECIPITATION-R005 | Contract | Rain active. | Wet surface effect applied. | `weather-precipitation/test-005.ts` |
| T-1006 | GAME-WEATHER-PRECIPITATION-R006 | Contract | Rain active. | Puddles formed. | `weather-precipitation/test-006.ts` |
| T-1007 | GAME-WEATHER-PRECIPITATION-R007 | Contract | Snow active. | Snow accumulates. | `weather-precipitation/test-007.ts` |
| T-1008 | GAME-WEATHER-PRECIPITATION-R008 | Contract | Check collision. | Collision detected. | `weather-precipitation/test-008.ts` |

# GAME-WEATHER-SYSTEM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-SYSTEM-R001 | Contract | Set clear. | Clear sky active. | `weather-system/test-001.ts` |
| T-1002 | GAME-WEATHER-SYSTEM-R002 | Contract | Set cloudy. | Clouds active. | `weather-system/test-002.ts` |
| T-1003 | GAME-WEATHER-SYSTEM-R003 | Contract | Set rain. | Rain active. | `weather-system/test-003.ts` |
| T-1004 | GAME-WEATHER-SYSTEM-R004 | Contract | Set snow. | Snow active. | `weather-system/test-004.ts` |
| T-1005 | GAME-WEATHER-SYSTEM-R005 | Contract | Set fog. | Fog active. | `weather-system/test-005.ts` |
| T-1006 | GAME-WEATHER-SYSTEM-R006 | Contract | Set storm. | Storm active. | `weather-system/test-006.ts` |
| T-1007 | GAME-WEATHER-SYSTEM-R007 | Contract | Transition weather. | Weather transitions smoothly. | `weather-system/test-007.ts` |
| T-1008 | GAME-WEATHER-SYSTEM-R008 | Contract | Select random. | Weather type selected. | `weather-system/test-008.ts` |
| T-1009 | GAME-WEATHER-SYSTEM-R009 | Contract | Weather active. | Gameplay modified. | `weather-system/test-009.ts` |
| T-1010 | GAME-WEATHER-SYSTEM-R010 | Contract | Set duration. | Duration applied. | `weather-system/test-010.ts` |

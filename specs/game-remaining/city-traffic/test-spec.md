# GAME-CITY-TRAFFIC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-TRAFFIC-R001 | Contract | Generate. | Traffic generated. | `city-traffic/test-001.ts` |
| T-1002 | GAME-CITY-TRAFFIC-R002 | Contract | Simulate. | Vehicles move. | `city-traffic/test-002.ts` |
| T-1003 | GAME-CITY-TRAFFIC-R003 | Contract | Handle. | Traffic handled. | `city-traffic/test-003.ts` |
| T-1004 | GAME-CITY-TRAFFIC-R004 | Contract | Simulate. | Lights simulated. | `city-traffic/test-004.ts` |
| T-1005 | GAME-CITY-TRAFFIC-R005 | Contract | Detect. | Congestion detected. | `city-traffic/test-005.ts` |
| T-1006 | GAME-CITY-TRAFFIC-R006 | Contract | Reroute. | Traffic rerouted. | `city-traffic/test-006.ts` |

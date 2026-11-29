# GAME-TELEMETRY-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TELEMETRY-CORE-R001 | Contract | Collect framerate. | Framerate collected. | `telemetry-core/test-001.ts` |
| T-1002 | GAME-TELEMETRY-CORE-R002 | Contract | Collect memory. | Memory collected. | `telemetry-core/test-002.ts` |
| T-1003 | GAME-TELEMETRY-CORE-R003 | Contract | Collect latency. | Latency collected. | `telemetry-core/test-003.ts` |
| T-1004 | GAME-TELEMETRY-CORE-R004 | Contract | Collect duration. | Duration collected. | `telemetry-core/test-004.ts` |
| T-1005 | GAME-TELEMETRY-CORE-R005 | Contract | Report. | Metrics reported. | `telemetry-core/test-005.ts` |
| T-1006 | GAME-TELEMETRY-CORE-R006 | Contract | Collect actions. | Actions collected. | `telemetry-core/test-006.ts` |
| T-1007 | GAME-TELEMETRY-CORE-R007 | Contract | Generate report. | Report generated. | `telemetry-core/test-007.ts` |
| T-1008 | GAME-TELEMETRY-CORE-R008 | Contract | Export. | Data exported. | `telemetry-core/test-008.ts` |

# GAME-JOIN-IP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-IP-R001 | Contract | Enter IP and port. | IP stored. | `join-ip/test-001.ts` |
| T-1002 | GAME-JOIN-IP-R002 | Contract | Connect by IP. | Connection established. | `join-ip/test-002.ts` |
| T-1003 | GAME-JOIN-IP-R003 | Contract | Validate IP. | IP format validated. | `join-ip/test-003.ts` |
| T-1004 | GAME-JOIN-IP-R004 | Contract | Initiate punch. | NAT punch attempted. | `join-ip/test-004.ts` |
| T-1005 | GAME-JOIN-IP-R005 | Contract | Connect to server. | IP saved to recent list. | `join-ip/test-005.ts` |
| T-1006 | GAME-JOIN-IP-R006 | Contract | Import list. | Server list imported. | `join-ip/test-006.ts` |
| T-1007 | GAME-JOIN-IP-R007 | Contract | Select saved IP. | Connection to saved IP. | `join-ip/test-007.ts` |
| T-1008 | GAME-JOIN-IP-R008 | Contract | Remove IP. | IP removed from list. | `join-ip/test-008.ts` |
| T-1009 | GAME-JOIN-IP-R009 | Contract | Connection times out. | Timeout handled. | `join-ip/test-009.ts` |
| T-1010 | GAME-JOIN-IP-R010 | Contract | Connection error. | Error handled. | `join-ip/test-010.ts` |

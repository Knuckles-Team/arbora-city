# GAME-MODES-CTF — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-CTF-R001 | Contract | Start CTF. | CTF mode started. | `game-modes-ctf/test-001.ts` |
| T-1002 | GAME-MODES-CTF-R002 | Contract | Place flags. | Flags placed. | `game-modes-ctf/test-002.ts` |
| T-1003 | GAME-MODES-CTF-R003 | Contract | Pickup flag. | Flag picked up. | `game-modes-ctf/test-003.ts` |
| T-1004 | GAME-MODES-CTF-R004 | Contract | Carry flag. | Flag carried. | `game-modes-ctf/test-004.ts` |
| T-1005 | GAME-MODES-CTF-R005 | Contract | Carrier dies. | Flag dropped. | `game-modes-ctf/test-005.ts` |
| T-1006 | GAME-MODES-CTF-R006 | Contract | Return flag. | Point scored. | `game-modes-ctf/test-006.ts` |
| T-1007 | GAME-MODES-CTF-R007 | Contract | Reset flags. | Flags reset. | `game-modes-ctf/test-007.ts` |
| T-1008 | GAME-MODES-CTF-R008 | Contract | End match. | Match ended. | `game-modes-ctf/test-008.ts` |

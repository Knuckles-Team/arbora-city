# GAME-SCALE-ARCHITECTURE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-ARCHITECTURE-R001 | Contract | Start mesh. | Servers meshed. | `scale-architecture/test-001.ts` |
| T-1002 | GAME-SCALE-ARCHITECTURE-R002 | Contract | Shard city. | City shards assigned. | `scale-architecture/test-002.ts` |
| T-1003 | GAME-SCALE-ARCHITECTURE-R003 | Contract | Player connects. | Player routed to shard. | `scale-architecture/test-003.ts` |
| T-1004 | GAME-SCALE-ARCHITECTURE-R004 | Contract | Sync state. | State synchronized. | `scale-architecture/test-004.ts` |
| T-1005 | GAME-SCALE-ARCHITECTURE-R005 | Contract | Player crosses shard. | Player transferred. | `scale-architecture/test-005.ts` |
| T-1006 | GAME-SCALE-ARCHITECTURE-R006 | Contract | Distribute NPCs. | NPCs distributed. | `scale-architecture/test-006.ts` |
| T-1007 | GAME-SCALE-ARCHITECTURE-R007 | Contract | Distribute AI players. | AI players distributed. | `scale-architecture/test-007.ts` |
| T-1008 | GAME-SCALE-ARCHITECTURE-R008 | Contract | Distribute humans. | Humans distributed. | `scale-architecture/test-008.ts` |
| T-1009 | GAME-SCALE-ARCHITECTURE-R009 | Contract | Check health. | Health data collected. | `scale-architecture/test-009.ts` |
| T-1010 | GAME-SCALE-ARCHITECTURE-R010 | Contract | Server fails. | Work redistributed. | `scale-architecture/test-010.ts` |
| T-1011 | GAME-SCALE-ARCHITECTURE-R011 | Contract | Scale mesh. | Servers added or removed. | `scale-architecture/test-011.ts` |
| T-1012 | GAME-SCALE-ARCHITECTURE-R012 | Contract | Send message. | Message delivered to target server. | `scale-architecture/test-012.ts` |

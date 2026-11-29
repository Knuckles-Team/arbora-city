# GAME-NETWORKING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-R001 | Contract | Open WebSocket. | Connection established. | `networking/test-001.ts` |
| T-1002 | GAME-NETWORKING-R002 | Contract | Serialize a message. | Message serialized to binary format. | `networking/test-002.ts` |
| T-1003 | GAME-NETWORKING-R003 | Contract | Receive binary message. | Message deserialized into object. | `networking/test-003.ts` |
| T-1004 | GAME-NETWORKING-R004 | Contract | Send reliable message. | Message acknowledged by receiver. | `networking/test-004.ts` |
| T-1005 | GAME-NETWORKING-R005 | Contract | Send unreliable message. | Message sent immediately without ack. | `networking/test-005.ts` |
| T-1006 | GAME-NETWORKING-R006 | Contract | Receive out-of-order messages. | Messages ordered by sequence number. | `networking/test-006.ts` |
| T-1007 | GAME-NETWORKING-R007 | Contract | Monitor sequence gaps. | Packet loss detected and logged. | `networking/test-007.ts` |
| T-1008 | GAME-NETWORKING-R008 | Contract | Detect lost message. | Message retransmitted. | `networking/test-008.ts` |
| T-1009 | GAME-NETWORKING-R009 | Contract | Compress a message. | Message compressed with size reduced. | `networking/test-009.ts` |
| T-1010 | GAME-NETWORKING-R010 | Contract | Close connection. | Connection closed with close frame. | `networking/test-010.ts` |

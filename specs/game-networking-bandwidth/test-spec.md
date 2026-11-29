# GAME-NETWORKING-BANDWIDTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-BANDWIDTH-R001 | Contract | Encode state delta. | Delta size smaller than full state. | `networking-bandwidth/test-001.ts` |
| T-1002 | GAME-NETWORKING-BANDWIDTH-R002 | Contract | Compress a message. | Compressed size is reduced. | `networking-bandwidth/test-002.ts` |
| T-1003 | GAME-NETWORKING-BANDWIDTH-R003 | Contract | Decompress a message. | Message restored to original state. | `networking-bandwidth/test-003.ts` |
| T-1004 | GAME-NETWORKING-BANDWIDTH-R004 | Contract | Exceed bandwidth limit. | Outgoing rate reduced to limit. | `networking-bandwidth/test-004.ts` |
| T-1005 | GAME-NETWORKING-BANDWIDTH-R005 | Contract | Congestion occurs. | Critical messages sent first. | `networking-bandwidth/test-005.ts` |
| T-1006 | GAME-NETWORKING-BANDWIDTH-R006 | Contract | Quantize a value. | Value reduced to fewer bits. | `networking-bandwidth/test-006.ts` |
| T-1007 | GAME-NETWORKING-BANDWIDTH-R007 | Contract | Batch messages. | Multiple messages combined into one packet. | `networking-bandwidth/test-007.ts` |
| T-1008 | GAME-NETWORKING-BANDWIDTH-R008 | Contract | Monitor bandwidth. | Usage tracked and reported. | `networking-bandwidth/test-008.ts` |

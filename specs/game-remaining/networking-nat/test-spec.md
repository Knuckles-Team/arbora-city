# GAME-NETWORKING-NAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-NAT-R001 | Contract | Query STUN server. | Public IP discovered. | `networking-nat/test-001.ts` |
| T-1002 | GAME-NETWORKING-NAT-R002 | Contract | Gather candidates. | Local candidates collected. | `networking-nat/test-002.ts` |
| T-1003 | GAME-NETWORKING-NAT-R003 | Contract | Create ICE offer. | Offer created and ready to exchange. | `networking-nat/test-003.ts` |
| T-1004 | GAME-NETWORKING-NAT-R004 | Contract | Accept ICE answer. | Connection setup completed. | `networking-nat/test-004.ts` |
| T-1005 | GAME-NETWORKING-NAT-R005 | Contract | Complete ICE handshake. | P2P data channel open. | `networking-nat/test-005.ts` |
| T-1006 | GAME-NETWORKING-NAT-R006 | Contract | P2P connection fails. | TURN relay connection established. | `networking-nat/test-006.ts` |
| T-1007 | GAME-NETWORKING-NAT-R007 | Contract | Monitor connection. | Connection quality metrics collected. | `networking-nat/test-007.ts` |
| T-1008 | GAME-NETWORKING-NAT-R008 | Contract | Peer disconnects. | Connection dropped and fallback initiated. | `networking-nat/test-008.ts` |

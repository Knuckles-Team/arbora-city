# GAME-SCALE-BUS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-BUS-R001 | Contract | Publish message. | Message published. | `scale-message-bus/test-001.ts` |
| T-1002 | GAME-SCALE-BUS-R002 | Contract | Subscribe. | Subscription created. | `scale-message-bus/test-002.ts` |
| T-1003 | GAME-SCALE-BUS-R003 | Contract | Receive. | Message received. | `scale-message-bus/test-003.ts` |
| T-1004 | GAME-SCALE-BUS-R004 | Contract | Route message. | Message routed. | `scale-message-bus/test-004.ts` |
| T-1005 | GAME-SCALE-BUS-R005 | Contract | Broadcast event. | Event broadcast. | `scale-message-bus/test-005.ts` |
| T-1006 | GAME-SCALE-BUS-R006 | Contract | Unsubscribe. | Subscription removed. | `scale-message-bus/test-006.ts` |
| T-1007 | GAME-SCALE-BUS-R007 | Contract | Acknowledge. | Message acknowledged. | `scale-message-bus/test-007.ts` |
| T-1008 | GAME-SCALE-BUS-R008 | Contract | Bus fails. | Failover handled. | `scale-message-bus/test-008.ts` |
| T-1009 | GAME-SCALE-BUS-R009 | Contract | Persist message. | Message persisted. | `scale-message-bus/test-009.ts` |
| T-1010 | GAME-SCALE-BUS-R010 | Contract | Send ordered messages. | Messages delivered in order. | `scale-message-bus/test-010.ts` |

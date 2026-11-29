# GAME-ITEMS-AMMO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-AMMO-R001 | Contract | Define ammo. | Ammo type created. | `items-ammo/test-001.ts` |
| T-1002 | GAME-ITEMS-AMMO-R002 | Contract | Pickup ammo. | Ammo added. | `items-ammo/test-002.ts` |
| T-1003 | GAME-ITEMS-AMMO-R003 | Contract | Fire weapon. | Ammo consumed. | `items-ammo/test-003.ts` |
| T-1004 | GAME-ITEMS-AMMO-R004 | Contract | Check count. | Count returned. | `items-ammo/test-004.ts` |
| T-1005 | GAME-ITEMS-AMMO-R005 | Contract | Show ammo. | Ammo shown. | `items-ammo/test-005.ts` |

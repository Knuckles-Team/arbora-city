# GAME-NETWORKING-NAT-PUNCH — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NETWORKING-NAT-PUNCH-R001` | **Detect NAT type.** The game detects the player's NAT type. Caller chain: `src/game/networking/networking/index.ts`. Shape: `src/game/networking/networking/index.ts`, `src/game/networking/networking/nat-punch/detect.ts`; it reuses `serialize` from `src/game/networking/networking/serialize.ts`. Depends: none. | `tests/game/net-nat-punchthrough/index.test.ts::detect_nat_type` (planned, unit): the row holds when this case passes. |
| `GAME-NETWORKING-NAT-PUNCH-R002` | **Implement punchthrough.** The game implements NAT punchthrough protocol. Caller chain: `src/game/networking/networking/index.ts` -> `src/game/networking/networking/nat-punch/punch.ts` -> `PunchthroughProtocol`. Shape: `src/game/networking/networking/nat-punch/punch.ts` exports `PunchthroughProtocol`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-NETWORKING-NAT-PUNCH-R001. | `tests/game/net-nat-punchthrough/punch.test.ts::implement_punchthrough` (planned, unit): the row holds when this case passes. |
| `GAME-NETWORKING-NAT-PUNCH-R003` | **Open NAT hole.** The game opens a hole through NAT for direct connection. Caller chain: `src/game/networking/networking/index.ts` -> `src/game/networking/networking/nat-punch/hole.ts` -> `HolepunchOpener`. Shape: `src/game/networking/networking/nat-punch/hole.ts` exports `HolepunchOpener`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/net-nat-punchthrough/hole.test.ts::open_nat_hole` (planned, unit): the row holds when this case passes. |

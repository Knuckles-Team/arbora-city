# GAME-NETWORKING-LATENCY — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NETWORKING-LATENCY-R001` | **Predict client actions locally.** The game predicts client actions locally before server confirmation..
| `GAME-NETWORKING-LATENCY-R002` | **Receive server state.** The game receives the authoritative server state for the relevant tick..
| `GAME-NETWORKING-LATENCY-R003` | **Reconcile client with server.** The game reconciles local prediction with the authoritative server state..
| `GAME-NETWORKING-LATENCY-R004` | **Rollback client state.** The game rolls back client state to a previous tick for reconciliation..
| `GAME-NETWORKING-LATENCY-R005` | **Replay client actions.** The game replays client actions that occurred after the rolled-back tick..
| `GAME-NETWORKING-LATENCY-R006` | **Smooth interpolation.** The game smoothly interpolates between server state updates for visual rendering..
| `GAME-NETWORKING-LATENCY-R007` | **Measure latency continuously.** The game continuously measures round-trip latency to the server..
| `GAME-NETWORKING-LATENCY-R008` | **Adjust prediction window.** The game adjusts the prediction window based on measured latency..

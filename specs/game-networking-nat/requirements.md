# GAME-NETWORKING-NAT — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NETWORKING-NAT-R001` | **Discover public IP address.** The game discovers the player's public IP address via STUN..
| `GAME-NETWORKING-NAT-R002` | **Gather local network interfaces.** The game gathers all local network interfaces for connection candidates..
| `GAME-NETWORKING-NAT-R003` | **Create an ICE offer.** The game creates an ICE offer to initiate a peer connection..
| `GAME-NETWORKING-NAT-R004` | **Accept an ICE answer.** The game accepts an ICE answer from a peer to complete connection setup..
| `GAME-NETWORKING-NAT-R005` | **Establish a P2P connection.** The game establishes a direct peer-to-peer data channel..
| `GAME-NETWORKING-NAT-R006` | **Fallback to TURN.** The game falls back to a TURN relay server when P2P fails..
| `GAME-NETWORKING-NAT-R007` | **Monitor connection quality.** The game monitors P2P connection quality and reports metrics..
| `GAME-NETWORKING-NAT-R008` | **Handle connection drop.** The game detects and handles a dropped peer connection gracefully..

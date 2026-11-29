# GAME-JOIN-IP — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-JOIN-IP-R001` | **Enter an IP address.** The game accepts an IP address and port from the player for direct connection..
| `GAME-JOIN-IP-R002` | **Connect by IP.** The game connects to a server using the entered IP address and port..
| `GAME-JOIN-IP-R003` | **Validate IP format.** The game validates the IP address format before connecting..
| `GAME-JOIN-IP-R004` | **Perform NAT punch-through.** The game performs NAT punch-through to connect through NAT routers..
| `GAME-JOIN-IP-R005` | **Save recent IPs.** The game saves recently connected IP addresses for quick reconnection..
| `GAME-JOIN-IP-R006` | **Import server list.** The game imports a list of server IPs for browsing..
| `GAME-JOIN-IP-R007` | **Connect to a saved IP.** The game connects to a previously saved IP address..
| `GAME-JOIN-IP-R008` | **Remove a saved IP.** The game removes an IP from the saved list..
| `GAME-JOIN-IP-R009` | **IP connection timeout.** The game handles IP connection timeouts gracefully..
| `GAME-JOIN-IP-R010` | **IP error handling.** The game handles IP connection errors (refused, unreachable, timeout)..

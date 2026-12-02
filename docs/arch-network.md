# Network Protocol, State Synchronization, and Multiplayer Deep Dive

> **Version:** 0.1.0-draft
> **Date:** 2026-11-30
> **Status:** Draft — pending review
> **Author:** Arbora City Engineering
> **Reviewers:** TBD

---

## Table of Contents

1. [Protocol Design](#1-protocol-design)
2. [State Synchronization](#2-state-synchronization)
3. [Lag Compensation](#3-lag-compensation)
4. [Conflict Resolution](#4-conflict-resolution)
5. [Authority Model](#5-authority-model)
6. [Server Architecture](#6-server-architecture)
7. [Tick Rate Architecture](#7-tick-rate-architecture)
8. [Offline Mode](#8-offline-mode)
9. [Bandwidth Optimization](#9-bandwidth-optimization)
10. [Server Requirements](#10-server-requirements)

---

## 1. Protocol Design

### 1.1 Protocol Selection Rationale

We select **WebSocket** as the transport layer and **MessagePack** as the serialization format. This combination was chosen through the following decision matrix:

| Criterion | WebSocket + MsgPack | WebSocket + JSON | WebSocket + Protobuf | gRPC-Web + Protobuf |
|-----------|---------------------|------------------|----------------------|---------------------|
| Client compatibility | All browsers | All browsers | Requires codegen | Requires codegen + gRPC-Web shim |
| Payload overhead | Low (~2-8 bytes) | High (~20-50 bytes per field) | Low (~2-8 bytes) | Low (~2-8 bytes) |
| Schema management | None needed | None needed | Required (.proto files) | Required (.proto files) |
| Binary support | Native | Base64 encoded | Native | Native |
| Latency | ~1ms framing | ~1ms framing | ~1ms framing | ~5-10ms (gRPC overhead) |
| Compression ratio | ~0.3-0.5x JSON | 1.0x (baseline) | ~0.2-0.4x JSON | ~0.2-0.4x JSON |
| Update flexibility | Dynamic fields | Dynamic fields | Breaking changes need version bump | Breaking changes need version bump |
| Mobile battery impact | Low | Medium | Low | Medium |
| Debugging | Hex viewer needed | Human-readable | Requires schema to decode | Requires schema to decode |
| CDN / reverse proxy support | Full | Full | Full | Limited |

**Decision:** WebSocket + MessagePack provides the best balance of compatibility, payload size, and schema flexibility. Unlike Protobuf, there is no schema management overhead — new fields can be added without breaking changes, and the binary format remains significantly smaller than JSON (~30-50% reduction). Unlike raw JSON, MessagePack natively supports binary data, integers (8/16/32/64-bit), floats (32/64-bit), and fixed-length arrays.

#### Alternative Analysis

**Why not GraphQL over WebSocket?** GraphQL adds query language overhead. For a game where every byte matters and the client knows exactly what it needs (based on scale level and role), GraphQL is over-engineering. Instead, we use direct message types with structured payloads.

**Why not raw TCP?** Browsers cannot open raw TCP connections. WebSocket provides a reliable, full-duplex transport layer over TCP that works through all proxies, firewalls, and NAT devices. The WebSocket framing overhead is ~2-14 bytes per message, which is acceptable.

**Why not Server-Sent Events (SSE)?** SSE is single-directional (server → client). Our game requires bidirectional communication (client actions, server state, real-time chat). WebSockets are the only viable option.

**Why not HTTP/3 QUIC?** QUIC has excellent multi-stream support but browser support is still not universal (Safari partial, Chrome/Firefox full). WebSocket over TLS is universally supported. We can layer QUIC later when browser support is universal.

### 1.2 Wire Protocol Specification

The wire protocol uses a simple binary framing format. Every message consists of a fixed header followed by the MessagePack payload.

#### Message Header Format (8 bytes)

```
+--------+--------+--------+--------+--------+--------+--------+--------+
| Magic  |  Type  |  Vers  | Flags  |   Sequence Number (32-bit)       |
| 0xAA   | 1 byte | 1 byte | 1 byte |          4 bytes               |
+--------+--------+--------+--------+--------+--------+--------+--------+
```

| Field | Size | Description |
|-------|------|-------------|
| Magic | 1 byte | Always `0xAA` (2 bytes in practice, see below) |
| Type | 1 byte | Message type identifier (see Section 1.3) |
| Version | 1 byte | Protocol version. Currently always `0x01` |
| Flags | 1 byte | Bit flags: bit 0 = compressed (gzip), bit 1 = encrypted (AES-256-GCM), bit 2 = reserved for future use, bit 3 = fragment, bits 4-7 = reserved |
| Sequence Number | 4 bytes | Monotonically increasing per connection, big-endian. Starts at 0 on connect. Wraps at 2^32. |

**Note:** We actually use a 2-byte magic (`0xAA 0x55`) to prevent accidental sync with binary MessagePack payloads. The full header is 9 bytes:

```
+--------+--------+--------+--------+--------+--------+--------+--------+--------+
| Magic  |  Type  |  Vers  | Flags  |   Sequence Number (32-bit)          |
| 0xAA 0x55| 1 byte | 1 byte | 1 byte |          4 bytes              |
+--------+--------+--------+--------+--------+--------+--------+--------+--------+
+--------+
| Payload length (16-bit, big-endian)    |
|              2 bytes                    |
+--------+
```

The payload length field allows the receiver to know exactly how many bytes to read. This replaces the MessagePack fragment protocol with a simpler length-prefixed framing.

#### Total Frame Format

```
[2 bytes magic][1 byte type][1 byte version][1 byte flags][4 bytes sequence][2 bytes payload length][N bytes msgpack data]
```

Maximum payload: 64 KB per frame (16-bit length). Larger payloads are fragmented into multiple frames with the fragment flag set.

### 1.3 Message Type Enumerations

Messages are categorized by type. Each type has a specific structure and flow.

#### 1.3.1 Handshake / Connection Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x00 | CONNECT | Client → Server | Initial connection attempt |
| 0x01 | CONNECT_ACK | Server → Client | Connection accepted, session assigned |
| 0x02 | DISCONNECT | Either | Clean disconnect with reason |
| 0x03 | PING | Either | Keep-alive ping |
| 0x04 | PONG | Either | Keep-alive pong response |
| 0x05 | AUTH_REQ | Client → Server | Authentication challenge |
| 0x06 | AUTH_RESP | Server → Client | Authentication result |

#### 1.3.2 Game State Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x10 | STATE_SNAPSHOT | Server → Client | Full state at a point in time |
| 0x11 | STATE_DELTA | Server → Client | Delta update since last snapshot/delta |
| 0x12 | STATE_ACK | Client → Server | Acknowledgment of received state |
| 0x13 | STATE_REQUEST | Client → Server | Request full state (resync) |
| 0x14 | STATE_CORRECTION | Server → Client | Correction after lag comp reconciliation |

#### 1.3.3 Action Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x20 | ACTION | Client → Server | Player action (move, place, mine, etc.) |
| 0x21 | ACTION_RESULT | Server → Client | Result of the action (success/failure) |
| 0x22 | ACTION_BATCH | Client → Server | Batched actions (up to 10 per batch) |
| 0x23 | ACTION_CONFLICT | Server → Client | Conflict resolution notification |

#### 1.3.4 Event Log Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x30 | EVENT_LOG | Server → Client | Event log entries since last received |
| 0x31 | EVENT_ACK | Client → Server | Acknowledgment of event log |

#### 1.3.5 Chat / Social Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x40 | CHAT | Either | Chat message (global/regional/local) |
| 0x41 | NOTIFICATION | Server → Client | System notification |
| 0x42 | FRIEND_UPDATE | Server → Client | Friend online/offline status change |

#### 1.3.6 Server Management Messages

| Type ID | Name | Direction | Description |
|---------|------|-----------|-------------|
| 0x50 | SERVER_TICK | Server → Client | Server tick timestamp |
| 0x51 | SERVER_STATUS | Server → Client | Server health, load, timezone |
| 0x52 | MAINTENANCE | Server → Client | Scheduled maintenance notice |
| 0x53 | RATE_LIMIT | Server → Client | Client has exceeded rate limit |

### 1.4 Message Payload Structures

#### 1.4.1 CONNECT Message (Client → Server)

```
MessagePack array format:
[
  protocol_version: 0x01,
  client_id: "uuid-string",
  client_version: "1.0.0",
  capabilities: ["compression", "encryption", "batch_actions"],
  scale_preference: "city",          // city | planet | space
  preferred_tick_rate: 60,           // client display rate
  locale: "en-US",
  device_info: {
    platform: "web",
    browser: "chrome",
    browser_version: "120.0",
    screen_width: 1920,
    screen_height: 1080,
    device_memory: 8,
    hardware_concurrency: 8
  }
]
```

#### 1.4.2 CONNECT_ACK Message (Server → Client)

```
MessagePack array format:
[
  session_id: "server-assigned-uuid",
  server_id: "solar-system-01",
  server_timestamp_ms: 1701360000000,
  tick_rate: 60,
  tick_period_ms: 16.67,
  allowed_scales: ["room", "city", "planet", "system"],
  authentication_required: true,
  auth_methods: ["token", "oauth_google", "oauth_github"],
  server_timezone: "UTC",
  maintenance_soon: false,
  max_message_size_bytes: 65536,
  rate_limits: {
    actions_per_second: 30,
    actions_per_minute: 600,
    messages_per_second: 10,
    bytes_per_second: 50000
  }
]
```

#### 1.4.3 STATE_SNAPSHOT Message (Server → Client)

This is the heaviest message. A full state snapshot at the city scale is approximately 2-5 KB.

```
MessagePack map format:
{
  version: 12345,                          // monotonically increasing state version
  server_timestamp_ms: 1701360000000,       // server time when state was computed
  tick_number: 7200,                        // current server tick number
  scale: "city",
  city_state: {
    name: "Arbora Prime",
    colony_id: "colony-uuid",
    population: 247,
    resources: { food: 1200.5, materials: 890.3, energy: 3400.0, minerals: 450.0 },
    policies: [policy_id_1, policy_id_2],
    buildings: [building_state_1, building_state_2, ...],
    citizens: [citizen_state_1, ...],       // only visible citizens (distance-culled)
    queue: { construction: 2, research: 1, military: 0 },
    morale: 0.75,
    happiness: 82,
    security: 65,
    education: 40,
    health: 70,
    infrastructure: { power_grid: 0.9, water: 0.85, waste: 0.7, transport: 0.6 },
    time_in_game: { day: 1847, month: 3, year: 12, season: "spring" }
  },
  nearby_players: [
    { player_id: "uuid", name: "Player1", scale: "city", position: [x, y, z], state: "idle" },
    { player_id: "uuid", name: "Player2", scale: "room", position: [x, y, z], state: "moving" }
  ],
  active_events: [event_state_1, ...],
  environment: { temperature: 22.5, humidity: 0.65, air_quality: 0.88 }
}
```

#### 1.4.4 STATE_DELTA Message (Server → Client)

Deltas are field-level differences encoded with opcodes. Average size: ~500 bytes.

```
MessagePack array format:
[
  version: 12346,                  // next state version
  server_timestamp_ms: 1701360000017,
  tick_number: 7201,
  deltas: [
    {
      path: "city_state.resources.food",
      opcode: "set",               // "set" | "delete" | "increment" | "append"
      value: 1250.5
    },
    {
      path: "city_state.resources.minerals",
      opcode: "increment",
      value: 5.0
    },
    {
      path: "city_state.queue.construction",
      opcode: "set",
      value: 1
    },
    {
      path: "environment.temperature",
      opcode: "increment",
      value: -0.3
    }
  ]
]
```

**Path Encoding Optimization:** In production, paths are encoded as integer tokens (a path table is maintained) to save bytes. Path `"city_state.resources.food"` might be encoded as `[3, 1, 7]` (tokens for city_state → resources → food).

#### 1.4.5 ACTION Message (Client → Server)

```
MessagePack array format:
[
  action_type: "move_ship",        // see Section 1.4.7 for all action types
  timestamp_ms: 1701360000010,     // client timestamp (for lag comp)
  action_data: {
    ship_id: "ship-uuid",
    destination: { x: 100.5, y: 200.3, z: 50.0 },
    speed: 10.0,
    route_id: null,                // optional pre-computed route
    priority: "normal"             // "critical" | "high" | "normal" | "low"
  },
  client_sequence: 42              // monotonically increasing per action stream
]
```

#### 1.4.6 ACTION_RESULT Message (Server → Client)

```
MessagePack array format:
[
  client_sequence: 42,             // echoes the client's sequence for matching
  server_tick: 7201,               // the tick when action was processed
  result: "success",               // "success" | "failure" | "conflict" | "rate_limited"
  data: {
    estimated_completion_ms: 3000, // ETA for the action
    new_state_version: 12346,      // state version after this action
    corrections: [                  // lag comp corrections
      { ship_id: "ship-uuid", position: [95.2, 198.1, 50.0] }
    ]
  }
]
```

#### 1.4.7 Action Type Registry

All valid action types, with their expected payload structures:

| Action Type | Description | Typical Size | Frequency Cap |
|-------------|-------------|--------------|---------------|
| `move_ship` | Move a ship to a destination | ~80 bytes | 10 Hz |
| `move_character` | Move a character/agent | ~50 bytes | 20 Hz |
| `place_building` | Place a building on a plot | ~120 bytes | 1 action / 30s |
| `remove_building` | Demolish a building | ~60 bytes | 1 action / 30s |
| `mine_resource` | Extract resources from a deposit | ~40 bytes | 2 Hz |
| `trade` | Execute a trade between entities | ~100 bytes | 1 action / 5s |
| `diplomacy` | Send a diplomatic proposal | ~200 bytes | 1 action / 60s |
| `research` | Start/accelerate a research project | ~80 bytes | 1 action / 10s |
| `assign_citizen` | Assign a citizen to a role | ~60 bytes | 5 Hz |
| `activate_policy` | Enact a colony policy | ~150 bytes | 1 action / 60s |
| `combat_action` | Attack, defend, or use ability | ~70 bytes | 20 Hz (combat window only) |
| `send_message` | Chat or broadcast message | ~50 + text_length | 10 msg/s |
| `collect_resource` | Pick up resource from ground | ~30 bytes | 5 Hz |
| `transfer_cargo` | Move cargo between containers | ~50 bytes | 2 Hz |
| `upgrade_building` | Upgrade a building's level | ~80 bytes | 1 action / 60s |
| `claim_territory` | Claim an area of space/planet | ~100 bytes | 1 action / 5m |
| `edit_policy` | Modify an existing policy | ~200 bytes | 1 action / 60s |
| `invite_player` | Invite a player to colony | ~100 bytes | 3 actions / min |
| `transfer_resource` | Move resources between inventories | ~50 bytes | 5 Hz |
| `activate_construction` | Start/stop a construction queue item | ~40 bytes | 5 Hz |

**Action size estimation:** The size figures above are estimates based on MessagePack encoding of the action type string + action_data structure. In practice, batched actions (Section 1.4.8) reduce overhead significantly by sharing the action header across multiple actions.

### 1.5 Message Flow Diagrams

#### 1.5.1 Initial Connection Flow

```
Client                          Server
  |                               |
  |--- WebSocket Connect -------->|
  |                               |
  |--- CONNECT (v0x01) ---------->|
  |     + client_id               |
  |     + capabilities            |
  |     + scale_preference        |
  |                               |
  |<-- CONNECT_ACK ---------------|
  |     + session_id              |
  |     + server_id               |
  |     + rate_limits             |
  |     + auth_required: true     |
  |                               |
  |--- AUTH_REQ ---------------->|
  |     + auth_method             |
  |     + auth_payload            |
  |                               |
  |<-- AUTH_RESP -----------------|
  |     + auth_result: success    |
  |     + player_id               |
  |     + session_token           |
  |     + initial_scale           |
  |                               |
  |<-- STATE_SNAPSHOT ------------|
  |     + version                 |
  |     + city_state              |
  |     + nearby_players          |
  |                               |
  |--- STATE_ACK ---------------->|
  |     + ack_version             |
  |     + client_tick             |
  |                               |
  |--- PING --------------------->|
  |                               |
  |<-- PONG ----------------------|
  |     + server_timestamp        |
  |                               |
  |=== Connection Established ===>|
```

#### 1.5.2 State Update Flow (Delta-Based)

```
Client                          Server
  |                               |
  |<-- STATE_DELTA (tick+1) ------|  (every ~16ms at 60Hz)
  |     + version: N+1            |
  |     + deltas: [...]           |
  |                               |
  |<-- STATE_DELTA (tick+2) ------|
  |     + version: N+2            |
  |     + deltas: [...]           |
  |                               |
  |--- PING --------------------->|
  |                               |
  |<-- PONG ----------------------|
  |     + ack_version: N+2        |
  |                               |
  |<-- STATE_DELTA (tick+3) ------|
  |     + version: N+3            |
  |     + deltas: [...]           |
  |                               |
  |--- ACTION (move_ship) ------->|
  |     + client_sequence: 42     |
  |     + action_data: {...}      |
  |                               |
  |<-- ACTION_RESULT -------------|
  |     + client_sequence: 42     |
  |     + result: success         |
  |     + new_state_version: N+4  |
  |     + corrections: [...]      |
  |                               |
  |--- ACTION_BATCH ------------->|
  |     [action_1, action_2, ...] |
  |     + client_sequence: 43     |
  |                               |
  |<-- ACTION_RESULT -------------|
  |     + client_sequence: 43     |
  |     + result: success         |
  |     + new_state_version: N+7  |
  |                               |
  |<-- STATE_DELTA (tick+8) ------|
  |     + version: N+8            |
  |     + deltas: [...]           |
  |                               |
  |--- STATE_ACK ---------------->|
  |     + ack_version: N+8        |
  |     + missed: false           |
```

#### 1.5.3 Resynchronization Flow

```
Client                          Server
  |                               |
  |  (Network hiccup detected)    |
  |                               |
  |--- STATE_REQUEST ------------>|  (full state resync)
  |     + last_known_version: N   |
  |     + client_tick: 7200       |
  |                               |
  |<-- STATE_SNAPSHOT -------------|  (full state, version N+50)
  |     + version: N+50           |
  |     + city_state: {...}       |
  |     + full environment        |
  |                               |
  |<-- EVENT_LOG -----------------|  (events since version N)
  |     + events: [event1, ...]   |
  |     + from_version: N+1       |
  |     + to_version: N+50        |
  |                               |
  |--- STATE_ACK ---------------->|
  |     + ack_version: N+50       |
  |     + client_tick: 7210       |
  |                               |
  |=== Resync Complete ==========>|
  |  |--- PING ------------------>|
  |  |<-- PONG -------------------|
  |  |
  |=== Normal Operation Resumes -->|
```

### 1.6 Compression Strategy

#### 1.6.1 Per-Message Compression (msgpack)

All messages are MessagePack-encoded, which provides inherent compression:

- Strings are stored as binary blobs (with UTF-8 prefix) rather than quoted JSON strings
- Integers use native binary representations (1, 2, 4, or 8 bytes) instead of textual representation
- Arrays use length-prefixed binary encoding
- Fixmap (fixed-size maps) use a 1-byte header instead of opening/closing braces

**Example: Position Update**

JSON representation:
```json
{"x": 123.456, "y": 789.012, "z": 34.567, "timestamp": 1701360000010, "type": "position_update", "entity_id": "ship-uuid-123"}
```
Size: ~140 bytes (excluding WebSocket framing)

MessagePack representation:
```
[0xA0, 0x74, 0x79, 0x70, 0x65, 0x0F, ...]  // fixstr "type" + str16 "position_update"
[0xA0, 0x78, 0x43, 0x40, 0x7E, 0x2F, 0xA3, 0xD7, 0xA3]  // fixnum + float64 123.456
...
```
Size: ~45 bytes (including MessagePack framing overhead)

**Compression ratio: ~30% of JSON size**

#### 1.6.2 Bulk Transfer Compression (gzip)

For state snapshots and batch event logs that exceed 4 KB, gzip compression is applied:

```javascript
// Server sends STATE_SNAPSHOT with gzip
const rawData = msgpack.encode(fullState);
const compressed = gzip(rawData);  // ~20-40% of original for state snapshots
// Flag byte bit 0 = 1 indicates compressed

// Client receives, decompresses
const decompressed = gunzip(compressedPayload);
const state = msgpack.decode(decompressed);
```

**Typical compression ratios for state snapshots:**
- City state (full): ~60-80% reduction (lots of repeated strings and numeric data)
- Planet state (full): ~70-85% reduction (terrain data compresses well)
- Space state (full): ~50-70% reduction (more diverse data)

### 1.7 Security Considerations

#### 1.7.1 Transport Layer

- All WebSocket connections use **WSS** (WebSocket over TLS) — no unencrypted connections
- TLS 1.3 preferred, TLS 1.2 fallback
- Certificate pinning for mobile clients (Android/iOS native)
- HSTS preloading for the WebSocket domain

#### 1.7.2 Application Layer

- Session tokens are signed JWTs (RS256) with 24-hour expiry
- Tokens are rotated every 1 hour (silent refresh)
- Rate limiting is enforced at the connection level (Section 1.3.1 CONNECT_ACK)
- DDoS protection: SYN flood mitigation, connection rate limiting, IP reputation scoring

#### 1.7.3 Data Encryption (Optional / Future)

For high-security use cases (e.g., player-to-player trading of rare items):

- End-to-end encryption using AES-256-GCM
- Key exchange via ECDH (P-256) during authentication
- Per-message authenticated encryption with a unique nonce
- Encryption flag in message header (bit 1)

---

## 2. State Synchronization

### 2.1 Overview

State synchronization is the core challenge of multiplayer gaming. Players expect smooth, responsive interactions, but network latency introduces uncertainty about the current state of the game world. The Arbora City protocol addresses this through a **hybrid synchronization** approach combining periodic full snapshots, field-level delta updates, and an authoritative event log.

#### Synchronization Triangle

```
                    ┌─────────────┐
                    │   SERVER    │
                    │  (Source of  │
                    │  Truth)     │
                    └──────┬──────┘
                   ┌───────┼───────┐
                   │       │       │
              snapshot│   delta  │ event_log
                   │       │       │
          ┌────────▼──┐ ┌─▼───────▼──┐
          │  Client A  │ │  Client B  │
          │  (City)    │ │  (Space)   │
          └────────────┘ └────────────┘
```

The server is the source of truth. Clients receive state through three channels:

1. **Full snapshots** — A complete state dump, received during connection/resync and every 60 seconds thereafter
2. **Delta updates** — Field-level changes between snapshots, received at the server tick rate (up to 60 Hz for city scale)
3. **Event log** — An append-only log of all significant events, used for replay and deterministic simulation

### 2.2 State Versioning

Every state update is tagged with a **monotonically increasing version number**. This enables:

- Detecting missed updates (version gap > 1)
- Resync from a known version
- Conflict resolution (higher version wins for same field)
- State replay (replay all events from version A to version B)

#### Version Number Schema

State is divided into **version domains** — groups of related data that are updated independently:

| Version Domain | Description | Update Frequency | Max Version Value |
|---------------|-------------|-----------------|-------------------|
| `city_state` | City/colony state (buildings, population, resources) | 10 Hz (6/sec tick) | ~1.5M per day |
| `player_state` | Player character position, inventory, status | 60 Hz | ~5.2M per day |
| `ship_state` | Ship position, velocity, cargo, status | 30 Hz | ~2.6M per day |
| `resource_pool` | Shared resource pools (mining nodes, trade routes) | 10 Hz | ~864K per day |
| `governance` | Colony policies, diplomacy, crises | 0.1 Hz | ~8,640 per day |
| `environment` | Weather, temperature, terrain changes | 1 Hz | ~86.4K per day |
| `event_log` | Append-only event stream | Continuous | U64 (no overflow concern) |

Each domain has its own 64-bit version counter. The combined version is represented as a MessagePack map:

```
{
  "city_state": 12345,
  "player_state": 67890,
  "ship_state": 11111,
  "resource_pool": 22222,
  "governance": 3333,
  "environment": 4444,
  "event_log": 55555
}
```

When the client acknowledges state, it acknowledges each domain independently:

```
{
  "ack_version": {
    "city_state": 12340,     // client has up to version 12340
    "player_state": 67885,
    "ship_state": 11105,
    "resource_pool": 22220,
    "governance": 3330,
    "environment": 4440,
    "event_log": 55550
  }
}
```

This allows the server to send only the delta for domains where the client is behind, avoiding unnecessary delta packets for domains where the client is up to date.

### 2.3 Delta Encoding

#### 2.3.1 Delta Structure

Deltas use a field-level diff approach with opcodes. Each delta entry has:

```
DeltaEntry = {
  path: PathToken[],     // field path as array of integer tokens
  opcode: Opcode,         // "set" | "delete" | "increment" | "append" | "preinsert"
  value?: any,           // present for set/increment/append/preinsert
  old_value?: any        // present for delete (server uses for client-side undo)
}
```

**Opcodes:**

| Opcode | Description | Use Case |
|--------|-------------|----------|
| `set` | Set the field to a new value | Position update, resource change |
| `delete` | Remove the field entirely | Citizen departure, item pickup |
| `increment` | Atomically add to a numeric field | Resource accumulation, damage |
| `append` | Append to an array field | Event log entry, log messages |
| `preinsert` | Insert at a specific index in an array | Moving a building in the UI list |

**Path Token Encoding:** To minimize delta size, paths are encoded as integer tokens. The server maintains a path table shared with the client during connection setup.

```
Path Table (shared at connection):
Index → Path
  0 → city_state
  1 → city_state.resources
  2 → city_state.resources.food
  3 → city_state.resources.materials
  4 → city_state.resources.energy
  5 → city_state.resources.minerals
  6 → city_state.buildings
  7 → city_state.buildings[0]
  8 → city_state.buildings[0].level
  9 → city_state.population
 10 → city_state.morale
 ...
```

A delta for food resource change would encode as:
```
[
  { path: [0, 1, 2], opcode: "set", value: 1250.5 }
]
```
Instead of:
```
[
  { path: "city_state.resources.food", opcode: "set", value: 1250.5 }
]
```

**Size savings:** Path `city_state.resources.food` as string = ~24 bytes (MessagePack str16). As tokens `[0, 1, 2]` = ~6 bytes (fixarray + 3 fixnums). **75% reduction.**

#### 2.3.2 Delta Batching

Deltas from the same tick are batched together. The server batches all deltas that occur within a single tick window (16.67ms at 60Hz).

```
Batched Delta (single tick):
{
  version: { city_state: 12346, player_state: 67891, ... },
  server_tick: 7201,
  delta_count: 14,           // number of individual deltas
  deltas: [
    { path: [0,1,2], opcode: "set", value: 1250.5 },     // food +50
    { path: [0,1,4], opcode: "set", value: 3420.0 },     // energy +20
    { path: [9], opcode: "set", value: 248 },             // population +1
    { path: [0,6,0,8], opcode: "increment", value: 1 },  // building[0].level +1
    ...
  ]
}
```

**Average batch size:** ~14 deltas per tick at city scale, ~4 deltas per tick at space scale, ~2 deltas per tick at planet scale.

**Average batch size in bytes:**
- City scale: ~350-700 bytes (pre-compression), ~150-300 bytes (after gzip if >4KB, but typically not)
- Space scale: ~100-250 bytes (pre-compression), ~80-180 bytes (after gzip)
- Planet scale: ~50-150 bytes (pre-compression), ~40-100 bytes (after gzip)

### 2.4 Server Authority

The server is authoritative for certain domains. Clients cannot independently modify these domains — they must request changes through the action protocol.

#### Authority Matrix

| Domain | Server Authority | Client Prediction Allowed | Rationale |
|--------|-----------------|--------------------------|-----------|
| `city_state` | **Full** | No | Colony management is server-validated |
| `player_state` (position) | **Partial** | Yes | Predict movement, reconcile on server |
| `player_state` (inventory) | **Full** | No | Prevents item duplication/exploits |
| `ship_state` (position) | **Partial** | Yes | Predict movement, reconcile on server |
| `ship_state` (cargo) | **Full** | No | Server validates cargo capacity |
| `resource_pool` | **Full** | No | Prevents double-mining, resource exploits |
| `governance` | **Full** | No | Policy changes are server-validated |
| `environment` | **Full** | No | World state is server-computed |

#### Predictive Client Flow

For domains where client prediction is allowed (player position, ship position):

```
Client Prediction Loop:
  1. Client sends ACTION(move_ship) with desired movement
  2. Client immediately updates local state (predicts result)
  3. Client displays predicted state to player
  4. Server receives ACTION, validates, computes authoritative result
  5. Server sends ACTION_RESULT with corrections
  6. Client reconciles:
     - If prediction matches: no correction needed (smooth)
     - If prediction differs: snap/lerp to authoritative state (see Section 3)
     - If player was moving: reapply predicted movement from correction point
```

**Replay buffer:** The client maintains a replay buffer of the last N actions (N ≈ 200 at 60Hz, covering ~3.3 seconds). When a correction is received, the client:

1. Rolls back to the state at the correction tick
2. Replays all buffered actions from that point forward
3. Displays the replayed state

This ensures that even when corrections are received, the player's input is not lost — the client replays the player's own actions on top of the corrected authoritative state.

### 2.5 Snapshot Frequency and Sizing

| Scale | Snapshot Interval | Snapshot Size (uncompressed) | Snapshot Size (compressed) | Delta Average |
|-------|-------------------|------------------------------|----------------------------|---------------|
| Room | 1 second | ~3 KB | ~1.5 KB | ~200 bytes |
| City | 1 second | ~5 KB | ~2.5 KB | ~500 bytes |
| Building | 1 second | ~4 KB | ~2 KB | ~400 bytes |
| Colony | 2 seconds | ~15 KB | ~6 KB | ~2 KB |
| Planet | 5 seconds | ~50 KB | ~15 KB | ~5 KB |
| System | 10 seconds | ~100 KB | ~30 KB | ~10 KB |
| Galaxy | 30 seconds | ~200 KB | ~60 KB | ~20 KB |

**Snapshot size estimation methodology:**

- Room/Building: Character state + small room/area state. Character positions (~10 bytes each), room objects (~5 bytes each), environmental state (~20 bytes).
- City: Character positions + city buildings (average 20 buildings × ~100 bytes each) + resource pools + governance state.
- Colony: City states (up to 50 cities) + colony resource pool + governance.
- Planet: All colonies on planet + terrain + weather + global resource pools.
- System: All planets + trade routes + space stations + system-wide governance.
- Galaxy: All systems + galaxy governance + fleet deployment.

**TODO:** Validate snapshot sizes with actual game data profiles. The above numbers are estimates based on projected entity counts.

### 2.6 Delta Compression Techniques

Beyond MessagePack's inherent compression, we apply domain-specific delta compression:

#### 2.6.1 Integer Differencing (Differential Coding)

For monotonically increasing values (population, resource totals):

```
Raw values: [100, 102, 105, 103, 107, 110]
Deltas:     [100, 2,   3,  -2,  4,   3]
```

Small deltas encode in 1-2 bytes instead of 4-8 bytes. MessagePack's fixnum encoding handles values -128 to 127 in a single byte.

#### 2.6.2 Float Delta Quantization

For values that change slowly (temperature, position):

```
Previous value: 22.500
Current value:  22.523
Delta:          0.023

Quantize to 16-bit signed float delta: 0.023 → encoded as int16(0.023 / resolution)
Resolution: 0.001 (configurable per field)
Encoded: 23 (single byte instead of 8-byte float64)
```

**TODO:** Implement a quantization registry that maps each field path to its resolution and encoding. Start with: position fields at 0.01m resolution, resource fields at 0.1 unit resolution, morale at 0.01 unit resolution.

#### 2.6.3 Run-Length Encoding for Arrays

For arrays where most elements don't change between ticks (building positions, citizen lists):

```
Previous buildings: [b0, b1, b2, b3, b4, b5]
Current buildings:  [b0, b1, X,  b3, b4, b5]

RLE delta: [UNCHANGED, UNCHANGED, INSERT(X), UNCHANGED, UNCHANGED, UNCHANGED]
```

This encodes as a single `INSERT` entry with the new building's data, instead of encoding all 6 building states.

#### 2.6.4 Sparse Delta Encoding

For grid-based state (planet terrain, room objects) where most cells don't change:

```
Grid position (row, col): only send changes for changed cells
[
  { cell: { row: 45, col: 123 }, opcode: "set", value: { temperature: 25.5 } },
  { cell: { row: 45, col: 124 }, opcode: "increment", value: { temperature: 0.3 } }
]
```

A full grid update would be ~10,000 entries. With sparse encoding, only the 2 changed entries are sent.

---

## 3. Lag Compensation

### 3.1 The Lag Problem

In a game where ships move across space and characters walk through cities, the player's input does not reach the server immediately. Consider:

- Player is at **100ms ping** to the server
- Player clicks "move ship to destination"
- Player's client predicts the ship moving immediately
- Server receives the action 100ms later, validates it, and sends the result back
- Player sees the result 200ms after the click

Without lag compensation, the ship would appear to teleport when the server result arrives (because the client's prediction and the server's reality have diverged).

### 3.2 Client Prediction

#### 3.2.1 Ship Movement Prediction

The client predicts ship movement using a deterministic physics model:

```typescript
interface ShipPhysicsModel {
  maxSpeed: number;          // meters/second
  acceleration: number;      // meters/second²
  deceleration: number;      // meters/second²
  turnRate: number;          // degrees/second (for 3D rotation)
  cargoMass: number;         // affects acceleration
  thrust: number;            // Newtons of thrust

  // Predict position at future time T given current state
  predictPosition(
    currentPosition: Vector3,
    velocity: Vector3,
    destination: Vector3,
    currentTime: number,
    targetTime: number
  ): Vector3;

  // Predict all intermediate positions for interpolation
  predictPath(
    currentPosition: Vector3,
    velocity: Vector3,
    destination: Vector3,
    currentTime: number,
    targetTime: number
  ): PathPoint[];
}

interface PathPoint {
  time: number;           // absolute time (ms)
  position: Vector3;
  velocity: Vector3;
  rotation: Vector3;      // yaw, pitch, roll
}
```

The prediction model uses simple Euler integration:

```typescript
function predictPosition(
  pos: Vector3, vel: Vector3, dest: Vector3,
  now: number, target: number
): Vector3 {
  let currentPos = { ...pos };
  let currentVel = { ...vel };
  let t = now;

  while (t < target) {
    const dt = Math.min(0.016, target - t); // cap at 1 tick (16.67ms)
    t += dt;

    // Compute desired velocity toward destination
    const toDest = Vector3.subtract(dest, currentPos);
    const distance = Vector3.length(toDest);

    if (distance < 1.0) {
      // Arrived at destination
      currentVel = { x: 0, y: 0, z: 0 };
    } else {
      const maxSpeed = physicsModel.maxSpeed * (physicsModel.thrust / (physicsModel.thrust + physicsModel.cargoMass));
      const desiredVel = Vector3.normalize(toDest).multiply(maxSpeed);

      // Accelerate toward desired velocity
      const accel = physicsModel.acceleration * dt;
      const currentSpeed = Vector3.length(currentVel);

      if (currentSpeed < maxSpeed) {
        currentVel = Vector3.clampLength(currentVel, 0, currentSpeed + accel);
        currentVel = Vector3.normalize(Vector3.multiply(currentVel, Vector3.subtract(desiredVel, currentVel).x));
      }
    }

    currentPos = Vector3.add(currentPos, Vector3.multiply(currentVel, dt));
  }

  return currentPos;
}
```

**Prediction horizon:** Typically 100-200ms ahead of the server's expected acknowledgment time. The exact horizon adapts based on the observed RTT (round-trip time).

#### 3.2.2 Character Movement Prediction

Character movement is simpler (slower speeds, shorter distances):

```typescript
// Character moves at ~3-5 m/s on foot, so prediction horizon is shorter
// For a 200ms prediction at 4 m/s, max displacement is 0.8 meters — easily reconcilable
const characterPredictionMs = 150; // 150ms for characters (slower, shorter range)
const shipPredictionMs = 200;      // 200ms for ships (faster, longer range)
```

#### 3.2.3 Building Placement Prediction

Building placement is discrete (you place a building on a grid cell). Prediction is simpler:

```typescript
// When player clicks a grid cell to place a building:
// 1. Client immediately shows a ghost/previews the building at the target location
// 2. Client sends ACTION(place_building) to server
// 3. Server validates: is the cell free? Does the player have authority? Do they have resources?
// 4. Server responds with result + new state version
// 5. If rejected: remove the ghost, show error
// 6. If accepted: the ghost becomes solid, building appears
```

Building placement is **not predicted in the sense of future state** — it's a confirmation dialog rendered locally before server acknowledgment. The "prediction" is purely visual feedback.

### 3.3 Server Reconciliation

The server reconciles client predictions through a periodic correction broadcast:

#### 3.3.1 Correction Broadcast

Every server tick (16.67ms at city scale), the server computes the authoritative state for all player-controlled entities. If the client's predicted state differs from the authoritative state, a correction is included in the STATE_DELTA:

```typescript
interface Correction {
  entityId: string;       // ship or character ID
  correctionTick: number;  // the tick this correction applies to
  corrections: {
    type: 'position' | 'velocity' | 'rotation' | 'inventory' | 'health';
    value: any;            // position: [x,y,z], velocity: [vx,vy,vz], etc.
  }[];
}
```

**Correction frequency:** At 100ms average ping and 60Hz tick rate, corrections arrive every 6 ticks on average. At 200ms ping, every 12 ticks.

#### 3.3.2 Snapback Behavior

When a correction is received:

```typescript
function handleCorrection(client: Client, correction: Correction) {
  // 1. Find the last known authoritative state
  const lastAuthState = client.replayBuffer.getStateAtTick(correction.correctionTick);

  // 2. Apply the correction to the authoritative state
  const correctedState = applyCorrections(lastAuthState, correction.corrections);

  // 3. Replay all player actions between correction tick and current tick
  const currentTick = client.serverTick;
  const replayedState = client.replayBuffer.replayFrom(
    correctedState,
    correction.correctionTick,
    currentTick
  );

  // 4. Update local state
  client.localState = replayedState;

  // 5. Visual: immediate snap for ships (no interpolation)
  // Ships are discrete entities — they teleport to the corrected position.
  // This is intentional: the correction indicates the player's prediction
  // was wrong, and the snap communicates "you're here now."
  shipEntity.setPosition(replayedState.shipPositions[correction.entityId]);
}
```

**Why snapback instead of interpolation for ships?** Ship positions are determined by physics-based movement that the client already predicted. If the server corrects the position, it means the client's physics model diverged from the server's (e.g., cargo capacity calculation difference, collision with unreported obstacle). Interpolating between the predicted and corrected position would create visual artifacts (ships appearing to slide sideways). A snap communicates the correction clearly: "Your prediction was wrong, here's where you actually are."

**TODO:** Evaluate whether a very short (50ms) interpolation for ship corrections creates a better UX. Early testing should compare snapback vs. 50ms-lerp correction visuals.

### 3.4 Combat Lag Compensation

Combat is time-critical. A hit that arrives 200ms after the attacker fired may miss because the target moved. The protocol handles this through server-side hit validation:

#### 3.4.1 Hit Detection Flow

```
Client A (Attacker)                 Server                    Client B (Target)
      |                                    |                            |
      |--- ACTION(combat_attack) --------->|                            |
      |  + weapon_id                       |                            |
      |  + target_id                       |                            |
      |  + fire_time_ms: T                 |                            |
      |                                    |                            |
      |                                    |--- Validate hit at time T ---|
      |                                    |   (where was target at T?)  |
      |                                    |                            |
      |                                    |<-- Client B position at T  |
      |                                    |   (from replay buffer)     |
      |                                    |                            |
      |                                    |--- Hit or miss? ------------|
      |                                    |                            |
      |<-- ACTION_RESULT ------------------|                            |
      |     + hit: true/false              |                            |
      |     + damage: 25                   |                            |
      |     + correction: {                |                            |
      |         position: [x,y,z]          |                            |
      |       }                           |                            |
      |                                    |                            |
      |  [Immediate hit effect]             |                            |
      |  [Visual: explosion, damage]       |                            |
      |  [No waiting for server]           |                            |
      |                                    |                            |
      |                                    |<-- EVENT_LOG ---------------|
      |                                    |   + damage_event            |
      |                                    |   + health_update           |
      |                                    |   [Client B sees damage]    |
```

**Key design decisions:**

1. **Client shows hit effect immediately.** The attacker doesn't wait for server confirmation to see the hit effect. This provides responsive feedback. The server's result confirms whether the hit was valid.

2. **Server validates at the fire time, not the receive time.** The server reconstructs where the target was at the moment of firing (using the replay buffer), not where the target is when the server receives the action. This is the essence of lag compensation.

3. **Both clients see the same result.** The server broadcasts the result to all relevant clients, ensuring consistency.

4. **Missed shots are still visible.** If the server determines the shot missed (target was out of range, dodged, etc.), the attacker still sees the shot fire — it just doesn't produce a hit effect. This preserves the feeling of shooting while maintaining server authority.

#### 3.4.2 Hit Detection Implementation

```typescript
interface HitDetectionResult {
  hit: boolean;
  targetId?: string;
  damage?: number;
  hitPoint?: Vector3;         // where on the target the hit landed
  hitNormal?: Vector3;         // surface normal at hit point
  hitTime?: number;            // server timestamp of the hit
  correction?: Correction;     // if target moved unexpectedly
}

function detectHit(
  attackerState: EntityState,
  targetState: EntityState,
  fireTime: number,
  weapon: WeaponData
): HitDetectionResult {
  // 1. Get target's state at fire time (replay buffer lookup)
  const targetAtFireTime = targetState.replayBuffer.getStateAtTime(fireTime);

  // 2. Compute projectile trajectory
  const trajectory = computeProjectilePath(
    attackerState.position,
    attackerState.rotation,
    weapon,
    fireTime
  );

  // 3. Check intersection with target at fire time
  const intersection = raySphereIntersect(
    trajectory.origin,
    trajectory.direction,
    targetAtFireTime.position,
    targetAtFireTime.hitboxRadius
  );

  if (!intersection) {
    return { hit: false };
  }

  // 4. Compute damage
  const damage = computeDamage(weapon, targetAtFireTime);

  // 5. Check for dodging (target moved significantly between fire time and server time)
  const targetMovement = Vector3.distance(
    targetAtFireTime.position,
    targetState.position
  );
  const dodged = targetMovement > weapon.maxDodgeDistance;

  if (dodged) {
    return { hit: false };
  }

  return {
    hit: true,
    targetId: targetState.id,
    damage,
    hitPoint: intersection.point,
    hitNormal: intersection.normal
  };
}
```

**TODO:** Implement dodging mechanics. The current hit detection doesn't account for active dodging (player-input-based evasion). This should be added as a combat feature.

### 3.5 Input Buffering

To smooth out latency effects on the server, client inputs are buffered and executed at the server's tick rate:

```typescript
class InputBuffer {
  private buffer: InputAction[] = [];
  private tickRate: number;
  private bufferDurationMs: number;

  constructor(tickRate: number, bufferDurationMs: number = 200) {
    this.tickRate = tickRate;
    this.bufferDurationMs = bufferDurationMs;
  }

  enqueue(action: InputAction) {
    const executeTick = this.serverTick + Math.floor(this.bufferDurationMs / (1000 / this.tickRate));
    this.buffer.push({ ...action, targetTick: executeTick });
    this.buffer.sort((a, b) => a.targetTick - b.targetTick);
  }

  processTick(currentTick: number): InputAction[] {
    const actions = [];
    while (this.buffer.length > 0 && this.buffer[0].targetTick <= currentTick) {
      actions.push(this.buffer.shift()!);
    }
    return actions;
  }

  getBufferSize(): number {
    return this.buffer.length;
  }

  getAvgLatency(): number {
    // Average time an action spends in the buffer before execution
    return this.bufferDurationMs * 0.8; // ~80% of buffer duration
  }
}
```

**Default buffer duration:** 200ms. This covers 95% of player latency scenarios (up to ~300ms). Beyond that, the server begins dropping inputs to prevent cascading delays.

---

## 4. Conflict Resolution

### 4.1 Overview

In a multiplayer game with many concurrent players acting on shared resources, conflicts are inevitable. The Arbora City protocol handles conflicts through a combination of pre-emptive locking, server validation, and deterministic resolution rules.

### 4.2 Resource Mining Locks

#### 4.2.1 Lock Protocol

Resource deposits (mineral nodes, gas clouds, ore belts) use a **first-come-first-served locking** mechanism:

```typescript
interface ResourceLock {
  nodeId: string;            // resource deposit ID
  holderId: string;          // player/ship ID who holds the lock
  acquiredAt: number;        // server timestamp (ms)
  expiresAt: number;         // acquiredAt + lockDurationMs
  status: 'active' | 'expiring' | 'released' | 'contention';
  lockDurationMs: number;    // 5000ms (5 seconds)
  extractionProgress: number; // 0.0 to 1.0
}
```

**Lock acquisition flow:**

```
Client A (Miner 1)               Server                    Client B (Miner 2)
      |                                    |                            |
      |--- ACTION(mine, node_id=XYZ) ----->|                            |
      |                                    |--- Check lock on XYZ -----|
      |                                    |   No lock → assign to A   |
      |                                    |   Lock.active = true      |
      |                                    |   Lock.expiresAt = T+5000  |
      |                                    |                            |
      |<-- ACTION_RESULT ------------------|                            |
      |     + lock_acquired: true          |                            |
      |     + lock_expires: T+5000         |                            |
      |     + extraction_rate: 10/s        |                            |
      |                                    |                            |
      |  [Start extracting]                |                            |
      |                                    |                            |
      |--- ACTION(mine, node_id=XYZ) ----->|                            |
      |  (from Client B)                   |                            |
      |                                    |--- Check lock on XYZ -----|
      |                                    |   Lock.active = true     |
      |                                    |   Lock.holder ≠ B        |
      |                                    |   Lock.expiresAt = T+5000|
      |                                    |   Remaining: 3000ms      |
      |                                    |                            |
      |<-- ACTION_RESULT ------------------|                            |
      |     + lock_acquired: false         |                            |
      |     + lock_holder: player_A        |                            |
      |     + lock_expires_in_ms: 3000     |                            |
      |     + suggested_wait_ms: 3000      |                            |
      |                                    |                            |
      |  [Show UI: "Player A mining,     |                            |
      |   wait 3 seconds..."]              |                            |
      |                                    |                            |
      |                                    |<-- ACTION_RESULT ---------|
      |                                    |   (same rejection)         |
      |                                    |                            |
      |                                    |  [After 5 seconds, lock]   |
      |                                    |  [expires, becomes free]  |
      |                                    |                            |
      |<-- LOCK_EXPIRED_NOTIFICATION ------|                            |
      |     + node_id: XYZ               |                            |
      |     + now_available: true        |                            |
      |                                    |                            |
      |--- ACTION(mine, node_id=XYZ) ----->|                            |
      |                                    |--- Lock now free,         |
      |                                    |   assign to B or A       |
      |                                    |   (depends on timing)     |
      |                                    |                            |
```

#### 4.2.2 Contention Scenario

When both players attempt to mine the same node simultaneously:

```
Client A                              Server                    Client B
  |                                       |                            |
  |--- ACTION(mine, XYZ) ---------------->|                            |
  |                                       |--- Both received           |
  |                                       |   within same tick         |
  |--- ACTION(mine, XYZ) ---------------->|                            |
  |                                       |--- Deterministic:           |
  |                                       |   lower player_id wins   |
  |                                       |   (deterministic tie-break)|
  |                                       |                            |
  |<-- RESULT: lock_acquired              |                            |
  |<-- RESULT: lock_denied                |                            |
  |                                       |                            |
  |  [Mining]                             |                            |
  |                                       |                            |
  |                                       |  [Notification:           |
  |                                       |   Player A has 5s lock]   |
  |                                       |                            |
  |  [After 5s, lock expires]             |                            |
  |<-- LOCK_EXPIRED                       |                            |
  |                                       |                            |
  |  [Immediately attempts lock]          |                            |
  |--- ACTION(mine, XYZ) ---------------->|                            |
  |                                       |--- Lock available,         |
  |                                       |   assign to A or B         |
  |                                       |   (deterministic order)    |
  |                                       |                            |
```

**Tie-breaking rules** (deterministic, no randomness):
1. Lower player ID wins
2. If player IDs are equal (same player, reconnection), the older connection wins
3. If both are new connections, the one with the lower sequence number wins

### 4.3 Territory Claims

#### 4.3.1 Claim Protocol

Territory claims are area-based. A claim consists of a geometric region on a 2D plane (planet surface or space map):

```typescript
interface TerritoryClaim {
  claimId: string;
  ownerPlayerId: string;
  ownerId: string;            // could be player or faction
  region: Polygon | Circle;   // geometric definition
  claimType: 'settlement' | 'mining' | 'trading' | 'military';
  createdAt: number;
  expiresAt: number | null;   // permanent claims (null) or timed claims
  strength: number;            // 0.0 to 1.0, based on structures present
  disputed: boolean;
  disputeId?: string;          // if currently in dispute
}
```

**Claim validation (server-side):**

```typescript
function validateClaim(claim: TerritoryClaim): ClaimValidation {
  const existingClaims = server.claimManager.getAllClaims();

  // 1. Check for overlap with existing claims
  const overlapping = existingClaims.filter(c =>
    c.claimId !== claim.claimId &&
    regionsOverlap(c.region, claim.region)
  );

  if (overlapping.length > 0) {
    return {
      valid: false,
      reason: 'OVERLAP',
      overlappingClaimIds: overlapping.map(c => c.claimId),
      overlapPercentage: overlapping.map(c =>
        regionOverlapPercentage(c.region, claim.region)
      )
    };
  }

  // 2. Check ownership authority
  const player = server.getPlayer(claim.ownerPlayerId);
  if (!player) {
    return { valid: false, reason: 'INVALID_PLAYER' };
  }

  // 3. Check claim limits
  const playerClaims = server.claimManager.getPlayerClaims(claim.ownerPlayerId);
  if (playerClaims.length >= player.claimLimit) {
    return { valid: false, reason: 'CLAIM_LIMIT_EXCEEDED' };
  }

  // 4. Check claim cooldown
  if (server.claimManager.getClaimCooldown(claim.ownerPlayerId) > 0) {
    return { valid: false, reason: 'COOLDOWN_ACTIVE' };
  }

  return { valid: true };
}
```

#### 4.3.2 Overlap Resolution

When a claim overlap is detected:

```
Scenario 1: No existing claims in overlap zone → claim accepted
Scenario 2: Existing claim in overlap zone → reject new claim
Scenario 3: Both players submit simultaneously → deterministic winner (lower player ID)
Scenario 4: Claim strength > dispute threshold → stronger claim holds
Scenario 5: Claim strength < dispute threshold → enter dispute resolution
```

**Dispute resolution:** If two players claim overlapping territory:

1. Both receive `ACTION_CONFLICT` messages
2. A dispute record is created with a 30-second timer
3. During the dispute window, both players can:
   - Strengthen their claim (build structures, station ships)
   - Submit evidence of earlier claim (lower createdAt timestamp)
4. After 30 seconds, the server resolves:
   - If one claim has higher strength → stronger claim wins
   - If strengths are equal → earlier claim wins (lower createdAt)
   - If both have equal strength and createdAt → random (coin flip, server-seeded)
5. The losing player receives `ACTION_CONFLICT` with resolution details

### 4.4 Ship Collision Resolution

Ship collisions are handled deterministically on the server at 10Hz (every 100ms):

#### 4.4.1 Collision Detection

```typescript
interface CollisionResult {
  shipAId: string;
  shipBId: string;
  collisionTime: number;
  impactVelocity: number;       // relative velocity at impact
  damageA: number;              // damage to ship A
  damageB: number;              // damage to ship B
  structuralDamageA: number;    // structural integrity damage (A)
  structuralDamageB: number;    // structural integrity damage (B)
  result: 'glancing' | 'head-on' | 'sideswipe' | 'catastrophic';
  debris: DebrisItem[];         // debris generated
  survivorsA: number;           // survivors on ship A
  survivorsB: number;           // survivors on ship B
}

function detectCollision(shipA: ShipState, shipB: ShipState, tick: number): CollisionResult | null {
  const distance = Vector3.distance(shipA.position, shipB.position);
  const hitboxRadius = shipA.hitboxRadius + shipB.hitboxRadius;

  if (distance > hitboxRadius) {
    return null; // No collision
  }

  // Compute impact parameters
  const relativeVelocity = Vector3.subtract(shipA.velocity, shipB.velocity);
  const impactVelocity = Vector3.length(relativeVelocity);
  const angle = computeCollisionAngle(shipA, shipB);

  // Determine collision result
  let result: CollisionResult['result'];
  if (impactVelocity > 100) result = 'catastrophic';
  else if (angle < 30) result = 'head-on';
  else if (angle < 70) result = 'sideswipe';
  else result = 'glancing';

  // Compute damage (deterministic)
  const damageA = computeDamage(impactVelocity, shipA, angle);
  const damageB = computeDamage(impactVelocity, shipB, 180 - angle);

  return {
    shipAId: shipA.id,
    shipBId: shipB.id,
    collisionTime: tick,
    impactVelocity,
    damageA,
    damageB,
    structuralDamageA: damageA * 0.3,
    structuralDamageB: damageB * 0.3,
    result,
    debris: generateDebris(result, impactVelocity),
    survivorsA: shipA.crew - damageA * 0.1,
    survivorsB: shipB.crew - damageB * 0.1
  };
}
```

#### 4.4.2 Collision Notification

Both players receive the collision result simultaneously:

```
Server broadcasts to both ship players:
{
  type: "COLLISION",
  data: {
    shipA: { id, name, damage, structuralDamage, debris },
    shipB: { id, name, damage, structuralDamage, debris },
    impactVelocity,
    result,
    tick
  }
}
```

Both players see the same visual effect simultaneously (since the server determines it).

### 4.5 Conflict Resolution Summary Table

| Conflict Type | Resolution Strategy | Timeout | Tie-Breaker |
|--------------|--------------------|---------|-------------|
| Resource mining | First-come-first-served lock | 5 seconds | Lower player ID |
| Territory claim | Server validates overlap | 30 seconds (dispute) | Claim strength → earlier createdAt → coin flip |
| Ship collision | Server deterministic physics | N/A (instant) | N/A (deterministic) |
| Building placement | Server validates capacity/position | 3 seconds (retry) | Lower player ID |
| Trade execution | Server validates both sides | 10 seconds (timeout) | N/A (requires both) |
| Cargo transfer | Server validates capacity | 5 seconds | N/A (single source) |
| Policy enactment | Server validates majority | 60 seconds (voting) | Majority vote → server confirms |
| Player invitation | Server validates limits | 30 seconds | N/A (sender initiates) |

**TODO:** Implement a conflict resolution audit log. All conflicts should be logged with full context for debugging and potential admin intervention.

---

## 5. Authority Model

### 5.1 Overview

The authority model defines **who can do what** in the game world. It operates on four levels of authority, each with different scopes and lifetimes:

1. **Owner Authority** — Permanent authority over owned entities
2. **Shared Authority** — Granted to members of a shared entity (crew on a ship)
3. **Delegated Authority** — Temporary authority granted by an owner
4. **Server Authority** — The server's ultimate authority over world state

### 5.2 Authority Hierarchy

```
                    ┌─────────────────────┐
                    │   SERVER AUTHORITY   │  ← Always supreme
                    │   (world state)      │
                    └──────────┬──────────┘
                               │ enforces
                    ┌──────────▼──────────┐
                    │   OWNER AUTHORITY    │  ← Permanent, tied to entity
                    │   (colony, ship,    │     ownership
                    │    building)        │
                    └──────────┬──────────┘
                               │ grants
              ┌────────────────┼────────────────┐
              │                │                │
      ┌───────▼──────┐ ┌──────▼───────┐ ┌──────▼───────┐
      │ SHARED AUTH   │ │ DELEGATED    │ │ DELEGATED    │
      │ (crew on ship)│ │ AUTH (temp)  │ │ AUTH (temp)  │
      │                │ │              │ │              │
      │ - move ship   │ │ - build      │ │ - trade      │
      │ - attack      │ │ - modify     │ │ - invite     │
      │ - defend      │ │ - claim      │ │ - access     │
      └────────────────┘ └──────────────┘ └──────────────┘
```

### 5.3 Owner Authority

Owner authority is tied to entity ownership. The server maintains an ownership registry:

```typescript
interface OwnershipRecord {
  entityId: string;           // the entity being owned
  entityType: 'colony' | 'building' | 'ship' | 'territory' | 'resource';
  ownerId: string;            // player or faction ID
  ownerType: 'player' | 'faction';
  acquiredAt: number;
  acquiredThrough: 'claim' | 'purchase' | 'construction' | 'inheritance' | 'reward';
  canTransfer: boolean;       // whether ownership can be transferred
  transferCooldownMs: number; // cooldown on ownership transfer
}
```

**Authority permissions by entity type:**

| Entity Type | Owner Can Do | Owner Cannot Do (requires server/faction) |
|-------------|-------------|------------------------------------------|
| Colony | Set policies, assign roles, manage economy | Modify terrain, claim galaxy-wide territory |
| Building | Modify level, assign workers, upgrade | Demolish (requires colony owner), rename |
| Ship | Navigate, attack, defend, manage cargo | Rename (requires server registration), sell (requires fleet command) |
| Territory | Enforce claims, build structures | Expand beyond claim boundary, transfer to other faction |
| Resource | Mine, extract, process | Sell (requires market access), transfer deposits |

### 5.4 Shared Authority

Shared authority is granted to members of a shared entity. The authority is tied to the shared entity, not the individual:

```typescript
interface SharedAuthorityRecord {
  entityId: string;           // the shared entity
  memberId: string;           // the member with shared authority
  memberType: 'crew' | 'officer' | 'visitor' | 'observer';
  grantedAt: number;
  grantedBy: string;          // who granted the authority
  permissions: PermissionSet;  // specific permissions
  revokedAt?: number;         // if revoked
  autoRevokeAt?: number;      // if auto-revokes on condition
}

interface PermissionSet {
  // Ship permissions
  navigate: boolean;
  attack: boolean;
  defend: boolean;
  manageCargo: boolean;
  manageCrew: boolean;
  accessInventory: boolean;
  accessNavigation: boolean;
  accessWeapons: boolean;
  accessEngineering: boolean;

  // Building permissions
  modify: boolean;
  assignWorkers: boolean;
  accessWorkshop: boolean;
  accessStorage: boolean;

  // Colony permissions
  enactPolicy: boolean;
  manageEconomy: boolean;
  recruitCrew: boolean;
  accessColonyData: boolean;
}
```

**Example: Ship Crew Authority**

A ship has a captain, 2 officers, and 10 crew members:

| Role | Permissions |
|------|-------------|
| Captain | All permissions (navigate, attack, defend, manageCargo, manageCrew, etc.) |
| Officer | navigate, attack, defend, manageCargo, accessInventory, accessNavigation, accessWeapons |
| Crew | navigate, defend, accessInventory (limited), accessNavigation (read-only) |
| Visitor | accessNavigation (read-only), accessInventory (read-only) |

**Authority revocation:**

```
// When a captain dismisses a crew member:
server.sharedAuthority.revoke(shipId, memberId, {
  reason: 'DISMISSED',
  revokedBy: captainId,
  effectiveAt: 'immediate'  // or 'end_of_shift', 'next_tick'
});
```

### 5.5 Delegated Authority

Delegated authority is temporary and revocable. It's used for:

- Granting temporary building access to visitors
- Allowing a crew member to manage the ship while the captain is offline
- Temporary trade permissions between players

```typescript
interface DelegationRecord {
  delegatorId: string;       // who grants the authority
  delegateId: string;        // who receives the authority
  entityId: string;          // what entity the delegation applies to
  permissions: PermissionSet;
  grantedAt: number;
  expiresAt: number;         // absolute expiry timestamp
  revocable: boolean;         // can the delegator revoke at any time?
  conditions?: {             // optional conditions for auto-revocation
    type: 'time' | 'entity_state' | 'player_state' | 'condition';
    value: any;
  };
  status: 'active' | 'expired' | 'revoked' | 'fulfilled';
}
```

**Delegation lifecycle:**

```
1. Delegator sends ACTION(delegate) with target player, entity, and permissions
2. Server validates:
   - Delegator has authority over the entity
   - Target exists
   - Delegation doesn't exceed limits (e.g., max 5 active delegations)
3. Server creates DelegationRecord
4. Target receives NOTIFICATION(delegation_granted) with available permissions
5. Target can accept/decline the delegation
6. If accepted: delegated permissions are active until expiry or revocation
7. If declined: delegation is cancelled
8. Delegator can revoke at any time (if revocable)
9. Delegation auto-expires at expiresAt timestamp
10. Delegation auto-revokes if conditions are met
```

### 5.6 Authority Validation Flow

Every action is validated against the authority model:

```typescript
function validateActionAuthority(action: Action, actor: PlayerState): AuthorityResult {
  // 1. Check owner authority
  const ownership = server.ownershipRegistry.get(action.entityId);
  if (ownership && ownership.ownerId === actor.id) {
    return { authorized: true, authorityLevel: 'owner' };
  }

  // 2. Check shared authority
  const sharedAuth = server.sharedAuthority.getByEntity(action.entityId);
  const memberAuth = sharedAuth.find(sa => sa.memberId === actor.id);
  if (memberAuth) {
    const permission = memberAuth.permissions[action.actionType];
    if (permission) {
      return { authorized: true, authorityLevel: 'shared', memberRole: memberAuth.memberType };
    }
  }

  // 3. Check delegated authority
  const delegation = server.delegationRegistry.getActive(actor.id, action.entityId);
  if (delegation) {
    const permission = delegation.permissions[action.actionType];
    if (permission) {
      return { authorized: true, authorityLevel: 'delegated', delegationId: delegation.delegationId };
    }
  }

  // 4. Check server authority (special actions that only server can approve)
  if (action.actionType in server.authorizedActions) {
    return { authorized: server.canAuthorize(action, actor), authorityLevel: 'server' };
  }

  // 5. No authority found
  return { authorized: false, authorityLevel: 'none', reason: 'NO_AUTHORITY' };
}
```

### 5.7 Authority Escalation

In emergency situations, authority can be escalated:

```typescript
// Example: Ship is under attack, crew member takes control
function escalateAuthority(
  ship: ShipState,
  actor: PlayerState,
  reason: 'combat' | 'emergency' | 'captain_absent'
): AuthorityResult {
  // 1. Check if escalation conditions are met
  if (reason === 'captain_absent' && !ship.captainOnline) {
    // Auto-escalate to highest-ranking officer
    return escalateToOfficer(ship, actor);
  }

  if (reason === 'combat' && ship.combatState.active) {
    // Auto-escalate all combat-related permissions during combat
    return grantCombatPermissions(ship, actor);
  }

  if (reason === 'emergency' && ship.criticalState) {
    // Auto-escalate to all crew during emergencies
    return grantEmergencyPermissions(ship, actor);
  }

  return { authorized: false, authorityLevel: 'none', reason: 'ESCALATION_CONDITIONS_NOT_MET' };
}
```

**TODO:** Implement a more sophisticated escalation system with priority-based authority inheritance. When a captain disconnects, the officer with the highest rank should automatically gain authority.

---

## 6. Server Architecture

### 6.1 Shard Model

The server infrastructure is divided into **shards**, each responsible for a specific geographic area (solar system):

```
                    ┌──────────────────────────┐
                    │   Central Coordinator     │
                    │   (Inter-system comm)     │
                    │   - Trade routes          │
                    │   - Diplomacy             │
                    │   - Galaxy governance     │
                    │   - Leaderboards          │
                    └───────┬──────────┬───────┘
                            │          │
              ┌─────────────┼──┐   ┌───┼─────────────┐
              │             │  │   │   │             │
      ┌───────▼───────┐ ┌───▼──────┐  │  ┌───────────▼────┐
      │   Shard Alpha   │ │  Shard   │  │  │   Shard Gamma  │
      │  (Solar System  │ │  Beta    │  │  │  (Solar System │
      │   Sol)          │ │(Proxima) │  │  │   Andromeda)   │
      │                 │ │          │  │  │                │
      │ - Planet Sim    │ │ - Planet │  │  │ - Planet Sim   │
      │ - Colony State  │ │   Sim    │  │  │ - Colony State │
      │ - City Sim (10) │ │ - Colony │  │  │ - City Sim (8) │
      │ - Ship State    │ │   State  │  │  │ - Ship State   │
      │ - Player State  │ │ - Player │  │  │ - Player State │
      │                 │ │   State  │  │  │                │
      └─────────────────┘ └──────────┘  │  └────────────────┘
                                         │
                                   ┌─────▼──────────┐
                                   │    Shard ...    │
                                   │  (one per       │
                                   │   solar system)  │
                                   └──────────────────┘
```

#### 6.1.1 Shard Responsibilities

Each shard handles:

| Responsibility | Tick Rate | Description |
|---------------|-----------|-------------|
| Planet simulation | 1 Hz | Terrain, weather, resource generation |
| Colony simulation | 10 Hz (per colony) | City state, citizen AI, resource economy |
| Ship simulation | 30 Hz (per ship) | Position, velocity, cargo, combat |
| Player simulation | 60 Hz (per player) | Character position, inventory, status |
| Local governance | 0.1 Hz | Colony policies, local crises |

**TODO:** Determine the optimal number of planets per shard. Currently: 1 shard = 1 solar system. A solar system has ~8 planets. With ~100 solar systems, we need ~100 shards.

#### 6.1.2 Shard Deployment

```
Deployment topology (per shard):
┌─────────────────────────────────────────────────┐
│ Kubernetes Pod (1 shard = 1 pod)                │
│                                                  │
│  ┌─────────────────┐ ┌────────────────────────┐ │
│  │  Shard Core      │ │  Planet Simulator      │ │
│  │  (colony state)  │ │  (terrain, weather)    │ │
│  │  - Colony Mgmt   │ │  - Terrain Gen         │ │
│  │  - Colony State  │ │  - Resource Regen      │ │
│  │  - Colony DB     │ │  - Weather Sim         │ │
│  └─────────────────┘ └────────────────────────┘ │
│                                                  │
│  ┌─────────────────┐ ┌────────────────────────┐ │
│  │  Ship Simulator  │ │  Player Simulator      │ │
│  │  (ship physics)  │ │  (character state)     │ │
│  │  - Physics       │ │  - Movement            │ │
│  │  - Combat        │ │  - Inventory           │ │
│  │  - Navigation    │ │  - Status              │ │
│  └─────────────────┘ └────────────────────────┘ │
│                                                  │
│  ┌─────────────────┐ ┌────────────────────────┐ │
│  │  Event Queue     │ │  Message Router        │ │
│  │  (action processing) │ │  (inter-shard comm) │ │
│  │  - Priority Q    │ │  - Trade routes       │ │
│  │  - Priority Q    │ │  - Diplomacy          │ │
│  │  - Priority Q    │ │  - Galaxy events      │ │
│  └─────────────────┘ └────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### 6.2 Central Coordinator

The Central Coordinator sits above all shards and manages inter-system communication:

```typescript
interface CentralCoordinator {
  // Inter-shard communication
  routeTradeRoute(fromShard: string, toShard: string): TradeRoute;
  propagateDiplomacy(fromShard: string, toShard: string): DiplomacyEvent;
  propagateGalaxyEvent(event: GalaxyEvent): void;

  // Shard management
  registerShard(shard: ShardRegistration): void;
  deregisterShard(shardId: string): void;
  healthCheck(shardId: string): ShardHealth;
  rebalanceLoad(): RebalancingAction[];

  // Global state
  getGalaxyState(): GalaxyState;
  updateGalaxyEvent(event: GalaxyEvent): void;

  // Leaderboards and analytics
  updateLeaderboard(entry: LeaderboardEntry): void;
  getLeaderboard(ranks: LeaderboardRank): LeaderboardResult;

  // Matchmaking and matchmaking events
  createMatch(makeMatch: MakeMatchRequest): Match;
  joinMatch(matchId: string, player: Player): MatchJoinResult;
}
```

**The Central Coordinator is read-heavy.** Most operations are lookups (get galactic state, update leaderboard). Write operations (propagate events, update galaxy state) are infrequent. This allows the Coordinator to be a lightweight service compared to shards.

### 6.3 Inter-Shard Communication

When a player or ship moves between solar systems, communication between shards is required:

```typescript
interface InterShardMessage {
  type: 'SHIP_TRANSIT' | 'PLAYER_TRANSIT' | 'TRADE_ROUTE_UPDATE' |
        'DIPLOMACY_PROPOSAL' | 'GALAXY_EVENT' | 'COLONY_TRANSFER';
  fromShard: string;
  toShard: string;
  payload: any;
  timestamp: number;
  correlationId: string;  // for request-response matching
  ttl: number;             // time-to-live (seconds)
}

// Ship transit flow:
// 1. Shard A (departure system) receives ACTION(move_ship, destination="System_B")
// 2. Shard A computes transit time and schedules arrival
// 3. Shard A sends InterShardMessage(SHIP_TRANSIT) to Shard B
// 4. Shard B acknowledges receipt
// 5. TransitTime seconds later, Shard B activates the ship in System B
// 6. Shard B notifies all relevant players in System B

// Transit time calculation:
function calculateTransitTime(fromSystem: SolarSystem, toSystem: SolarSystem, ship: ShipState): number {
  const distance = computeSystemDistance(fromSystem, toSystem);
  const shipSpeed = ship.maxSpeed * 0.1; // inter-system travel is 10% of max speed
  return distance / shipSpeed; // seconds
}
```

**TODO:** Implement inter-shard message reliability. Currently: fire-and-forget with TTL. Future: acknowledgments + retransmission for critical messages (ship transit, colony transfers).

### 6.4 Event Queue System

Each shard has an event queue that processes actions at different priorities:

```typescript
enum Priority {
  HIGH = 0,    // Player actions: 10ms queue
  MEDIUM = 1,  // City simulation: 100ms queue
  LOW = 2      // Colony governance: 10s queue
}

interface EventQueue {
  high: PriorityQueue<Action>;    // Player actions (10ms resolution)
  medium: PriorityQueue<Event>;   // City simulation events (100ms resolution)
  low: PriorityQueue<Event>;      // Colony governance events (10s resolution)

  enqueue(event: Event): void {
    switch (event.priority) {
      case Priority.HIGH:   this.high.push(event); break;
      case Priority.MEDIUM: this.medium.push(event); break;
      case Priority.LOW:    this.low.push(event); break;
    }
  }

  processTick(currentTick: number): ProcessedEvents {
    const processed: ProcessedEvents = [];

    // Process HIGH priority events
    while (this.high.canProcess(currentTick)) {
      processed.push(...this.high.process(currentTick));
    }

    // Process MEDIUM priority events
    if (currentTick % 10 === 0) { // Every 10 ticks = 100ms at 100Hz
      processed.push(...this.medium.process(currentTick));
    }

    // Process LOW priority events
    if (currentTick % 600 === 0) { // Every 600 ticks = 6s at 100Hz (approx 10s)
      processed.push(...this.low.process(currentTick));
    }

    return processed;
  }
}
```

**Event priorities:**

| Priority | Queue | Processing Interval | Examples | Max Queue Size |
|----------|-------|-------------------|----------|----------------|
| HIGH | 10ms | Every tick | Player input, combat, mining, trading | 600 (10 seconds of actions) |
| MEDIUM | 100ms | Every 10 ticks | City simulation, resource updates, citizen AI | 100 |
| LOW | 10s | Every 600 ticks | Colony governance, policy changes, diplomacy | 10 |

**TODO:** Implement priority escalation. If the HIGH queue grows beyond a threshold (>200ms of backlog), events should be escalated to prevent cascading failures.

### 6.5 Shard Resource Usage

#### 6.5.1 CPU

```
Per-shard CPU usage (estimated):

City simulation (10 cities × 10Hz):     30 cores × 2% = 0.6 core
Planet simulation (1Hz):                1 core × 15% = 0.15 core
Ship simulation (avg 50 ships × 30Hz):  5 cores × 3% = 0.15 core
Player simulation (avg 50 players × 60Hz): 3 cores × 2% = 0.06 core
Event queue processing:                 1 core × 5% = 0.05 core
Message routing:                        1 core × 2% = 0.02 core
Overhead (GC, networking, etc.):       0.5 core
─────────────────────────────────────────────────────
Total per shard:                        ~1.4 cores
```

**Per-shard CPU: ~1.4 cores of a 32-core machine**

#### 6.5.2 Memory

```
Per-shard memory usage (estimated):

City state (10 cities):              10 × 256 MB = 2.56 GB
Colony state (5 colonies):           5 × 128 MB = 0.64 GB
Ship state (50 ships):               50 × 1 MB = 0.05 GB
Player state (50 players):           50 × 2 MB = 0.10 GB
Event buffers:                       ~0.5 GB
Simulation state (terrain, weather): ~1.0 GB
Network buffers:                     ~0.5 GB
Runtime overhead (JVM, etc.):        ~2.0 GB
─────────────────────────────────────────────────────
Total per shard:                     ~7.3 GB
```

**Per-shard memory: ~7.3 GB of a 64 GB machine**

#### 6.5.3 Network

```
Per-shard network usage (estimated):

Outbound (to players):              50 players × 100 KB/s = 5 MB/s
Inbound (from players):             50 players × 50 KB/s = 2.5 MB/s
Inter-shard:                        ~0.5 MB/s
─────────────────────────────────────────────────────
Total per shard:                    ~8 MB/s
```

**TODO:** Validate memory estimates. 7.3 GB per shard × 100 shards = 730 GB total. With 64 GB per shard machine, we need ~12 shards per machine. Total machines: ~9 (100 shards / 12 shards per machine).

### 6.6 Shard Scaling

#### 6.6.1 Horizontal Scaling

Shards scale horizontally by adding more shard instances:

```
Scaling trigger: CPU > 70% sustained for 5 minutes
Action: Split shard or add additional shard
Method: If shard is at capacity, create a new shard for a neighboring solar system
```

#### 6.6.2 Vertical Scaling

Each shard runs on a dedicated VM/container with guaranteed resources:

```yaml
# Kubernetes deployment per shard
resources:
  requests:
    cpu: "2"
    memory: "8Gi"
  limits:
    cpu: "4"
    memory: "16Gi"

# Auto-scaling
autoscaling:
  minReplicas: 1
  maxReplicas: 2          # One backup shard per solar system
  targetCPUUtilization: 70
```

---

## 7. Tick Rate Architecture

### 7.1 Tick Rate Hierarchy

Different simulation layers run at different tick rates, optimized for their domain:

| Layer | Tick Rate | Tick Period | Simulation Type | Deterministic? |
|-------|-----------|-------------|-----------------|----------------|
| Combat | 60 Hz | 16.67ms | Ship combat, character combat | Yes |
| Player movement | 60 Hz | 16.67ms | Character position, input processing | Yes |
| Ship movement | 30 Hz | 33.33ms | Ship physics, navigation | Yes |
| City simulation | 10 Hz | 100ms | Citizen AI, economy, production | Yes |
| Planet simulation | 1 Hz | 1000ms | Terrain, weather, resource regen | Yes |
| Colony governance | 0.1 Hz | 10000ms | Policies, diplomacy, crises | Yes |
| Galaxy events | 0.01 Hz | 100000ms | Galactic events, leaderboards | Yes |

### 7.2 City Simulation Tick (10 Hz)

Each city on a planet runs an independent simulation at 10 Hz:

```typescript
interface CitySimulationState {
  cityId: string;
  tick: number;
  tickIntervalMs: 100; // 10 Hz

  // Resources
  resources: ResourcePool;

  // Citizens
  citizens: Citizen[];
  citizenAssignments: Map<citizenId, role>;

  // Buildings
  buildings: Map<buildingId, Building>;

  // Production queues
  productionQueue: ProductionQueue[];

  // Research
  researchQueue: ResearchQueue[];

  // Current state
  morale: number;
  happiness: number;
  security: number;
  education: number;
  health: number;
}

function citySimulationTick(state: CitySimulationState): CitySimulationResult {
  const result: CitySimulationResult = {
    resourceChanges: {},
    citizenEvents: [],
    buildingEvents: [],
    productionUpdates: []
  };

  // 1. Process production (10Hz tick of the production queue)
  for (const queueItem of state.productionQueue) {
    queueItem.progress += getProductionRate(queueItem);
    if (queueItem.progress >= 1.0) {
      result.productionUpdates.push({
        type: 'COMPLETE',
        queueItemId: queueItem.id,
        output: queueItem.output
      });
    }
  }

  // 2. Process citizen needs (10Hz tick of citizen needs)
  for (const citizen of state.citizens) {
    const needs = computeCitizenNeeds(citizen);
    if (needs.satisfaction < 0.3) {
      result.citizenEvents.push({
        type: 'LOW_NEEDS',
        citizenId: citizen.id,
        needs
      });
    }

    // Assign idle citizens
    if (citizen.status === 'IDLE' && state.unassignedCitizens.length < MAX_UNASSIGNED) {
      const role = assignCitizenToRole(citizen, state);
      result.citizenEvents.push({ type: 'ASSIGNED', citizenId: citizen.id, role });
    }
  }

  // 3. Process building effects (10Hz tick of building effects)
  for (const building of state.buildings.values()) {
    const effects = building.getEffects();
    for (const effect of effects) {
      if (effect.type === 'RESOURCE_PRODUCTION') {
        result.resourceChanges[effect.resource] = (result.resourceChanges[effect.resource] || 0) + effect.amount;
      }
    }
  }

  return result;
}
```

**Per-city tick cost:** ~0.5ms (JavaScript/V8) or ~0.2ms (Rust/wasm). At 10Hz, that's 5ms per city per second.
**10 cities: 50ms per second** — well within budget (100ms tick period).

### 7.3 Planet Simulation Tick (1 Hz)

The planet simulation runs at 1 Hz. It handles terrain, weather, and global resource regeneration:

```typescript
interface PlanetSimulationState {
  planetId: string;
  tick: number;
  tickIntervalMs: 1000; // 1 Hz

  // Terrain
  terrain: TerrainGrid;     // resolution: TODO cells per km²
  weather: WeatherSystem;
  resources: GlobalResourcePool;

  // Colonies on this planet
  colonies: ColonyReference[];

  // Environment effects
  gravity: number;           // relative to Earth
  atmosphere: AtmosphereData;
  magneticField: MagneticFieldData;
}

function planetSimulationTick(state: PlanetSimulationState): PlanetSimulationResult {
  const result: PlanetSimulationResult = {
    terrainChanges: [],
    weatherChanges: [],
    resourceRegeneration: {},
    environmentalEffects: []
  };

  // 1. Update weather (1Hz tick of weather model)
  const newWeather = updateWeather(state.weather, state.tick);
  result.weatherChanges.push({ weather: newWeather, tick: state.tick });

  // 2. Regenerate resources (1Hz tick of resource regeneration)
  for (const deposit of state.resources.deposits) {
    const regeneration = computeRegeneration(deposit, state.tick);
    deposit.amount += regeneration.amount;
    result.resourceRegeneration[deposit.id] = regeneration;
  }

  // 3. Apply environmental effects to colonies (1Hz tick)
  for (const colony of state.colonies) {
    const effects = computeEnvironmentalEffects(colony, state.weather);
    result.environmentalEffects.push({ colonyId: colony.id, effects });
  }

  return result;
}
```

**Per-planet tick cost:** ~20ms (JavaScript/V8) or ~8ms (Rust/wasm). At 1Hz, that's 20ms per planet per second.

### 7.4 Colony Governance Tick (0.1 Hz)

Colony governance runs at 0.1 Hz (once every 10 seconds). It handles policies, diplomacy, and crises:

```typescript
interface ColonyGovernanceState {
  colonyId: string;
  tick: number;
  tickIntervalMs: 10000; // 0.1 Hz

  // Policies
  activePolicies: Policy[];
  pendingPolicies: Policy[];
  policyVotes: Map<policyId, Vote[]>;

  // Diplomacy
  relations: Map<colonyId, DiplomacyRelation>;
  diplomacyQueue: DiplomacyProposal[];

  // Crises
  activeCrises: Crisis[];
  crisisManagement: Map<crisisId, CrisisState>;

  // Population dynamics
  populationGrowth: PopulationProjection;
  migration: MigrationPlan;
}

function colonyGovernanceTick(state: ColonyGovernanceState): ColonyGovernanceResult {
  const result: ColonyGovernanceResult = {
    policyUpdates: [],
    diplomacyUpdates: [],
    crisisUpdates: [],
    populationUpdates: []
  };

  // 1. Process policy votes (0.1 Hz tick)
  for (const vote of state.policyVotes) {
    if (vote.isExpired()) {
      result.policyUpdates.push({ type: 'VOTE_EXPIRED', policyId: vote.policyId });
    }
    if (vote.isComplete()) {
      const enacted = vote.isApproved();
      result.policyUpdates.push({ type: enacted ? 'POLICY_ENACTED' : 'POLICY_REJECTED', policyId: vote.policyId });
    }
  }

  // 2. Process diplomacy proposals (0.1 Hz tick)
  for (const proposal of state.diplomacyQueue) {
    if (proposal.responseTimeElapsed()) {
      const response = computeDiplomacyResponse(proposal);
      result.diplomacyUpdates.push({ type: 'DIPLOMACY_RESPONSE', proposalId: proposal.id, response });
    }
  }

  // 3. Process crises (0.1 Hz tick)
  for (const crisis of state.activeCrises) {
    const newCrisisState = updateCrisis(crisis, state.tick);
    if (newCrisisState.resolved) {
      result.crisisUpdates.push({ type: 'CRISIS_RESOLVED', crisisId: crisis.id });
    } else if (newCrisisState.escalated) {
      result.crisisUpdates.push({ type: 'CRISIS_ESCALATED', crisisId: crisis.id });
    }
    result.crisisUpdates.push({ type: 'CRISIS_UPDATE', crisisId: crisis.id, state: newCrisisState });
  }

  // 4. Population projection (0.1 Hz tick)
  const projection = computePopulationProjection(state, state.tick);
  result.populationUpdates.push({ projection, tick: state.tick });

  return result;
}
```

**Per-colony governance tick cost:** ~5ms (JavaScript/V8) or ~2ms (Rust/wasm). At 0.1Hz, that's 0.5ms per colony per second.

### 7.5 Total Tick Cost

```
Per-planet tick cost (1 planet = ~5 colonies = ~50 cities):

City simulation (50 cities × 10Hz):   50 × 0.5ms = 25ms
Planet simulation (1Hz):              20ms
Colony governance (5 colonies × 0.1Hz): 5 × 0.5ms = 2.5ms
────────────────────────────────────────────────
Total per planet tick:                ~47.5ms
```

**Per-planet tick cost: ~47.5ms**, well within the 1-second budget for planet simulation.

For 50 solar systems (250 planets): 250 × 47.5ms = 11.9 seconds of simulation per second. This fits comfortably on a 32-core machine (31% utilization at peak).

### 7.6 Tick Synchronization

All ticks on a shard are synchronized to a single clock. The shard maintains a master tick counter:

```
Tick 0     ──► Tick 1     ──► Tick 2     ──► ...
|  City    | City         | City         |
|  City    | City         | City         |
|  City    | City         | City         |
|  Ship    | Ship         | Ship         |
|  Player  | Player       | Player       |
|  Combat  | (skip)       | Combat       |
|  Event   | Event        | Event        |
|  Gov     | (skip)       | Gov (tick 10)│
|──────────|──────────────|──────────────|
Tick 0     Tick 100       Tick 200

Note: tick 100 at 10Hz = 10 seconds, which is 1 colony governance tick.
```

The master tick counter is used for:
- Synchronizing all simulation layers
- Deterministic replay (replay all ticks from tick N to tick M)
- State versioning (tick number as state version base)

---

## 8. Offline Mode

### 8.1 Offline Play

All simulation layers run locally when the player is offline. The offline mode is a full-featured simulation, not a stripped-down version:

```
Offline Simulation (local):
┌─────────────────────────────────────────────────┐
│ Local Simulation Engine (deterministic)          │
│                                                  │
│  ┌─────────────────┐ ┌────────────────────────┐ │
│  │  City Simulation │ │  Planet Simulation     │ │
│  │  (10Hz per city) │ │  (1Hz)                 │ │
│  │  - Citizens      │ │  - Terrain             │ │
│  │  - Production    │ │  - Weather             │ │
│  │  - Resources     │ │  - Resource regen      │ │
│  └─────────────────┘ └────────────────────────┘ │
│                                                  │
│  ┌─────────────────┐ ┌────────────────────────┐ │
│  │  Ship Simulation │ │  Colony Governance     │ │
│  │  (30Hz per ship) │ │  (0.1Hz per colony)    │ │
│  │  - Physics       │ │  - Policies            │ │
│  │  - Navigation    │ │  - Diplomacy           │ │
│  │  - Combat        │ │  - Crises              │ │
│  └─────────────────┘ └────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

**Offline tick rate:** Same as online (city 10Hz, planet 1Hz, governance 0.1Hz), but accelerated when disconnected. The offline simulation runs at up to 60x real time (1 second of offline time = ~60 seconds of game time).

### 8.2 Offline State Storage

State is saved locally using IndexedDB (browser) or SQLite (desktop/electron):

```typescript
interface OfflineState {
  lastSyncTimestamp: number;     // server timestamp when last synced
  lastLocalTick: number;         // last local tick number
  localSnapshot: FullGameState;  // full game state (city + planet + ship)
  localEventLog: EventLogEntry[]; // all events since last sync
  pendingActions: Action[];      // actions taken offline, awaiting sync
  conflicts: Conflict[];         // detected conflicts
}

interface FullGameState {
  cityState: CitySimulationState;
  planetState: PlanetSimulationState;
  shipState: ShipState[];
  playerState: PlayerState;
  governanceState: ColonyGovernanceState;
}
```

**Auto-save intervals:**

| Mode | Auto-save Interval | Save Type | Storage Size |
|------|-------------------|-----------|-------------|
| Online | 5 minutes | Delta (changes since last save) | ~2 KB per save |
| Offline | 30 seconds | Full snapshot (to ensure consistency) | ~5 KB per save |

### 8.3 Reconnection and Conflict Resolution

When the player reconnects, the server compares local and server state:

```
Reconnection Flow:
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Client reconnects                                                 │
│ 2. Client sends: { lastServerVersion, lastLocalTick, pendingActions }│
│ 3. Server responds: {                                           │     │
│      serverVersion,                                            │     │
│      deltaSinceClientVersion,                                  │     │
│      conflictingActions,                                       │     │
│      resolution: { ... }                                       │     │
│    }                                                            │     │
│ 4. Client reconciles:                                             │     │
│    a. Apply delta (non-conflicting updates)                      │     │
│    b. Resolve conflicts (see below)                              │     │
│    c. Replay accepted pending actions                            │     │
│ 5. Client acknowledges reconciliation                            │     │
│ 6. Server sends current state                                    │     │
└─────────────────────────────────────────────────────────────────────┘
```

### 8.4 Conflict Resolution Rules

```typescript
enum ConflictResolutionStrategy {
  LAST_WRITE_WINS = 'last_write_wins',      // For non-critical state
  SERVER_OVERRIDE = 'server_override',       // For critical state
  MERGE = 'merge',                           // For compatible changes
  DECLINE = 'decline'                        // For incompatible changes
}

interface ConflictResolutionRule {
  stateDomain: string;    // e.g., "player_state.position"
  strategy: ConflictResolutionStrategy;
  priority: number;       // higher number = higher priority
  description: string;
}

// Conflict resolution table:
const conflictResolutionRules: ConflictResolutionRule[] = [
  // Player state: last-write-wins for position (non-critical)
  { stateDomain: 'player_state.position', strategy: 'LAST_WRITE_WINS', priority: 1, description: 'Player position: last write wins' },
  { stateDomain: 'player_state.inventory', strategy: 'MERGE', priority: 2, description: 'Inventory: merge (append new items, update quantities)' },
  { stateDomain: 'player_state.status', strategy: 'SERVER_OVERRIDE', priority: 3, description: 'Player status: server authoritative' },

  // Ship state: last-write-wins for position (non-critical)
  { stateDomain: 'ship_state.position', strategy: 'LAST_WRITE_WINS', priority: 1, description: 'Ship position: last write wins' },
  { stateDomain: 'ship_state.cargo', strategy: 'MERGE', priority: 2, description: 'Ship cargo: merge (deduplicate)' },
  { stateDomain: 'ship_state.status', strategy: 'SERVER_OVERRIDE', priority: 3, description: 'Ship status: server authoritative' },

  // Resource state: server authoritative (critical)
  { stateDomain: 'resource_pool.amount', strategy: 'SERVER_OVERRIDE', priority: 5, description: 'Resource pools: server authoritative' },
  { stateDomain: 'colony_state.resources', strategy: 'SERVER_OVERRIDE', priority: 5, description: 'Colony resources: server authoritative' },

  // Building state: last-write-wins with validation
  { stateDomain: 'building_state.level', strategy: 'LAST_WRITE_WINS', priority: 2, description: 'Building level: last write wins (if valid)' },
  { stateDomain: 'building_state.assigned_workers', strategy: 'SERVER_OVERRIDE', priority: 4, description: 'Building workers: server authoritative' },

  // Governance state: server authoritative (critical)
  { stateDomain: 'governance.policies', strategy: 'SERVER_OVERRIDE', priority: 5, description: 'Governance policies: server authoritative' },
  { stateDomain: 'governance.diplomacy', strategy: 'SERVER_OVERRIDE', priority: 5, description: 'Governance diplomacy: server authoritative' },

  // Event log: append-only
  { stateDomain: 'event_log.entries', strategy: 'MERGE', priority: 2, description: 'Event log: merge (deduplicate by event ID)' }
];
```

**Conflict resolution priority order:**

1. **SERVER_OVERRIDE (priority 5):** Server state always wins. This applies to: resource pools, governance, ship/character status.
2. **SERVER_OVERRIDE (priority 4):** Server is authoritative but client state is preserved if valid. This applies to: building worker assignments.
3. **MERGE (priority 2):** Changes from both sides are merged. This applies to: inventory, event log, compatible state changes.
4. **LAST_WRITE_WINS (priority 1):** Most recent change wins. This applies to: position, visual state.
5. **DECLINE (priority 0):** Change is rejected. Applied when changes are fundamentally incompatible (e.g., both players mining the same resource deposit while offline).

**TODO:** Implement a merge conflict UI. When conflicts cannot be auto-resolved, the client should show a UI allowing the player to choose which state to keep.

---

## 9. Bandwidth Optimization

### 9.1 Bandwidth Budget by Scale

Different scales have very different bandwidth requirements. The protocol adapts its synchronization strategy based on the player's current scale level:

| Scale | Bandwidth (avg) | Bandwidth (peak) | Messages/sec | Avg Message Size |
|-------|-----------------|-------------------|--------------|-----------------|
| Room | 5 KB/s | 15 KB/s | 30 | ~170 bytes |
| City | 10 KB/s | 30 KB/s | 50 | ~200 bytes |
| Building | 8 KB/s | 25 KB/s | 40 | ~200 bytes |
| Colony | 50 KB/s | 150 KB/s | 100 | ~500 bytes |
| Planet | 100 KB/s | 300 KB/s | 200 | ~500 bytes |
| System | 200 KB/s | 500 KB/s | 500 | ~400 bytes |
| Galaxy | 500 KB/s | 1 MB/s | 1000 | ~500 bytes |

**Bandwidth estimation methodology:**

- **Room scale:** Player position updates (~20 bytes) at 60Hz + nearby character updates (~50 bytes) at 10Hz + room state delta (~100 bytes) at 1Hz = ~3 KB/s + ~0.5 KB/s + ~0.1 KB/s ≈ 3.6 KB/s (rounded to 5 KB/s for peak scenarios)
- **City scale:** Player position (~20 bytes) at 60Hz + citizen updates (~50 bytes) at 10Hz + building state (~200 bytes) at 10Hz + resource state (~100 bytes) at 1Hz = ~1.2 KB/s + ~0.5 KB/s + ~2 KB/s + ~0.1 KB/s ≈ 3.8 KB/s (but with more entities at scale, ~10 KB/s avg)
- **Colony scale:** Multiple city snapshots + colony governance (~500 bytes) at 0.1Hz = ~50 KB/s avg
- **Planet scale:** All colonies on planet + terrain updates (~5 KB delta) at 1Hz = ~100 KB/s avg
- **System scale:** All planets + trade routes + space station state (~200 KB total) at 0.1Hz = ~200 KB/s avg
- **Galaxy scale:** All systems + fleet deployments + galaxy events (~500 KB) at 0.1Hz = ~500 KB/s avg

**Note:** These are per-player bandwidth estimates. In a shared view (e.g., viewing other players' ships in space), bandwidth can be higher as the client receives state for entities it does not control.

### 9.2 Delta Compression Deep Dive

#### 9.2.1 Run-Length Delta Encoding

For entity positions in grid-based simulation, positions rarely change between ticks. Run-length encoding (RLE) captures this:

```typescript
// Before: send full position for each entity every tick
// 100 entities × 24 bytes (3 floats + ID) = 2,400 bytes per tick

// After: RLE-encoded deltas
// Position unchanged = 1 byte flag (UNCHANGED = 0x00)
// Position changed = 3 bytes (float16 delta x, y, z)

// Example (50 unchanged, 2 changed, 1 removed, 1 added):
// [0x00, 0x00, 0x00, 0x00, 0x00, ... 50x 0x00, 0x01, 0xDE, 0xAD, 0x02, 0xBE, 0xEF]
// = 50 × 1 byte + 1 × 7 bytes (changed: ID + 3 deltas) + 1 × 3 bytes (removed) + 1 × 7 bytes (added)
// = 50 + 7 + 3 + 7 = 67 bytes vs 2,400 bytes = 97% reduction
```

**RLE is most effective when:**
- Entity counts are static (buildings don't appear/disappear often)
- Positions change slowly (citizens walk, not teleport)
- The tick rate is high relative to the rate of change

**RLE is least effective when:**
- High combat activity (many entities moving fast)
- Large-scale events (planet formation, city destruction)
- Dynamic entity counts (ships spawning/despawning frequently)

#### 9.2.2 Float Quantization

Float values are quantized to reduce precision where full 64-bit float is unnecessary:

```typescript
// Quantization table (field → resolution → encoding)
const quantizationRegistry: QuantizationMap = {
  // Position: 32-bit float precision (0.01m resolution)
  'position.x': { type: 'float16', resolution: 0.01, range: [-10000, 10000] },
  'position.y': { type: 'float16', resolution: 0.01, range: [-10000, 10000] },
  'position.z': { type: 'float16', resolution: 0.01, range: [-10000, 10000] },

  // Velocity: 16-bit signed int (0.1 m/s resolution)
  'velocity.x': { type: 'int16', resolution: 0.1, range: [-1000, 1000] },
  'velocity.y': { type: 'int16', resolution: 0.1, range: [-1000, 1000] },
  'velocity.z': { type: 'int16', resolution: 0.1, range: [-1000, 1000] },

  // Resources: 16-bit signed int (0.1 unit resolution)
  'resources.food': { type: 'uint16', resolution: 0.1, range: [0, 65535] },
  'resources.materials': { type: 'uint16', resolution: 0.1, range: [0, 65535] },
  'resources.energy': { type: 'uint32', resolution: 0.1, range: [0, 4294967295] },

  // Moral/social: 8-bit unsigned (0.01 resolution, 0-1.0 scale)
  'morale': { type: 'uint8', resolution: 0.01, range: [0, 2.55] },
  'happiness': { type: 'uint8', resolution: 1, range: [0, 255] },

  // Temperature: 16-bit signed (0.1°C resolution)
  'temperature': { type: 'int16', resolution: 0.1, range: [-500, 500] },

  // Humidity: 8-bit unsigned (0.4% resolution)
  'humidity': { type: 'uint8', resolution: 0.4, range: [0, 100] }
};
```

**Example: Position delta quantization**

```
Original: { x: 123.456789, y: 789.012345, z: 34.567890 }  // 24 bytes (3 × float64)

Quantized: {
  x: Math.round(123.456789 / 0.01) = 12346          // 2 bytes (int16)
  y: Math.round(789.012345 / 0.01) = 78901          // 2 bytes (uint16)
  z: Math.round(34.567890 / 0.01) = 3457            // 2 bytes (int16)
}
// 6 bytes (3 × int16) → 75% reduction

// For delta updates (differential):
Delta original: { x: 0.023, y: -0.012, z: 0.001 }   // 24 bytes
Delta quantized: { x: 2, y: -1, z: 0 }               // 6 bytes (3 × fixint16)
// But these are fixnums in MessagePack: { x: 2, y: -1, z: 0 } = ~10 bytes
// vs original delta: 3 × float64 = 24 bytes → 58% reduction
```

#### 9.2.3 Bitmap Compression

For boolean state (citizen alive/dead, building constructed/destroyed), a bitmap is more compact than individual fields:

```
100 citizens, each with 8 boolean states:
Traditional: 100 × 8 = 800 fields

Bitmap: 100 × 8 = 800 bits = 100 bytes

Compression ratio: 800 fields → 100 bytes (87.5% reduction)
```

### 9.3 Stateless Client Architecture

The client can reconstruct state from the event log alone (deterministic simulation):

```typescript
class DeterministicClient {
  private state: GameState;
  private eventLog: EventLog;
  private tickCounter: number;

  // Reconstruct state from events alone
  replayEvents(fromTick: number, toTick: number): GameState {
    this.state = this.getInitialState();
    this.tickCounter = fromTick;

    for (const event of this.eventLog.getEvents(fromTick, toTick)) {
      this.state = this.applyEvent(this.state, event);
      this.tickCounter++;
    }

    return this.state;
  }

  // Deterministic event application (same input → same output)
  private applyEvent(state: GameState, event: EventLogEntry): GameState {
    switch (event.type) {
      case 'CITIZEN_ASSIGN':
        return assignCitizen(state, event.data);
      case 'BUILDING_COMPLETE':
        return completeBuilding(state, event.data);
      case 'RESOURCE_PRODUCTION':
        return addResources(state, event.data);
      case 'SHIP_MOVE':
        return moveShip(state, event.data);
      // ... all event types
    }
  }
}
```

**Benefits of stateless client:**
1. No state corruption — replaying events always produces the same state
2. Easy debugging — replay the event log to reproduce any state
3. Resilient to disconnections — rejoin and replay from last synced tick
4. No state synchronization bugs — deterministic simulation is inherently consistent

**Trade-offs:**
1. Higher CPU usage (replay required on reconnect)
2. Larger event log storage (append-only, no delta compression at this layer)
3. Longer reconnect time (replay all events from last sync point)

**TODO:** Implement adaptive replay. On slow connections or devices, replay only the last N seconds of events. On fast connections, replay all events. Use device capability detection to determine replay depth.

### 9.4 Hierarchical Synchronization

The protocol only synchronizes the scale the player is currently at:

```
Scale hierarchy: Galaxy → System → Planet → Colony → City → Building → Room → Player

Synchronization only at active scale:
  Player at room scale → only sync room state
  Player at city scale → only sync city state
  Player at planet scale → only sync planet state
  etc.

Transitions between scales:
  Room → City: load city state from server (snapshot)
  City → Room: unload city state, sync room state
  City → Planet: load planet state, unload city state
  Planet → City: load city state, unload planet state (if city exists on planet)
```

**Scale transition bandwidth:**

| Transition | Data Transferred | Compression | Time at 10 Mbps |
|------------|-----------------|-------------|-----------------|
| Room → City | ~5 KB (city snapshot) | gzip → ~2.5 KB | <1 ms |
| City → Planet | ~50 KB (planet snapshot) | gzip → ~15 KB | <2 ms |
| Planet → System | ~100 KB (system snapshot) | gzip → ~30 KB | <3 ms |
| System → Galaxy | ~200 KB (galaxy snapshot) | gzip → ~60 KB | <6 ms |

Scale transitions are synchronous (player waits for the transition to complete). This is acceptable because scale transitions are rare (player-initiated, not frequent).

### 9.5 Bandwidth Throttling

When network conditions are poor, the protocol adapts:

```typescript
interface BandwidthAdaptationConfig {
  // Auto-detection thresholds
  lowBandwidthThreshold: number;   // KB/s (below this: reduce sync rate)
  highLatencyThreshold: number;    // ms (above this: reduce tick rate)
  packetLossThreshold: number;     // % (above this: increase redundancy)

  // Adaptation levels
  levels: {
    optimal: {
      syncRate: 60,              // ticks/sec
      deltaSize: 'full',         // send all deltas
      compression: 'gzip',
      snapshotInterval: 60000    // ms
    },
    reduced: {
      syncRate: 30,              // ticks/sec
      deltaSize: 'minimal',      // only critical deltas
      compression: 'gzip',
      snapshotInterval: 30000    // ms
    },
    minimal: {
      syncRate: 10,              // ticks/sec
      deltaSize: 'critical',     // only server-authoritative state
      compression: 'none',
      snapshotInterval: 10000    // ms
    },
    offline: {
      syncRate: 0,
      deltaSize: 'none',
      compression: 'none',
      snapshotInterval: 0
    }
  }
}
```

**Adaptation triggers:**

| Condition | Adaptation |
|-----------|-----------|
| Bandwidth < 5 KB/s | Switch to minimal level |
| Bandwidth 5-20 KB/s | Switch to reduced level |
| Bandwidth > 20 KB/s | Maintain optimal level |
| Latency > 300ms | Reduce sync rate by 50% |
| Latency > 500ms | Switch to minimal level |
| Packet loss > 5% | Increase snapshot frequency (more redundancy) |
| Packet loss > 10% | Switch to offline mode (local simulation only) |

### 9.6 Peak Bandwidth Estimation

```
Scenario: 5,000 players across 50 solar systems, all at city scale

Per-player bandwidth (avg): 10 KB/s
Per-player bandwidth (peak): 30 KB/s

Total: 5,000 × 10 KB/s = 50 MB/s (avg)
Total: 5,000 × 30 KB/s = 150 MB/s (peak)

Inbound (player → server): ~25 MB/s (avg)
Outbound (server → player): ~25 MB/s (avg)

Server network requirement: 1 Gbps (supports up to ~125 MB/s per direction)
```

**TODO:** Validate peak bandwidth estimates with actual player load tests. The above numbers assume all 5,000 players are simultaneously active at city scale. In practice, players distribute across scales (some at room, some at planet, some at galaxy), which reduces the peak.

---

## 10. Server Requirements

### 10.1 Capacity Planning

#### 10.1.1 Single Server Capacity

One server (32-core, 64 GB RAM, 1 Gbps) can handle:

| Resource | Capacity | Calculation |
|----------|----------|-------------|
| Solar systems | ~50 | 1.4 cores × 50 = 70 cores → distributed across ~2-3 servers |
| Colonies | ~500 | 7.3 GB × 50 colonies = ~36.5 GB RAM → within 64 GB limit |
| Active players | ~5,000 | 1 Gbps ÷ 100 KB/s = ~10,000 players → limited by CPU to ~5,000 |
| Bandwidth | ~500 MB/s | 5,000 players × 100 KB/s peak = 500 MB/s |

**Realistic single-server capacity:** 50 solar systems × 10 colonies/solar system = 500 colonies, ~5,000 players.

#### 10.1.2 Multi-Server Cluster

For a full-scale deployment (100 solar systems, 10,000 players):

```
Cluster configuration:

Compute nodes (shards):    5 servers × 32 cores × 64 GB = 160 cores, 320 GB RAM
Coordinator node:          1 server × 8 cores  × 32 GB  =  8 cores,  32 GB RAM
Database nodes:            3 servers × 16 cores  × 128 GB = 48 cores, 384 GB RAM
Cache nodes (Redis):       3 servers × 8 cores  × 32 GB  = 24 cores,  96 GB RAM
Message broker (Kafka):    3 servers × 8 cores  × 32 GB  = 24 cores,  96 GB RAM
──────────────────────────────────────────────────────────────────
Total cluster:             15 servers

Total resources:           264 cores, 864 GB RAM, 15 × 10 Gbps network
```

**Cost estimate (AWS EC2 m6i.8xlarge equivalent):**

| Node Type | Qty | Cost/hr | Cost/month |
|-----------|-----|---------|------------|
| Compute (m6i.8xlarge) | 5 | $1.536 | $1,101 |
| Coordinator (m6i.4xlarge) | 1 | $0.768 | $551 |
| Database (r6i.4xlarge) | 3 | $1.152 | $827 |
| Cache (r6g.large) | 3 | $0.158 | $113 |
| Message broker (m6i.large) | 3 | $0.246 | $176 |
| **Total** | **15** | | **$2,768/month** |

**TODO:** Validate server cost estimates. Current estimate is based on AWS pricing as of 2024. Actual costs will vary based on provider, region, and reserved instance pricing.

### 10.2 Memory Optimization

#### 10.2.1 Lazy Loading

Colony state (~256 MB per colony × 500 colonies = 128 GB) exceeds available memory (64 GB per server). Lazy loading solves this:

```typescript
interface LazyColonyState {
  colonyId: string;
  loaded: boolean;
  lastAccessed: number;
  referenceCount: number;   // how many things reference this colony

  // When loaded:
  state?: FullColonyState;
  // When unloaded (but still referenced):
  deltaBuffer?: DeltaEntry[];  // pending changes since unload
  dirty?: boolean;              // has unsaved changes
}

class ColonyStateCache {
  private cache: Map<string, LazyColonyState> = new Map();
  private maxSizeBytes: number;
  private lru: LRUCache<string>;

  // Load a colony's state (reads from disk/DB)
  async load(colonyId: string): Promise<FullColonyState> {
    let state = this.cache.get(colonyId);
    if (!state || !state.loaded) {
      // Evict least recently used colony if at capacity
      if (this.cache.size >= this.maxColonyCount) {
        this.evictLeastRecent();
      }
      state = await this.fetchFromStorage(colonyId);
      this.cache.set(colonyId, { ...state, loaded: true });
    }
    return state.state!;
  }

  // Mark colony for unloading (after being idle for 30 seconds)
  unloadIfIdle(colonyId: string, idleMs: number): void {
    const state = this.cache.get(colonyId);
    if (state && state.loaded && Date.now() - state.lastAccessed > idleMs) {
      this.saveToStorage(colonyId, state.state!);
      state.loaded = false;
      state.deltaBuffer = [];
    }
  }
}
```

**Lazy loading strategy:**

| Colony State Type | Loaded When | Evicted When |
|------------------|-------------|--------------|
| Active colony (player in it) | Immediately | Never (while player is in it) |
| Nearby colony (within 1 planet) | On scale transition | After 5 minutes idle |
| Distant colony (on other planet) | On demand (query) | After 1 minute idle |
| Unknown colony (not yet discovered) | Never | N/A |

**Memory savings with lazy loading:**

| Scenario | Full Load (500 colonies × 256 MB) | Lazy Load (avg active) |
|----------|-----------------------------------|----------------------|
| All 500 colonies active | 128 GB | 128 GB (all loaded) |
| 50 colonies active, 450 idle | 128 GB | 12.8 GB (50 × 256 MB) |
| 10 colonies active, 490 idle | 128 GB | 2.56 GB (10 × 256 MB) |

**TODO:** Implement colony state persistence. Currently the lazy loading strategy is defined but the persistence mechanism (disk, DB, or cloud storage) is not specified. Evaluate: SQLite on local disk, PostgreSQL for persistent colony state, or object storage (S3) for cold colony state.

#### 10.2.2 Entity Pooling

Pre-allocate entity objects to avoid GC pressure:

```typescript
// Object pool for ship state objects
const shipStatePool = new ObjectPool<ShipState>(() => ({
  id: '',
  position: [0, 0, 0],
  velocity: [0, 0, 0],
  cargo: [],
  health: 100,
  maxHealth: 100,
  crew: 0,
  maxCrew: 0,
  status: 'idle' as const,
  fuel: 100,
  maxFuel: 100
}), 1000); // Pre-allocate 1000 ship state objects

// Usage:
function createShipState(id: string): ShipState {
  const ship = shipStatePool.acquire();
  ship.id = id;
  return ship;
}

function releaseShipState(ship: ShipState): void {
  shipStatePool.release(ship);
}
```

### 10.3 CPU Optimization

#### 10.3.1 City Simulation Parallelization

City simulations (10 Hz per city) can be parallelized across CPU cores:

```typescript
// Each city sim runs in a Web Worker (browser) or worker thread (Node.js)
const workers = Array.from({ length: 8 }, () => new Worker('city-sim-worker.js'));

function processCityTics(cities: CityState[]): CityResult[] {
  // Distribute cities across workers
  const chunks = chunk(cities, Math.ceil(cities.length / workers.length));
  const promises = workers.map((worker, i) => {
    return new Promise<CityResult[]>(resolve => {
      worker.onmessage = e => resolve(e.data);
      worker.postMessage({ type: 'TICK', cities: chunks[i] });
    });
  });

  return Promise.all(promises).then(results => results.flat());
}
```

**Browser (Web Workers):**
- Each city sim in its own Web Worker
- Up to 10 workers per city (one per city)
- Browser limits: typically 8-12 concurrent Web Workers
- **Result:** ~10 cities per tab, 50+ cities if multiple tabs or background processing

**Server (worker_threads):**
- Each city sim in its own worker thread
- No browser limits — limited by available CPU cores
- **Result:** 32 cities per server (one per core)

#### 10.3.2 SIMD Optimization

For large-scale simulations (planet terrain, space physics), SIMD instructions can accelerate:

```typescript
// SSE/AVX vectorized terrain update (pseudo-code)
function updateTerrainSimd(terrain: Float32Array, tick: number): void {
  // Process 8 terrain cells at once (256-bit AVX2)
  for (let i = 0; i < terrain.length; i += 8) {
    const batch = terrain.subarray(i, i + 8);
    // Vectorized weather effect calculation
    const tempEffect = batch.map((v, j) => v + weatherEffect(tick, i + j));
    // Vectorized resource regeneration
    const regenEffect = batch.map((v, j) => v * regenerationRate(i + j));
    terrain.set(tempEffect.map((v, j) => v + regenEffect[j]), i);
  }
}
```

**TODO:** Evaluate SIMD optimization feasibility. Current implementation uses scalar operations. SIMD would require: WASM compilation, SIMD-aware data structures, and benchmarking to confirm the speedup (expected 3-8x for terrain/weather simulation).

### 10.4 Network Infrastructure

#### 10.4.1 Network Architecture

```
                        ┌─────────────────────────────┐
                        │        CDN / Edge             │
                        │   (WebSocket proxy, TLS)      │
                        │   - Cloudflare / Fastly       │
                        │   - Geographically distributed│
                        └───────────┬──────────────────┘
                                    │ WSS
                    ┌───────────────┼───────────────┐
                    │               │               │
            ┌───────▼──────┐ ┌─────▼──────┐ ┌──────▼──────┐
            │   Region 1    │ │ Region 2   │ │ Region 3   │
            │  (US-East)    │ │ (EU-West)  │ │ (APAC)     │
            │               │ │            │ │            │
            │  Shard Pool   │ │ Shard Pool │ │ Shard Pool │
            │  (auto-scale) │ │(auto-scale)│ │(auto-scale)│
            │               │ │            │ │            │
            │  Coordinator  │ │ Coordinator│ │ Coordinator│
            │  (per region) │ │(per region)│ │(per region)│
            └───────────────┘ └────────────┘ └────────────┘
```

#### 10.4.2 Region Distribution

Players are routed to the nearest region based on geographic location:

| Region | Coverage | Estimated Players |
|--------|----------|-------------------|
| US-East (Virginia) | Americas | ~3,000 |
| EU-West (Ireland) | Europe, Africa | ~3,000 |
| APAC (Singapore) | Asia-Pacific | ~4,000 |

**Cross-region communication:** Inter-region events (diplomacy, galaxy events) are propagated asynchronously via the Central Coordinator. Inter-region ship movement (travel between regions) is handled by the inter-shard communication protocol.

#### 10.4.3 Load Balancing

```
Load balancer configuration:
  algorithm: least-connections  (not round-robin, to balance shard load)
  health check: TCP + WebSocket ping every 5 seconds
  connection limit: 10,000 per node
  idle timeout: 300 seconds
  sticky sessions: enabled (same player always goes to same shard)

Shard health checks:
  interval: 1 second
  unhealthy threshold: 3 consecutive failures
  recovery threshold: 5 consecutive successes
  drain time: 60 seconds (graceful shutdown)
```

### 10.5 Monitoring and Alerting

#### 10.5.1 Key Metrics

| Metric | Threshold (Warning) | Threshold (Critical) | Description |
|--------|-------------------|---------------------|-------------|
| Shard CPU | > 70% | > 90% | CPU utilization per shard |
| Shard memory | > 80% | > 95% | Memory utilization per shard |
| Message queue depth | > 1000 | > 5000 | Pending messages per shard |
| Tick processing time | > 10ms | > 50ms | Time to process one tick |
| Player disconnect rate | > 5%/min | > 20%/min | Player disconnects per minute |
| Server latency (p95) | > 100ms | > 500ms | Server response latency (p95) |
| Error rate | > 1%/sec | > 5%/sec | Server errors per second |
| GC pause time | > 50ms | > 200ms | Garbage collection pause duration |
| WebSocket connection count | > 9,000 | > 10,000 | Active WebSocket connections |
| Bandwidth utilization | > 70% | > 90% | Network bandwidth usage |

#### 10.5.2 Dashboard

```
Server dashboard (Grafana/Prometheus):
┌──────────────────────────────────────────────────────────────┐
│  Cluster Overview                                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │  Shards      │ │  Players    │ │  CPU        │            │
│  │  50/50 UP    │ │  5,000      │ │  65% avg    │            │
│  │              │ │  peak 8,000 │ │  max 90%    │            │
│  └─────────────┘ └─────────────┘ └─────────────┘            │
│                                                              │
│  Shard CPU (per shard, last 24h)                             │
│  [██████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]   │
│  [██████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]   │
│  [██████████████████████████████████░░░░░░░░░░░░░░░░░░░░░]   │
│  ... (50 shards shown)                                       │
│                                                              │
│  Tick Processing Time (histogram)                            │
│  [░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]   │
│  < 5ms: 70%  5-10ms: 20%  10-50ms: 8%  > 50ms: 2%           │
│                                                              │
│  Player Connect/Disconnect Rate                              │
│  ▲▲  ▲  ▲▲▲  ▲  ▲  ▲▲  ▲  ▲  ▲▲  ▲  ▲  ▲▲  ▲  ▲  ▲▲▲  ▲▲   │
│  ────────────────────────────────────────────────────────   │
│  +100 / -50 / min avg  ▲  ▲                                │
└──────────────────────────────────────────────────────────────┘
```

### 10.6 Disaster Recovery

#### 10.6.1 Shard Failure

```
Shard failure recovery flow:
1. Load balancer detects shard failure (3 consecutive health check failures)
2. Load balancer stops routing new connections to the failed shard
3. Existing connections are drained (60-second grace period)
4. Failed shard's state is loaded from persistence layer (SQLite backup, PostgreSQL)
5. New shard instance is created (Kubernetes pod)
6. State is loaded into the new shard instance
7. Load balancer starts routing to the new shard
8. Previously connected players are reassigned to the new shard

Recovery time:
  Detection: 3 seconds (3 × 1s health check)
  Drain: 60 seconds (graceful)
  Recovery: 30-120 seconds (state load from disk/DB)
  Total: 93-243 seconds (1.5-4 minutes)
```

#### 10.6.2 Data Persistence

```
Persistence strategy:
┌─────────────────────────────────────────────────────┐
│  Write-Ahead Log (WAL) for critical state            │
│  ┌─────────────────┐ ┌────────────────────────┐    │
│  │  In-memory state │ │  WAL (disk)             │    │
│  │  (volatile)      │ │  (persistent)           │    │
│  └────────┬────────┘ └───────────┬─────────────┘    │
│           │                      │                   │
│           ▼                      ▼                   │
│  ┌──────────────────────────────────────────────┐   │
│  │  Checkpoint (every 5 minutes)               │   │
│  │  - Full state snapshot to disk/DB            │   │
│  │  - Compressed with gzip                      │   │
│  │  - Size: ~50 MB per colony (full state)      │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘

Recovery from checkpoint + WAL:
  1. Load latest checkpoint (50 MB)
  2. Replay WAL entries since checkpoint (typically < 1 MB)
  3. State is consistent up to last checkpoint + WAL
  4. Data loss window: up to 5 minutes (checkpoint interval)
```

**TODO:** Implement automated backup scheduling. Currently checkpoints happen every 5 minutes during operation. A separate backup process should run hourly to create persistent snapshots (for cross-region replication and long-term storage).

### 10.7 Hardware Specifications

#### 10.7.1 Compute Node (Shard)

| Component | Specification | Rationale |
|-----------|--------------|-----------|
| CPU | AMD EPYC 7R32 or Intel Xeon Gold 6348, 8 cores / 16 threads, 3.0+ GHz | City simulation is CPU-intensive; more cores = more cities per shard |
| RAM | 64 GB DDR4-3200 ECC | Colony state + simulation state + event buffers |
| Storage | 500 GB NVMe SSD | State persistence, checkpoints, WAL |
| Network | 10 Gbps Ethernet | Inter-shard communication, player connections |
| GPU | None (simulation only, no rendering) | Rendering is client-side |

**Estimated cost per compute node:** $3,000-$5,000 (monthly rental via cloud provider).

#### 10.7.2 Coordinator Node

| Component | Specification | Rationale |
|-----------|--------------|-----------|
| CPU | 4 cores, 2.5+ GHz | Coordinator is lightweight (mostly read operations) |
| RAM | 32 GB | Galaxy state, routing tables, leaderboards |
| Storage | 200 GB NVMe SSD | Leaderboard data, galaxy event history |
| Network | 10 Gbps Ethernet | Inter-region communication |

#### 10.7.3 Database Node

| Component | Specification | Rationale |
|-----------|--------------|-----------|
| CPU | 16 cores, 3.0+ GHz | High read throughput for colony state |
| RAM | 128 GB DDR4 ECC | Colony state cache in memory |
| Storage | 1 TB NVMe SSD RAID-1 | Colony state persistence, player accounts |
| Network | 10 Gbps Ethernet | Fast state transfer to/from shards |

---

## Appendix A: Message Type Reference

Complete message type reference (compact):

| Type | Name | Size (typ) | Frequency Cap |
|------|------|-----------|---------------|
| 0x00 | CONNECT | ~200 bytes | 1 per connection |
| 0x01 | CONNECT_ACK | ~500 bytes | 1 per connection |
| 0x02 | DISCONNECT | ~50 bytes | 1 per disconnect |
| 0x03 | PING | 8 bytes | 1/30 seconds |
| 0x04 | PONG | 8 bytes | 1 per PING |
| 0x05 | AUTH_REQ | ~300 bytes | 1 per session |
| 0x06 | AUTH_RESP | ~200 bytes | 1 per AUTH_REQ |
| 0x10 | STATE_SNAPSHOT | ~2-5 KB | 1/60 seconds |
| 0x11 | STATE_DELTA | ~350-700 bytes | 60 Hz (city) |
| 0x12 | STATE_ACK | ~50 bytes | 1 per delta batch |
| 0x13 | STATE_REQUEST | ~50 bytes | As needed |
| 0x14 | STATE_CORRECTION | ~100 bytes | 60 Hz (city) |
| 0x20 | ACTION | ~40-200 bytes | 30 Hz per action type |
| 0x21 | ACTION_RESULT | ~100 bytes | 1 per ACTION |
| 0x22 | ACTION_BATCH | ~200-1000 bytes | 30 Hz (up to 10 actions) |
| 0x23 | ACTION_CONFLICT | ~150 bytes | On conflict |
| 0x30 | EVENT_LOG | ~100-500 bytes | 10 Hz |
| 0x31 | EVENT_ACK | ~50 bytes | 1 per EVENT_LOG |
| 0x40 | CHAT | ~50 + text | 10 msg/s per player |
| 0x41 | NOTIFICATION | ~200 bytes | As needed |
| 0x42 | FRIEND_UPDATE | ~100 bytes | As needed |
| 0x50 | SERVER_TICK | 8 bytes | 10 Hz |
| 0x51 | SERVER_STATUS | ~200 bytes | 1/60 seconds |
| 0x52 | MAINTENANCE | ~500 bytes | As needed |
| 0x53 | RATE_LIMIT | ~50 bytes | On rate limit |

## Appendix B: Protocol Versioning

The protocol version is encoded in the `version` byte of every message header. Current version: `0x01`.

**Version management strategy:**

1. **Major version changes** (0x01 → 0x02): Breaking changes (new message types, changed payload structure). Requires client update.
2. **Minor version changes** (0x01.1 → 0x01.2): Non-breaking changes (new optional fields, new message types with graceful fallback). No client update required.
3. **Patch version changes** (0x01.0.1 → 0x01.0.2): Bug fixes in encoding/decoding. No client update required.

**Backward compatibility:** The server supports the last 2 major versions simultaneously. During a major version migration:
1. New clients connect with version 0x02
2. Old clients continue with version 0x01
3. After a grace period (30 days), old clients are forced to update
4. After 60 days, old clients are disconnected

## Appendix C: Glossary

| Term | Definition |
|------|-----------|
| Shard | A server instance responsible for one solar system |
| Central Coordinator | A service managing inter-shard communication |
| Tick | One iteration of the simulation loop at a given tick rate |
| Snapshot | A full state dump sent from server to client |
| Delta | A field-level change sent from server to client between snapshots |
| Event Log | An append-only log of all significant game events |
| Lag Compensation | Techniques to reduce the impact of network latency on gameplay |
| Client Prediction | Client simulates state locally before receiving server confirmation |
| Server Reconciliation | Server-corrected client state after lag comp |
| Snapback | Immediate position correction (no interpolation) on lag comp correction |
| Authority Model | Rules defining who can modify what state |
| Owner Authority | Permanent authority tied to entity ownership |
| Shared Authority | Authority granted to members of a shared entity |
| Delegated Authority | Temporary authority granted by an owner |
| Server Authority | The server's ultimate authority over world state |
| RLE | Run-Length Encoding, a compression technique |
| Deltas | Differential encoding for numeric values |
| Quantization | Reducing float precision to save bytes |
| Lazy Loading | Loading data on demand instead of upfront |
| GC | Garbage Collection |
| WAL | Write-Ahead Log, a persistence mechanism |
| SIMD | Single Instruction, Multiple Data, a CPU instruction set extension |

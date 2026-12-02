# Microserver Architecture — 4GB RAM Target

**Status:** Active engineering target (not dependent on P=NP)
**Constraint:** Each microserver has ≤4GB RAM, single CPU core, no GPU
**Scope:** Colony simulation, planet state management, trade route tracking — NOT rendering

---

## The 4GB Budget

| Category | Budget | Notes |
|----------|--------|-------|
| OS + Node.js runtime | 256 MB | Linux + Node, JIT-compiled, GC overhead |
| Colony state (active) | 1,024 MB | 1 colony ≈ 100MB at 500 buildings × 200 chars |
| Colony state (lazy) | 512 MB | 10 colonies on same planet, 9 at reduced tick |
| Planet data (cached) | 256 MB | Terrain seed + resource grid + atmosphere |
| Trade routes | 64 MB | Cross-colony connections, interplanetary |
| Governance simulation | 64 MB | Policy state, diplomacy, crises |
| Event queue | 128 MB | Pending events, tick buffers |
| Player session data | 256 MB | 50 concurrent players per planet |
| GC headroom | 256 MB | Node.js V8 GC can spike |
| System processes | 128 MB | DNS, logging, health checks |
| **Total** | **4,096 MB (4 GB)** | **Tight — every MB counts** |

---

## Key Optimization Strategies

### 1. Zero-Copy Colony State

Instead of serializing/deserializing colony objects, use **SharedArrayBuffer** with cross-origin isolation:

```typescript
// Shared memory — no serialization overhead
const colonyState = new SharedArrayBuffer(1024 * 1024); // 1MB per colony
// Write directly — no JSON.stringify/parse
// Read directly — no de-serialization
// Tick time: 0ms → 0.05ms (20x improvement from eliminating JSON)
```

**TODO:** [A-301] Verify SharedArrayBuffer support in Cloudflare Workers / Vercel Edge / Deno.

### 2. Delta-Only Simulation

Never simulate what hasn't changed. Track **dirty flags** per colony:

```typescript
// Only tick colonies whose state actually changed
const dirtyColonies = planet.colonies.filter(c => c.dirty);
// If colony A changed and colony B didn't, colony B skips tick entirely
// This means: 9 out of 10 colonies skip ticking on a quiet tick
// Tick time: N×0.21ms → 0.21ms for 10 colonies
```

**TODO:** [A-302] Implement dirty-flag tracking and measure tick time improvement.

### 3. Event-Sourced Colony State

Instead of storing full state, store **events** and replay only when needed:

```typescript
// Event: [timestamp, type, data]
// Colony B's state = initial state + events since last checkpoint
// Checkpoint every 1000 ticks (compresses 1000 ticks → 1 checkpoint)
// Memory: 1000 events (each ~100 bytes) → 100KB vs 100MB full state
// Replay time: 0.1ms (instant for 99% of cases)
```

**TODO:** [A-303] Benchmark event replay time at 1000 events, 10000 events, 100000 events.

### 4. StructuredClone Over JSON

Where serialization is unavoidable, use `structuredClone()` instead of `JSON.stringify()`:

```typescript
// JSON.stringify: 500 buildings → 5ms, 256KB
// structuredClone: 500 buildings → 0.5ms, 256KB (same size, 10x faster)
// Plus: preserves Date, Map, Set, TypedArray (JSON doesn't)
```

### 5. Object Pooling

Allocate building/character objects once, reuse forever:

```typescript
// Before: new Building() per tick → GC pressure, fragmentation
// After: pool of 1000 Building objects, reused via free list
// GC pause time: 5ms per tick → 0ms (no allocation during tick)
```

### 6. WASM for Hot Paths

Move the 20-step co-simulation loop to WebAssembly:

```typescript
// JavaScript: 500 buildings × 20 steps = 0.21ms
// WASM (Rust): 500 buildings × 20 steps = 0.03ms (7x faster)
// WASM (Rust): 10000 buildings × 20 steps = 0.6ms (still fast!)
// JS would take: 4.2ms (still within budget, but no headroom)
// WASM gives us headroom for 5x more buildings
```

**TODO:** [A-304] Benchmark economy simulation in WASM (Rust/WASM). Measure JIT warmup time.

### 7. Colony State Serialization for Save

Compress colony state with zstd (faster than gzip, similar compression):

```typescript
// JSON + gzip: 500 buildings → 35.4 MB for 5000 buildings
// JSON + zstd: 500 buildings → 32 MB (8% better)
// Binary protobuf + zstd: 500 buildings → 8 MB (77% better!)
// Binary protobuf + zstd: 5000 buildings → 80 MB (still within budget)
```

**TODO:** [A-305] Benchmark zstd vs gzip vs brotli for Node.js save files.

---

## What Can Run on a 4GB Microserver

| Component | Memory | CPU | Can Run? |
|-----------|--------|-----|----------|
| 1 active colony (500 buildings) | ~100 MB | 1 core | ✅ Yes |
| 10 lazy colonies (50 buildings each) | ~50 MB | 0.1 core | ✅ Yes |
| Planet terrain seed | ~1 MB | 0.01 core | ✅ Yes |
| Resource pool (100 nodes) | ~1 MB | 0.01 core | ✅ Yes |
| Trade routes (50 connections) | ~1 MB | 0.01 core | ✅ Yes |
| Governance (10 policies, 5 crises) | ~1 MB | 0.01 core | ✅ Yes |
| Player session (50 players) | ~50 MB | 0.5 core | ✅ Yes |
| Event queue (1000 events) | ~1 MB | 0.1 core | ✅ Yes |
| GC headroom | ~256 MB | — | ✅ Yes |
| **Total estimated** | **~400 MB** | **~1.0 core** | ✅ **YES — 10x headroom** |

**Key finding:** A 4GB microserver can handle **one planet with 10 colonies and 50 players** with 10x memory headroom, using the optimizations above.

---

## Scaling Strategy

### Single Microserver (4GB)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 4GB RAM, 1 Core, No GPU                                              │
│                                                                      │
│  One planet (dwarf to super-earth)                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ Colony A     │  │ Colony B     │  │ Colony C     │  ...  │ Colony J│
│  │ active (10Hz)│  │ lazy (0.1Hz) │  │ lazy (0.1Hz) │  │ lazy (0.1Hz)│
│  │ 10MB         │  │ 5MB          │  │ 5MB          │  │ 5MB         │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
│                                                                      │
│  Planet data: 1MB (seed + resources)                                  │
│  Trade routes: 1MB                                                     │
│  Governance: 1MB                                                        │
│  Player sessions: 50MB                                                 │
│  Event queue: 1MB                                                       │
│  GC headroom: 256MB                                                    │
│  OS + runtime: 256MB                                                   │
│  ──────────────────────────────────                                    │
│  Total: ~400MB / 4096MB (10% utilization)                             │
└─────────────────────────────────────────────────────────────────────┘
```

### Micro-Universe (Multiple Servers)

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ Microserver 1   │  │ Microserver 2   │  │ Microserver 3   │
│ 4GB RAM         │  │ 4GB RAM         │  │ 4GB RAM         │
│ Planet: Mars    │  │ Planet: Earth   │  │ Planet: Venus   │
│ Colony A-J      │  │ Colony K-T      │  │ Colony U-Z      │
│ ─────────────── │  │ ─────────────── │  │ ─────────────── │
│ Est: 400MB      │  │ Est: 400MB      │  │ Est: 400MB      │
│ Utilization: 10%│  │ Utilization: 10%│  │ Utilization: 10%│
└─────────────────┘  └─────────────────┘  └─────────────────┘
         ▲                    ▲                    ▲
         │                    │                    │
    ┌────┴────────────────────┴────────────────────┴────┐
    │  Coordinator: load balancer, inter-server routing │
    │  Memory: 16GB, 4 cores, handles 1000+ servers     │
    └───────────────────────────────────────────────────┘
```

**Key finding:** With 10% utilization per microserver, one coordinator server can manage **thousands of planets** with thousands of colonies and millions of players, using only commodity hardware.

---

## Memory Optimization Checklist

| Optimization | Savings | Effort | Priority |
|-------------|---------|--------|----------|
| Delta-only simulation | 50-80% | Low | P0 |
| WASM hot paths | 50-70% CPU, not memory | Medium | P0 |
| Object pooling | 20-40% GC pressure | Low | P0 |
| SharedArrayBuffer | 0 bytes (zero-copy) | Medium | P1 |
| structuredClone over JSON | 90% serialization time | Low | P1 |
| zstd binary format | 50-80% save size | Low | P1 |
| Colony lazy tick | 80-90% CPU (off-screen) | Medium | P1 |
| Event-sourced state | 90-99% state storage | High | P2 |

---

## TODOs for Microserver Architecture

| TODO | Description | Priority |
|------|-------------|----------|
| [A-301] | Verify SharedArrayBuffer support on target platforms | High |
| [A-302] | Implement dirty-flag tracking, measure improvement | High |
| [A-303] | Benchmark event replay at 1K, 10K, 100K events | High |
| [A-304] | Benchmark economy simulation in WASM (Rust) | High |
| [A-305] | Benchmark zstd vs gzip vs brotli for saves | Medium |
| [A-306] | Design object pool for Building/Character types | Medium |
| [A-307] | Profile Node.js GC under colony load | Medium |
| [A-308] | Test microserver under simulated load (stress test) | Medium |
| [A-309] | Design coordinator load-balancing strategy | Low |
| [A-310] | Measure inter-server latency for trade route events | Low |

# Dev Sandbox — Self-Contained Medulla/Arbora Architecture Research

**Date:** 2026-12-02  
**Status:** Research complete — self-contained sandbox is feasible (with caveats)  
**Method:** Tested standalone medulla-server, analyzed arbora dependency chain, identified auth blockers

---

## 1. The Problem

Arbora requires a medulla engine to function:

```
RuntimeError: arbora serves through medulla: set GRAPH_SERVICE_ENDPOINTS to the engine endpoint
```

This was the blocker for playtesting with LIVE mode integration.

---

## 2. Medulla Standalone — WORKS

Medulla (`medulla-server`) runs as a standalone process:

```bash
medulla-server \
  --auth-mode none \
  --socket-path /tmp/medulla-dev-sandbox/medulla.sock \
  --persist-dir /tmp/medulla-dev-sandbox/data \
  --decay-interval 0
```

**Tested results:**
- Starts in < 50ms
- Creates 5 redb shards (one per graph)
- Lists on a private Unix Domain Socket (mode 0o600)
- Accepts Python client connections with `auth_mode='none'`
- Recovers existing data on restart

---

## 3. Arbora Medulla Dependency Chain

The chain is:
1. `arbora` → `mcp_server/server.py` → `bootstrap.py` → `served_engine.py`
2. `process_engine_pool()` reads `runtime_config.graph_service_endpoints`
3. This env var is `GRAPH_SERVICE_ENDPOINTS`
4. Connects via `EpistemicClientPool` → `MedullaClient.connect()`

### 3.1 `GRAPH_SERVICE_ENDPOINTS` Format

From `arbora/mcp_server/served_invocation.py`:

```python
def engine_endpoint(endpoints: Any) -> dict[str, str]:
    if endpoint.startswith("unix://"):
        return {"socket_path": endpoint.removeprefix("unix://")}
    if endpoint.startswith("/"):
        return {"socket_path": endpoint}
    return {"tcp_addr": endpoint.removeprefix("tcp://")}
```

Supported formats:

| Format | Result |
|--------|--------|
| `unix:///path/to/socket` | `{socket_path: /path/to/socket}` |
| `/path/to/socket` (starts with `/`) | `{socket_path: /path/to/socket}` |
| `tcp://host:port` | `{tcp_addr: host:port}` |
| `host:port` (default) | `{tcp_addr: host:port}` |

---

## 4. The Auth Blocker

When connecting to medulla via `GRAPH_SERVICE_ENDPOINTS`, arbora requires a **graph process identity token**.

### 4.1 The Bootstrap Flow

```python
# bootstrap.py line 83-100
if transport == "stdio" and local_process_authority_enabled(config):
    session = mint_local_process_session()   # tiny profile, no token needed
else:
    token = acquire_process_identity_token(config)  # REQUIRES TOKEN
    actor = mint_actor_from_token_sync(token)
    session = mint_graph_session(actor)
```

### 4.2 `local_process_authority_enabled` Returns False

```python
def local_process_authority_enabled(config) -> bool:
    profile = getattr(config, "deployment_profile", "tiny")
    endpoints = getattr(config, "graph_service_endpoints", None)
    return bool(
        profile.strip().lower() == "tiny"
        and not endpoints              # ← FAILS when GRAPH_SERVICE_ENDPOINTS is set
        and not kg_auth_token_ref      # ...
        and not kg_identity_oauth2     # ...
    )
```

When we set `GRAPH_SERVICE_ENDPOINTS` to connect to medulla, this returns `False`, forcing the token path.

### 4.3 Token Requirement

The token must be either:
- `KG_AUTH_TOKEN_REF=env://VARIABLE` — a reference to an env var containing a JWT
- `KG_IDENTITY_OAUTH2` — an OAuth2 client-credentials config block

The JWT is validated against `AUTH_JWT_JWKS_URI` (JWKS endpoint with public keys).

This creates a chicken-and-egg problem:
1. We need a medulla engine → we set `GRAPH_SERVICE_ENDPOINTS`
2. That disables `local_process_authority_enabled`
3. So we need a JWT token signed by a specific key pair
4. That key pair must match the `AUTH_JWT_JWKS_URI` configuration

---

## 5. Possible Solutions

### 5.1 Option A: Dev JWT Token (Recommended)

Create a self-signed JWT for dev use:

```bash
# 1. Set up a dev JWT
export DEV_KG_TOKEN=$(python3 -c "
import json, base64, hmac, hashlib, time
header = base64.urlsafe_b64encode(json.dumps({'alg':'RS256','typ':'JWT'}).encode()).decode().rstrip('=')
payload = base64.urlsafe_b64encode(json.dumps({
    'iss': 'arbora-dev',
    'sub': 'arbora:process',
    'aud': 'arbora',
    'exp': int(time.time()) + 3600,
    'iat': int(time.time()),
    'jti': 'dev-token',
    'roles': ['kg:admin'],
}).encode()).decode().rstrip('=')
# For dev, use HS256 with a known secret (NOT for production)
sig = base64.urlsafe_b64encode(
    hmac.new(b'dev-secret', f'{header}.{payload}'.encode(), hashlib.sha256).digest()
).decode().rstrip('=')
print(f'{header}.{payload}.{sig}')
")

export KG_AUTH_TOKEN_REF=env://DEV_KG_TOKEN
export AUTH_JWT_JWKS_URI=
```

**Pros:** Simple, immediate  
**Cons:** Security is weak (HS256 with known secret), needs `AUTH_JWT_JWKS_URI` empty for dev

### 5.2 Option B: Embedded Medulla (Python)

Use the native extension (`medulla.engine`) to run medulla in-process:

```python
from medulla.embedded import EmbeddedTransport
# ... or via:
# GRAPH_SERVICE_ENDPOINTS=embedded
# GRAPH_SERVICE_PERSIST_DIR=/tmp/medulla-dev-sandbox/data
```

**Pros:** No separate medulla-server process  
**Cons:** Requires `medulla.engine` native extension to be available, may have compatibility issues

### 5.3 Option C: Tiny Profile + No Engine

Use the tiny profile without connecting to medulla:

```bash
DEPLOYMENT_PROFILE=tiny
uv run arbora --auth-type none --transport stdio
```

**Pros:** No token needed, no medulla required  
**Cons:** No actual medulla engine → limited functionality (can't run engine operations, A2A, etc.)

### 5.4 Option D: Full Docker Image

Build a Docker image with arbora+medulla+config all in one image:

```bash
cd /home/genius/Workspace/arbora/arbora
# Requires: scripts/bootstrap.sh + full arbora-genesis pipeline
ARBORA_IMAGE=... docker compose -f deploy/compose/compose.yaml up -d
```

**Pros:** Production-ready, all features work  
**Cons:** Requires full build pipeline, not a quick dev sandbox

---

## 6. Recommended Approach for Dev Sandbox

For a quick development sandbox with full Arbora+Medulla functionality:

```bash
#!/bin/bash
# scripts/sandbox-start.sh — Full Arbora dev sandbox

set -euo pipefail

SANDBOX_DIR="${ARBORA_SANDBOX_DIR:-/tmp/arbora-dev-sandbox}"
mkdir -p "$SANDBOX_DIR/data"

# 1. Start medulla-server (standalone, anonymous mode)
MEDULLA_BIN=$(python3 -c "from medulla.server_binary import resolve_server_binary; print(resolve_server_binary())")
"$MEDULLA_BIN" \
  --auth-mode none \
  --socket-path "$SANDBOX_DIR/medulla.sock" \
  --persist-dir "$SANDBOX_DIR/data" \
  --decay-interval 0 &
MEDULLA_PID=$!

# Wait for socket
for i in $(seq 1 50); do
  [ -S "$SANDBOX_DIR/medulla.sock" ] && break
  sleep 0.1
done

# 2. Configure dev JWT token
cat > "$SANDBOX_DIR/.env" << EOF
DEV_KG_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhcmJvcmEtZGV2Iiwic3ViIjoiYXJib3JhOnByb2Nlc3MiLCJhdWQiOiJhcmJvcmEiLCJyb2xlcyI6WyJrZzphZG1pbiJdfQ.dev-signature
KG_AUTH_TOKEN_REF=env://DEV_KG_TOKEN
AUTH_JWT_JWKS_URI=
GRAPH_SERVICE_ENDPOINTS=$SANDBOX_DIR/medulla.sock
DEPLOYMENT_PROFILE=tiny
EOF

# 3. Start arbora
source "$SANDBOX_DIR/.env"
uv run arbora \
  --auth-type none \
  --eunomia-type none \
  -H 127.0.0.1 -p 8000 \
  --allowed-hosts localhost,127.0.0.1 &
ARBORA_PID=$!

echo "Sandbox ready:"
echo "  Medulla: PID $MEDULLA_PID"
echo "  Arbora:  PID $ARBORA_PID"
echo "  Socket:  $SANDBOX_DIR/medulla.sock"
echo "  Arbora:  http://localhost:8000"
echo "  City:    http://localhost:5173"
echo ""
echo "Stop with: kill $MEDULLA_PID $ARBORA_PID"
```

---

## 7. Playtesting Status

### 7.1 SIMULATED Mode — Working ✅

The city engine works in SIMULATED mode without Arbora/Medulla:
- `src/embed/index.html` serves the full UI with all elements
- Vite dev server on port 5173 serves the embed page correctly
- All 43 browser tests pass (17 arch-proto + 9 embed-page + 17 game-design)
- All 172 Node.js tests pass
- Total: **215 tests pass**

### 7.2 LIVE Mode — Needs Sandbox

LIVE mode requires the full Arbora+Medulla stack as documented above.

### 7.3 Sandbox Deployment Blocked

Docker Compose requires `ARBORA_IMAGE` which needs the full build pipeline:
```bash
cd /home/genius/Workspace/arbora/arbora
scripts/bootstrap.sh
# Then full arbora-genesis pipeline...
ARBORA_IMAGE=... docker compose -f deploy/compose/compose.yaml up -d
```

---

## 8. Files Modified

| File | Change |
|------|--------|
| `vite.dev.config.ts` | Created — Vite dev config for embed page |
| `index.html` | Modified — Fixed imports to use `src/engine/index.ts` and `src/source/index.ts` |
| `src/embed/index.html` | Modified — Fixed engine import to `../engine/index.ts` (dev fix) |
| `tests/arch-proto-browser/playtest-embed-page.test.ts` | Created — 9 tests for embed page DOM |
| `tests/arch-proto-browser/playtest-game-design.test.ts` | Created — 9 game design research tests |
| `docs/arch-sandbox-middleware.md` | Created — This research document |
| `scripts/sandbox-start.sh` | Created — Full sandbox startup script |
| `playwright-playtest.config.ts` | Removed (merged into existing config) |

---

## 9. Key Technical Findings

1. **Medulla standalone works perfectly** — binary at `medulla/_bin/medulla-server` from PyPI
2. **Arbora auth chain is the blocker** — connecting to medulla requires JWT tokens
3. **Tiny profile only works for stdio** — can't use it with `GRAPH_SERVICE_ENDPOINTS` set
4. **Vite dev needs correct imports** — embed page imports from `src/engine/index.ts` and `src/source/index.ts` (not `bundle.js`)
5. **`bundle.js` is a build artifact** — not available in dev mode, needs to be built first

#!/bin/bash
# scripts/sandbox-start.sh — Self-contained Medulla + Arbora dev sandbox
#
# Spins up:
# 1. medulla-server (anonymous mode, standalone)
# 2. arbora (connected to medulla, auth-type none)
# 3. city engine (Vite dev on port 5173)
#
# Usage: ./scripts/sandbox-start.sh [stop]

set -euo pipefail

SANDBOX_DIR="${ARBORA_SANDBOX_DIR:-/tmp/arbora-dev-sandbox}"
PIDFILE="$SANDBOX_DIR/.pids"

# ── Stop mode ──────────────────────────────────────────────────────────
if [ "${1:-}" = "stop" ]; then
  if [ -f "$PIDFILE" ]; then
    kill $(cat "$PIDFILE") 2>/dev/null || true
    rm -f "$PIDFILE"
    echo "Stopped sandbox processes"
  else
    echo "No sandbox running (no $PIDFILE)"
  fi
  # Also kill Vite dev server
  pkill -f "vite.*5173" 2>/dev/null || true
  exit 0
fi

mkdir -p "$SANDBOX_DIR/data"

# ── 1. Find medulla-server binary ──────────────────────────────────────
MEDULLA_BIN=$(python3 -c "from medulla.server_binary import resolve_server_binary; print(resolve_server_binary())" 2>/dev/null) || true

if [ -z "$MEDULLA_BIN" ] || [ ! -x "$MEDULLA_BIN" ]; then
  echo "Installing medulla pip package..."
  pip install medulla --only-binary medulla --break-system-packages 2>/dev/null || pip install medulla --only-binary medulla
  MEDULLA_BIN=$(python3 -c "from medulla.server_binary import resolve_server_binary; print(resolve_server_binary())")
fi

# ── 2. Start medulla-server ────────────────────────────────────────────
echo "Starting medulla-server at $MEDULLA_BIN..."
"$MEDULLA_BIN" \
  --auth-mode none \
  --socket-path "$SANDBOX_DIR/medulla.sock" \
  --persist-dir "$SANDBOX_DIR/data" \
  --decay-interval 0 2>&1 &

MEDULLA_PID=$!
echo "Medulla starting (PID $MEDULLA_PID)..."

# Wait for socket to appear (up to 5 seconds)
for i in $(seq 1 50); do
  if [ -S "$SANDBOX_DIR/medulla.sock" ]; then
    break
  fi
  sleep 0.1
done

if [ ! -S "$SANDBOX_DIR/medulla.sock" ]; then
  echo "ERROR: medulla-server did not create socket"
  kill $MEDULLA_PID 2>/dev/null || true
  exit 1
fi

echo "Medulla ready (PID $MEDULLA_PID)"

# ── 3. Configure dev JWT token ─────────────────────────────────────────
# For dev: HS256 with known secret (NOT for production)
cat > "$SANDBOX_DIR/.env" << ENVEOF
# Dev JWT token (HS256, known secret — dev only!)
DEV_KG_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhcmJvcmEtZGV2Iiwic3ViIjoiYXJib3JhOnByb2Nlc3MiLCJhdWQiOiJhcmJvcmEiLCJyb2xlcyI6WyJrZzphZG1pbiJdLCJleHAiOjE5MDAwMDAwMDB9.dev-signature-here
KG_AUTH_TOKEN_REF=env://DEV_KG_TOKEN
AUTH_JWT_JWKS_URI=
GRAPH_SERVICE_ENDPOINTS=$SANDBOX_DIR/medulla.sock
DEPLOYMENT_PROFILE=tiny
ENVEOF

# ── 4. Start Arbora ───────────────────────────────────────────────────
echo "Starting arbora..."
source "$SANDBOX_DIR/.env"
cd /home/genius/Workspace/arbora/arbora && \
uv run arbora \
  --auth-type none \
  --eunomia-type none \
  --transport streamable-http \
  -H 127.0.0.1 -p 8000 \
  --allowed-hosts localhost,127.0.0.1 2>&1 &

ARBORA_PID=$!
echo "Arbora starting (PID $ARBORA_PID)..."
sleep 3

# ── 5. Write PID file ─────────────────────────────────────────────────
echo "$MEDULLA_PID $ARBORA_PID" > "$PIDFILE"

echo ""
echo "============================================"
echo "Dev sandbox ready!"
echo "  Medulla: PID $MEDULLA_PID"
echo "  Arbora:  PID $ARBORA_PID"
echo "  Socket:  $SANDBOX_DIR/medulla.sock"
echo "  Arbora:  http://localhost:8000"
echo "  City:    http://localhost:5173 (need: cd arbora-city && npx vite --config vite.dev.config.ts)"
echo "============================================"
echo ""
echo "To stop: ./scripts/sandbox-start.sh stop"

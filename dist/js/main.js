// Bootstrap: asset verification, mode selection, renderer selection, loop.

import { world, initSim, tickSim, dispatchTask, onboardConnector } from "./sim.js";
import { bus, makeEvent, setMode, setTimeSource } from "./events.js";
import { pinBytes } from "./assets.js";
import { initUI } from "./ui.js";

const holder = document.getElementById("canvas-holder");

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// ---- Asset verification (ACITY-R013) -----------------------------------------
async function verifyAssets() {
  let lock;
  try {
    lock = await (await fetch("assets.lock.json")).json();
  } catch (err) {
    console.warn("[city] lockfile unavailable:", err);
    return;
  }
  const results = await Promise.all(Object.entries(lock.files).map(async ([path, spec]) => {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const buf = await (await fetch(path)).arrayBuffer();
        if (buf.byteLength !== spec.bytes) throw new Error(`size ${buf.byteLength} != ${spec.bytes}`);
        const digest = await crypto.subtle.digest("SHA-256", buf);
        const hash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
        if (hash !== spec.sha256) throw new Error(`sha ${hash} != ${spec.sha256}`);
        pinBytes(path, buf); // the renderer reuses these bytes (no second fetch)
        return { path, ok: true };
      } catch (err) {
        if (attempt === 2) return { path, ok: false, err: String(err) };
      }
    }
  }));
  for (const r of results) {
    if (r.ok) bus.emit(makeEvent("asset.verified", {}, `${r.path} verified`));
    else bus.emit(makeEvent("asset.failed", {}, `${r.path}: ${r.err}`));
  }
}

// ---- Renderer selection (ACITY-R017) -------------------------------------------
let uiRef = null;
let rendererRef = null;

function onSelect(hit) {
  if (uiRef) uiRef.select(hit);
  else if (hit) {
    const p = pointOf(hit);
    if (rendererRef) rendererRef.focus(p.x, p.z);
  }
}

function pointOf(hit) {
  if (!hit) return { x: 0, z: 0 };
  if (hit.kind === "character") {
    const ch = world.characters.find(c => c.id === hit.id);
    return ch ? { x: ch.pos.x, z: ch.pos.z } : { x: 0, z: 0 };
  }
  const b = world.buildings[hit.id];
  return b ? { x: b.x, z: b.z } : { x: 0, z: 0 };
}

async function pickRenderer() {
  if (webglOK()) {
    const { init3D } = await import("./render3d.js");
    return init3D(holder, world, { onSelect });
  }
  const { init2D } = await import("./render2d.js");
  return init2D(holder, world, { onSelect });
}

// ---- Speed ------------------------------------------------------------------------
// The speed is also settable from the URL (?speed=0|1|2|4) so embeds and
// automated verification can drive the city without touching the UI.
const params = new URLSearchParams(location.search);
let speed = Math.min(4, Math.max(0, parseFloat(params.get("speed")) || 1));
if (!Number.isFinite(speed)) speed = 1;

// ---- Main ---------------------------------------------------------------------------
(async function main() {
  // Bind the event clock first so every startup event (asset verification,
  // spawns, mode) is stamped with the in-game clock.
  setTimeSource(() => world.clock);
  await verifyAssets();
  initSim();
  setMode("simulated");

  rendererRef = await pickRenderer();
  uiRef = initUI(world, rendererRef, {
    dispatch: () => dispatchTask(),
    onboard: (id) => onboardConnector(id),
    focus: (x, z) => rendererRef.focus(x, z),
    overview: () => rendererRef.overview(),
    setSelected: (hit) => rendererRef.setSelected?.(hit),
    speed: (v) => { speed = v; },
  });

  // Reflect a URL-provided speed on the control buttons.
  if (speed !== 1) {
    document.querySelectorAll(".speed-btn").forEach(b =>
      b.classList.toggle("active", parseFloat(b.dataset.speed) === speed));
  }

  const ro = new ResizeObserver(() => {
    rendererRef.onResize(holder.clientWidth, holder.clientHeight);
  });
  ro.observe(holder);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (speed > 0) {
      tickSim(dt * world.timeScale * speed, dt * speed);
    }
    rendererRef.render(dt);
    uiRef.tick(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

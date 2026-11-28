// 2D schematic fallback for clients without hardware acceleration.
// Same city graph, same characters, same events — no WebGL.

import { X_ROADS, Z_ROADS, WATER_Z, PLOTS, PLOT_W, HOUSES, PARKS, PIER } from "./layout.js";

export function init2D(container, world, opts) {
  const { onSelect } = opts;
  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const WORLD = { x0: -68, x1: 68, z0: -34, z1: 44 };
  let scale = 6, ox = 0, oz = 0;

  let cssW = 0, cssH = 0;
  // Pan is a CSS-pixel offset applied on top of the fitted view.
  let panX = 0, panY = 0;
  let panTX = 0, panTY = 0;

  function resize() {
    canvas.width = container.clientWidth * (window.devicePixelRatio || 1);
    canvas.height = container.clientHeight * (window.devicePixelRatio || 1);
    const dpr = window.devicePixelRatio || 1;
    cssW = canvas.width / dpr;
    cssH = canvas.height / dpr;
    scale = Math.min(cssW / (WORLD.x1 - WORLD.x0), cssH / (WORLD.z1 - WORLD.z0));
    ox = cssW / 2 - ((WORLD.x0 + WORLD.x1) / 2) * scale;
    oz = cssH / 2 - ((WORLD.z0 + WORLD.z1) / 2) * scale;
  }
  resize();

  const px = (x) => ox + (x - WORLD.x0) * scale + panX;
  const pz = (z) => oz + (z - WORLD.z0) * scale + panY;

  const STATE_COLORS = {
    idle: "#8a94a8", tasked: "#5ea0ff", working: "#ffd166", committing: "#b08cff",
    sleeping: "#4a5568", awaiting: "#ff6f9c", patrolling: "#7fd06f",
  };

  function drawBuilding(b, selected) {
    const x = px(b.x - b.w / 2), z = pz(b.z - b.d / 2);
    const w = b.w * scale, d = b.d * scale;
    ctx.fillStyle = selected ? "#ffffff" : "#" + b.color.toString(16).padStart(6, "0");
    ctx.globalAlpha = b.category === "core" ? 0.95 : 0.85;
    ctx.fillRect(x, z, w, d);
    ctx.globalAlpha = 1;
    if (selected) {
      ctx.strokeStyle = "#37d0c3";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, z, w, d);
    }
    ctx.fillStyle = "#10141c";
    ctx.font = `${Math.max(9, scale * 1.6)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(b.name, px(b.x), z - 4);
  }

  let selectedId = null;

  function setSelected(hit) {
    selectedId = hit ? hit.id : null;
  }

  function render() {
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const t = world.clock / 86400;
    const elev = Math.sin((t - 0.25) * Math.PI * 2);
    const night = Math.max(0, Math.min(1, (-elev + 0.06) * 3));

    ctx.fillStyle = `rgb(${Math.round(121 - 100 * night)}, ${Math.round(169 - 145 * night)}, ${Math.round(107 - 74 * night)})`;
    ctx.fillRect(0, 0, W, H);

    // Water.
    ctx.fillStyle = `rgb(${Math.round(61 - 35 * night)}, ${Math.round(127 - 85 * night)}, ${Math.round(181 - 110 * night)})`;
    ctx.fillRect(0, pz(WATER_Z), W, H - pz(WATER_Z));

    // Roads.
    ctx.fillStyle = "#3a3f47";
    for (const x of X_ROADS) ctx.fillRect(px(x) - 1.3 * scale, pz(Z_ROADS[0]), 2.6 * scale, pz(Z_ROADS[Z_ROADS.length - 1]) - pz(Z_ROADS[0]));
    for (const z of Z_ROADS) ctx.fillRect(px(X_ROADS[0]), pz(z) - 1.3 * scale, px(X_ROADS[X_ROADS.length - 1]) - px(X_ROADS[0]), 2.6 * scale);

    // Pier.
    ctx.fillStyle = "#8a6f4d";
    ctx.fillRect(px(PIER.x - PIER.w / 2), pz(PIER.z0), PIER.w * scale, (PIER.z1 - PIER.z0) * scale);

    // Parks.
    ctx.fillStyle = "#85b874";
    for (const pk of PARKS) {
      ctx.beginPath();
      ctx.arc(px(pk.x), pz(pk.z), 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Plots (construction).
    for (const plot of world.plots) {
      if (plot.buildingId && !plot.construction) continue;
      const x = px(plot.x - PLOT_W / 2), z = pz(plot.z - PLOT_W / 2);
      ctx.fillStyle = plot.construction ? "rgba(199,162,74,0.4)" : "rgba(255,255,255,0.07)";
      ctx.fillRect(x, z, PLOT_W * scale, PLOT_W * scale);
      if (plot.construction) {
        ctx.fillStyle = "#c7a24a";
        const p = plot.construction.progress;
        ctx.fillRect(x, z + (1 - p) * PLOT_W * scale, PLOT_W * scale, p * PLOT_W * scale);
      }
    }

    // Houses.
    for (const h of HOUSES) {
      ctx.fillStyle = "#b8987c";
      ctx.fillRect(px(h.x - 2), pz(h.z - 2), 4 * scale, 4 * scale);
      if (night > 0.5) {
        ctx.fillStyle = "#ffd98a";
        ctx.fillRect(px(h.x - 0.8), pz(h.z - 0.8), 1.6 * scale, 1.6 * scale);
      }
    }

    // Buildings.
    for (const b of Object.values(world.buildings)) {
      const plot = world.plots.find(p => p.buildingId === b.id);
      if (plot && plot.construction) continue;
      drawBuilding(b, selectedId === b.id);
    }

    // Characters.
    for (const ch of world.characters) {
      if (!ch.visible) continue;
      const x = px(ch.pos.x), z = pz(ch.pos.z);
      ctx.fillStyle = ch.kind === "human" ? "#ffd166" : STATE_COLORS[ch.state] || "#8a94a8";
      ctx.beginPath();
      ctx.arc(x, z, Math.max(3, scale * 0.9), 0, Math.PI * 2);
      ctx.fill();
      if (ch.kind === "human") {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (selectedId === ch.id) {
        ctx.strokeStyle = "#37d0c3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, z, Math.max(6, scale * 1.6), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#e8ecf4";
      ctx.font = `${Math.max(8, scale * 1.3)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(ch.name, x, z - Math.max(5, scale * 1.4));
    }

    // Night overlay.
    if (night > 0) {
      ctx.fillStyle = `rgba(10, 16, 38, ${0.35 * night})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Ease the pan toward its target.
    panX += (panTX - panX) * 0.15;
    panY += (panTY - panY) * 0.15;
  }

  // ---- Interaction ----------------------------------------------------------
  function pick(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    let best = null, bd = 16 * 16;
    for (const ch of world.characters) {
      if (!ch.visible) continue;
      const d = (px(ch.pos.x) - mx) ** 2 + (pz(ch.pos.z) - my) ** 2;
      if (d < bd) { bd = d; best = { kind: "character", id: ch.id }; }
    }
    if (best) return best;
    for (const b of Object.values(world.buildings)) {
      if (Math.abs(px(b.x) - mx) < (b.w / 2) * scale + 4 && Math.abs(pz(b.z) - my) < (b.d / 2) * scale + 10) {
        return { kind: "building", id: b.id };
      }
    }
    return null;
  }

  const onDown = (e) => { downAt = [e.clientX, e.clientY]; };
  const onUp = (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const hit = pick(e);
    onSelect(hit);
  };
  let downAt = null;
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  function focus(x, z) {
    // Centre the target: pan so its screen position lands at the view centre.
    panTX = cssW / 2 - (ox + (x - WORLD.x0) * scale);
    panTY = cssH / 2 - (oz + (z - WORLD.z0) * scale);
    // Keep the pan within a reasonable range of the fitted view.
    const lim = Math.min(cssW, cssH) * 0.5;
    panTX = Math.max(-lim, Math.min(lim, panTX));
    panTY = Math.max(-lim, Math.min(lim, panTY));
  }
  function overview() { panTX = 0; panTY = 0; }

  function dispose() {
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerup", onUp);
    container.removeChild(canvas);
  }

  function onResize() { resize(); }

  return { render, dispose, focus, overview, say: () => {}, onResize, setSelected };
}

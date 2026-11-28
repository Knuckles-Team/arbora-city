/**
 * render2d.ts — 2D schematic fallback renderer.
 *
 * Canvas-based 2D rendering with pan/zoom.
 * Uses the same city graph as 3D, same characters, same events.
 *
 * This is the fallback when Three.js / WebGL is unavailable.
 */
import { X_ROADS, Z_ROADS, WATER_Z, PLOT_W, HOUSES, PARKS, PIER, isNight } from './layout.js';
// ---------------------------------------------------------------------------
// State colors mapping
// ---------------------------------------------------------------------------
const STATE_COLORS = {
    idle: '#8a94a8',
    tasked: '#5ea0ff',
    working: '#ffd166',
    committing: '#b08cff',
    sleeping: '#4a5568',
    awaiting: '#ff6f9c',
    patrolling: '#7fd06f',
};
// ---------------------------------------------------------------------------
// World bounds (matches the reference render2d.js)
// ---------------------------------------------------------------------------
const WORLD = { x0: -68, x1: 68, z0: -34, z1: 44 };
// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
/**
 * Initialise the 2D schematic renderer.
 *
 * @param container — DOM element to attach the canvas to
 * @param world — shared city world state
 * @param opts — optional quality & reduced-motion settings
 * @param onSelect — callback invoked when the user clicks a character or building
 * @returns a Render2D handle with render(), dispose(), focus(), overview(), etc.
 */
export function init(container, world, opts = {}, onSelect) {
    const { quality = 'medium', reducedMotion = false } = opts;
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let scale = 6;
    let ox = 0;
    let oz = 0;
    let cssW = 0;
    let cssH = 0;
    let panX = 0;
    let panY = 0;
    let panTX = 0;
    let panTY = 0;
    let selectedId = null;
    // ---- Resize ---------------------------------------------------------------
    function resize() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = container.clientWidth * dpr;
        canvas.height = container.clientHeight * dpr;
        cssW = canvas.width / dpr;
        cssH = canvas.height / dpr;
        scale = Math.min(cssW / (WORLD.x1 - WORLD.x0), cssH / (WORLD.z1 - WORLD.z0));
        ox = cssW / 2 - ((WORLD.x0 + WORLD.x1) / 2) * scale;
        oz = cssH / 2 - ((WORLD.z0 + WORLD.z1) / 2) * scale;
    }
    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(container);
    // ---- Coordinate transforms ------------------------------------------------
    const px = (x) => ox + (x - WORLD.x0) * scale + panX;
    const pz = (z) => oz + (z - WORLD.z0) * scale + panY;
    // ---- Drawing helpers ------------------------------------------------------
    function drawBuilding(b, selected) {
        if (!ctx)
            return;
        const x = px(b.x - b.w / 2);
        const z = pz(b.z - b.d / 2);
        const w = b.w * scale;
        const d = b.d * scale;
        ctx.fillStyle = selected ? '#ffffff' : '#' + b.color.toString(16).padStart(6, '0');
        ctx.globalAlpha = b.category === 'core' ? 0.95 : 0.85;
        ctx.fillRect(x, z, w, d);
        ctx.globalAlpha = 1;
        if (selected) {
            ctx.strokeStyle = '#37d0c3';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, z, w, d);
        }
        ctx.fillStyle = '#10141c';
        ctx.font = `${Math.max(9, scale * 1.6)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(b.name, px(b.x), z - 4);
    }
    // ---- Render ----------------------------------------------------------------
    function render(_dt) {
        if (!ctx)
            return;
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const W = canvas.width / dpr;
        const H = canvas.height / dpr;
        const t = world.clock / 86400;
        const elev = Math.sin((t - 0.25) * Math.PI * 2);
        const night = Math.max(0, Math.min(1, (-elev + 0.06) * 3));
        // Background
        ctx.fillStyle = `rgb(${Math.round(121 - 100 * night)}, ${Math.round(169 - 145 * night)}, ${Math.round(107 - 74 * night)})`;
        ctx.fillRect(0, 0, W, H);
        // Water
        ctx.fillStyle = `rgb(${Math.round(61 - 35 * night)}, ${Math.round(127 - 85 * night)}, ${Math.round(181 - 110 * night)})`;
        ctx.fillRect(0, pz(WATER_Z), W, H - pz(WATER_Z));
        // Roads
        ctx.fillStyle = '#3a3f47';
        for (const x of X_ROADS)
            ctx.fillRect(px(x) - 1.3 * scale, pz(Z_ROADS[0]), 2.6 * scale, pz(Z_ROADS[Z_ROADS.length - 1]) - pz(Z_ROADS[0]));
        for (const z of Z_ROADS)
            ctx.fillRect(px(X_ROADS[0]), pz(z) - 1.3 * scale, px(X_ROADS[X_ROADS.length - 1]) - px(X_ROADS[0]), 2.6 * scale);
        // Pier
        ctx.fillStyle = '#8a6f4d';
        ctx.fillRect(px(PIER.x - PIER.w / 2), pz(PIER.z0), PIER.w * scale, (PIER.z1 - PIER.z0) * scale);
        // Parks
        ctx.fillStyle = '#85b874';
        for (const pk of PARKS) {
            ctx.beginPath();
            ctx.arc(px(pk.x), pz(pk.z), 4.5 * scale, 0, Math.PI * 2);
            ctx.fill();
        }
        // Plots (construction)
        for (const plot of world.plots) {
            if (plot.buildingId && !plot.construction)
                continue;
            const x = px(plot.x - PLOT_W / 2);
            const z = pz(plot.z - PLOT_W / 2);
            ctx.fillStyle = plot.construction ? 'rgba(199,162,74,0.4)' : 'rgba(255,255,255,0.07)';
            ctx.fillRect(x, z, PLOT_W * scale, PLOT_W * scale);
            if (plot.construction) {
                ctx.fillStyle = '#c7a24a';
                const p = plot.construction.progress;
                ctx.fillRect(x, z + (1 - p) * PLOT_W * scale, PLOT_W * scale, p * PLOT_W * scale);
            }
        }
        // Houses
        for (const h of HOUSES) {
            ctx.fillStyle = '#b8987c';
            ctx.fillRect(px(h.x - 2), pz(h.z - 2), 4 * scale, 4 * scale);
            if (night > 0.5) {
                ctx.fillStyle = '#ffd98a';
                ctx.fillRect(px(h.x - 0.8), pz(h.z - 0.8), 1.6 * scale, 1.6 * scale);
            }
        }
        // Buildings
        for (const b of Object.values(world.buildings)) {
            const plot = world.plots.find(p => p.buildingId === b.id);
            if (plot && plot.construction)
                continue;
            drawBuilding(b, selectedId === b.id);
        }
        // Characters
        for (const ch of world.characters) {
            if (!ch.visible)
                continue;
            const cx = px(ch.pos.x);
            const cy = pz(ch.pos.z);
            ctx.fillStyle = ch.kind === 'human' ? '#ffd166' : (STATE_COLORS[ch.state] || '#8a94a8');
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(3, scale * 0.9), 0, Math.PI * 2);
            ctx.fill();
            if (ch.kind === 'human') {
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
            if (selectedId === ch.id) {
                ctx.strokeStyle = '#37d0c3';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(cx, cy, Math.max(6, scale * 1.6), 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = '#e8ecf4';
            ctx.font = `${Math.max(8, scale * 1.3)}px system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(ch.name, px(ch.pos.x), pz(ch.pos.z) - Math.max(5, scale * 1.4));
        }
        // Night overlay
        if (night > 0) {
            ctx.fillStyle = `rgba(10, 16, 38, ${0.35 * night})`;
            ctx.fillRect(0, 0, W, H);
        }
        // Ease pan toward target
        if (!reducedMotion) {
            panX += (panTX - panX) * 0.15;
            panY += (panTY - panY) * 0.15;
        }
    }
    // ---- Interaction / picking ------------------------------------------------
    function pick(clientX, clientY) {
        if (!ctx)
            return null;
        const rect = canvas.getBoundingClientRect();
        const mx = clientX - rect.left;
        const my = clientY - rect.top;
        let best = null;
        let bd = 16 * 16;
        for (const ch of world.characters) {
            if (!ch.visible)
                continue;
            const d = (px(ch.pos.x) - mx) ** 2 + (pz(ch.pos.z) - my) ** 2;
            if (d < bd) {
                bd = d;
                best = { kind: 'character', id: ch.id };
            }
        }
        if (best)
            return best;
        for (const b of Object.values(world.buildings)) {
            const bx = px(b.x);
            const bz = pz(b.z);
            const hw = (b.w / 2) * scale + 4;
            const hd = (b.d / 2) * scale + 10;
            if (Math.abs(bx - mx) < hw && Math.abs(bz - my) < hd) {
                return { kind: 'building', id: b.id };
            }
        }
        return null;
    }
    // Pointer events for pan + click
    let downAt = null;
    let isPanning = false;
    let panStartX = 0;
    let panStartY = 0;
    let panStartTX = 0;
    let panStartTY = 0;
    const onPointerDown = (e) => {
        downAt = [e.clientX, e.clientY];
        isPanning = true;
        panStartX = e.clientX;
        panStartY = e.clientY;
        panStartTX = panTX;
        panStartTY = panTY;
        canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e) => {
        if (!isPanning || !downAt)
            return;
        if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) {
            isPanning = false;
        }
        if (!isPanning)
            return;
        const dx = e.clientX - panStartX;
        const dy = e.clientY - panStartY;
        panTX = panStartTX + dx;
        panTY = panStartTY + dy;
    };
    const onPointerUp = (e) => {
        if (!downAt)
            return;
        const dist = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
        if (dist <= 6 && onSelect) {
            const hit = pick(e.clientX, e.clientY);
            onSelect(hit);
        }
        downAt = null;
        isPanning = false;
    };
    // Wheel zoom
    const onWheel = (e) => {
        e.preventDefault();
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        // Zoom toward cursor
        const newScale = scale * zoomFactor;
        const clampedScale = Math.max(1, Math.min(30, newScale));
        // Adjust offset to keep cursor world position stable
        const worldBeforeX = (mx - panX - ox) / scale + WORLD.x0;
        const worldBeforeZ = (my - panY - oz) / scale + WORLD.z0;
        scale = clampedScale;
        panX = mx - ox - (worldBeforeX - WORLD.x0) * scale;
        panY = my - oz - (worldBeforeZ - WORLD.z0) * scale;
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    // ---- Camera control -------------------------------------------------------
    function focus(x, z) {
        panTX = cssW / 2 - (ox + (x - WORLD.x0) * scale);
        panTY = cssH / 2 - (oz + (z - WORLD.z0) * scale);
        const lim = Math.min(cssW, cssH) * 0.5;
        panTX = Math.max(-lim, Math.min(lim, panTX));
        panTY = Math.max(-lim, Math.min(lim, panTY));
    }
    function overview() {
        panTX = 0;
        panTY = 0;
    }
    function setSelected(hit) {
        selectedId = hit?.id ?? null;
    }
    function say(_characterId, _text) {
        // Speech bubble rendered by UI layer; no-op in 2D.
        // Could render on-canvas if desired.
    }
    // ---- Dispose ---------------------------------------------------------------
    function dispose() {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
        ro.disconnect();
        if (canvas.parentNode)
            canvas.parentNode.removeChild(canvas);
    }
    // ---- Public handle ---------------------------------------------------------
    return {
        render,
        dispose,
        focus,
        overview,
        setSelected,
        say,
        onResize: () => resize(),
        get canvas() { return canvas; },
        get ctx() { return ctx; },
    };
}
// ---------------------------------------------------------------------------
// Re-exports
// ---------------------------------------------------------------------------
export { STATE_COLORS, WORLD, isNight };
//# sourceMappingURL=render2d.js.map
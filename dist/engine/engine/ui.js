// Operator UI: top bar, population list, inspector, activity feed, controls.
// Subscribes to the shared event bus; renders world state; owns no state.
import { CONNECTOR_CATALOG } from './ecosystem.js';
import { bus, getMode } from './events.js';
import { isNight } from './sim.js';
// ---- Color maps ------------------------------------------------------------
const TYPE_COLORS = {
    "task.assigned": "#5ea0ff", "task.queued": "#8a94a8", "task.pending_approval": "#ff6f9c",
    "task.approved": "#ffd166", "tool.call": "#9a6bff", "tool.result": "#7fd06f",
    "task.failed": "#ff5e5e", "task.done": "#7fd06f", "knowledge.committed": "#b08cff",
    "context.compacted": "#5ec8d8", "connector.joined": "#3ddc84", "construction.progress": "#c7a24a",
    "building.completed": "#3ddc84", "operator.dispatched": "#ffd166",
    "character.spawned": "#8a94a8", "character.sleeping": "#4a5568", "character.waking": "#ffd166",
    "character.idle": "#8a94a8", "character.traveling": "#5ea0ff",
    "asset.verified": "#3ddc84", "asset.failed": "#ff5e5e", "mode.selected": "#5ec8d8",
    "simulation.tick": "#5ec8d8", "economy.demand": "#ffd166", "economy.construction": "#c7a24a",
    "economy.tax": "#b08cff",
};
const STATE_COLORS = {
    idle: "#8a94a8", tasked: "#5ea0ff", working: "#ffd166", committing: "#b08cff",
    sleeping: "#4a5568", awaiting: "#ff6f9c", patrolling: "#7fd06f",
};
// ---- Helpers ----------------------------------------------------------------
function fmtClock(ts) {
    const s = Math.floor(ts % 86400);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
}
// ---- Init UI ----------------------------------------------------------------
export function initUI(world, renderer, actions) {
    const $ = (id) => document.getElementById(id);
    const popList = $('pop-list');
    const inspector = $('inspector');
    const feedList = $('feed-list');
    const clockEl = $('clock');
    const modeEl = $('mode-badge');
    const banner = $('banner');
    const modal = $('modal-backdrop');
    if (!popList || !inspector || !feedList || !clockEl || !modeEl || !banner || !modal) {
        // Not running in a browser with the expected DOM elements
        return {
            tick: () => { },
            select: () => { },
            refresh: () => { },
        };
    }
    let selected = null;
    const selectedSet = new Set();
    // ---- Top bar -------------------------------------------------------------
    function updateTopBar() {
        const ai = world.characters.filter(c => c.kind === 'ai').length;
        const humans = world.characters.filter(c => c.kind === 'human').length;
        const connectors = Object.values(world.buildings).filter(b => b.category === 'connector').length;
        const statPop = $('stat-pop');
        const statKnow = $('stat-know');
        const statTools = $('stat-tools');
        const statIncidents = $('stat-incidents');
        const statConnectors = $('stat-connectors');
        if (statPop)
            statPop.textContent = `${world.characters.length} (${ai} AI · ${humans} human)`;
        if (statKnow)
            statKnow.textContent = String(world.stats.knowledge);
        if (statTools)
            statTools.textContent = String(world.stats.toolCalls);
        if (statIncidents)
            statIncidents.textContent = String(world.stats.incidents);
        if (statConnectors)
            statConnectors.textContent = `${connectors}/${CONNECTOR_CATALOG.length}`;
        clockEl.textContent = `Day ${world.day} · ${fmtClock(world.clock)} ${isNight(world.clock) ? '☾' : '☀'}`;
        const mode = getMode();
        modeEl.textContent = mode === 'simulated' ? 'SIMULATED' : 'LIVE';
        modeEl.className = 'badge ' + (mode === 'simulated' ? 'sim' : 'live');
    }
    // ---- Population list -----------------------------------------------------
    function updatePopList() {
        let html = '';
        for (const ch of world.characters) {
            const key = `${ch.kind}-${ch.id}`;
            const sel = selected && selected.kind === ch.kind && selected.id === ch.id;
            html += `<li class="pop-row${sel ? ' selected' : ''}" data-id="${ch.id}" data-kind="${ch.kind}">
        <span class="dot" style="background:${STATE_COLORS[ch.state] || '#888'}"></span>
        <span class="pop-name">${escapeHtml(ch.name)}</span>
        <span class="chip ${ch.kind === 'human' ? 'human' : 'ai'}">${ch.kind === 'human' ? 'HUMAN' : 'AI'}</span>
        <span class="ctxbar"><span style="width:${Math.round(ch.context)}%"></span></span>
      </li>`;
        }
        popList.innerHTML = html;
        for (const row of popList.querySelectorAll('.pop-row')) {
            row.addEventListener('click', () => {
                select({ kind: row.dataset.kind || 'character', id: row.dataset.id });
            });
        }
    }
    // ---- Inspector -----------------------------------------------------------
    function renderInspector() {
        if (!selected) {
            inspector.innerHTML = `<div class="empty">
        <h3>Arbora City</h3>
        <p>Every human here is either a real operator or an AI agent from the harness.</p>
        <p>Click a character or a building to inspect it. Dispatch tasks, onboard connectors — the world builds itself.</p>
        <ul class="hint">
          <li><b>Dispatch task</b> — an operator hands work to an idle agent</li>
          <li><b>Onboard connector</b> — a new district building is constructed</li>
          <li><b>Medulla vault</b> — agents commit knowledge and compact context there</li>
        </ul>
      </div>`;
            return;
        }
        if (selected.kind === 'character') {
            const ch = world.characters.find(c => c.id === selected.id);
            if (!ch)
                return;
            const task = ch.task;
            const b = task ? world.buildings[task.buildingId] : null;
            const events = ch.events?.map((e) => `<div class="evt-mini"><span class="chip-evt" style="color:${TYPE_COLORS[e.type] || '#888'}">${e.type}</span> ${escapeHtml(e.detail || '')}</div>`)?.join('') || '';
            inspector.innerHTML = `
        <h3>${escapeHtml(ch.name)} <span class="chip ${ch.kind === 'human' ? 'human' : 'ai'}">${ch.kind === 'human' ? 'HUMAN OPERATOR' : 'AI AGENT'}</span></h3>
        <p class="role">${escapeHtml(ch.role || '')}</p>
        <div class="kv"><span>State</span><b style="color:${STATE_COLORS[ch.state]}">${ch.state}</b></div>
        <div class="kv"><span>Mood</span><b>${escapeHtml(ch.mood)}</b></div>
        <div class="kv"><span>Context</span><b>${Math.round(ch.context)}%</b></div>
        <div class="ctxbar big"><span style="width:${Math.round(ch.context)}%"></span></div>
        ${task ? `<div class="kv"><span>Task</span><b>${task.tool}</b></div>
        <div class="kv"><span>At</span><b>${b ? escapeHtml(b.name) : '—'}</b></div>
        <div class="kv"><span>Approval</span><b>${task.approvalRequired ? (task.state === 'pending_approval' ? 'pending' : 'required') : 'not required'}</b></div>` : ''}
        <h4>Recent activity</h4>
        ${events || `<div class="evt-mini">—</div>`}`;
        }
        else {
            const b = world.buildings[selected.id];
            if (!b)
                return;
            const plot = world.plots.find(p => p.buildingId === b.id);
            const tools = b.tools.map(t => `<span class="tool">${escapeHtml(t)}</span>`).join('');
            const rooms = b.rooms.map((r) => {
                const inside = world.characters.filter((c) => c.state === 'working' && c.task && c.task.buildingId === b.id && c.task.tool && b.rooms[c.roomIndex] === r);
                const dots = inside.map((c) => `<span class="room-dot" title="${escapeHtml(c.name)}" style="background:${STATE_COLORS[c.state]}"></span>`).join('');
                return `<div class="room">${escapeHtml(r)}${dots}</div>`;
            }).join('');
            const construction = plot && plot.construction
                ? `<div class="kv"><span>Construction</span><b>${Math.round(plot.construction.progress * 100)}%</b></div>
           <div class="ctxbar big build"><span style="width:${Math.round(plot.construction.progress * 100)}%"></span></div>`
                : '';
            inspector.innerHTML = `
        <h3>${escapeHtml(b.name)} ${b.live ? '<span class="badge live small">LIVE</span>' : ''}</h3>
        <p class="role">${escapeHtml(b.category === 'core' ? b.role : b.blurb || b.role)}</p>
        ${construction}
        <div class="kv"><span>Type</span><b>${b.category === 'core' ? 'Core platform component' : 'Connector'}</b></div>
        <div class="kv"><span>Visits</span><b>${b.visits}</b></div>
        <h4>Tools</h4>
        <div class="tools">${tools}</div>
        <h4>Locations inside</h4>
        <div class="rooms">${rooms}</div>
        ${b.repo ? `<a class="repo-link" href="https://github.com/Knuckles-Team/${b.repo}" target="_blank" rel="noopener">github.com/Knuckles-Team/${b.repo}</a>` : ''}`;
        }
    }
    function select(hit) {
        selected = hit;
        selectedSet.clear();
        if (hit)
            selectedSet.add(hit.id);
        if (actions.setSelected)
            actions.setSelected(hit);
        if (hit && hit.kind === 'character') {
            const ch = world.characters.find(c => c.id === hit.id);
            if (ch)
                actions.focus(ch.pos.x, ch.pos.z);
        }
        else if (hit && hit.kind === 'building') {
            const b = world.buildings[hit.id];
            if (b)
                actions.focus(b.x, b.z);
        }
        updatePopList();
        renderInspector();
    }
    // ---- Feed ----------------------------------------------------------------
    function pushFeed(evt) {
        const colors = TYPE_COLORS[evt.type] || '#8a94a8';
        const div = document.createElement('div');
        div.className = 'feed-item';
        div.innerHTML = `<span class="feed-time">${fmtClock(evt.ts)}</span><span class="chip-evt" style="color:${colors};border-color:${colors}55">${evt.type}</span><span class="feed-text">${escapeHtml(evt.detail || '')}</span>`;
        feedList.prepend(div);
        while (feedList.children.length > 40)
            feedList.removeChild(feedList.lastChild);
    }
    // ---- Bubbles (character speech) ------------------------------------------
    const BUBBLE_EVENTS = {
        'tool.call': (e) => {
            const m = /^tool\.call → (.+?) @ /.exec(e.detail || '');
            return m ? `tool: ${m[1]}` : 'tool call';
        },
        'task.assigned': () => 'New task!',
        'task.pending_approval': () => 'Needs approval…',
        'task.approved': (e) => `${e.detail?.startsWith('Operator') ? 'Approved' : 'Approved!'}`,
        'knowledge.committed': () => 'Committed to the vault',
        'context.compacted': () => 'Compacting memory…',
        'task.failed': () => 'Refused — retrying',
        'character.waking': () => 'Up and about',
    };
    // ---- Event subscription --------------------------------------------------
    bus.subscribe((evt) => {
        pushFeed(evt);
        if (evt.type === 'mode.selected') {
            banner.textContent = evt.detail || '';
            banner.classList.toggle('hidden', evt.mode !== 'simulated');
            updateTopBar();
        }
        if (evt.character && BUBBLE_EVENTS[evt.type]) {
            const text = BUBBLE_EVENTS[evt.type](evt);
            if (text && renderer.say)
                renderer.say(evt.character, text.slice(0, 24));
        }
    });
    // ---- Controls ------------------------------------------------------------
    const btnDispatch = $('btn-dispatch');
    const btnOverview = $('btn-overview');
    const btnOnboard = $('btn-onboard');
    if (btnDispatch)
        btnDispatch.addEventListener('click', () => actions.dispatch());
    if (btnOverview)
        btnOverview.addEventListener('click', () => actions.overview());
    if (btnOnboard)
        btnOnboard.addEventListener('click', () => openModal());
    for (const btn of document.querySelectorAll('.speed-btn')) {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            actions.speed(parseFloat(btn.dataset.speed || '1'));
        });
    }
    // ---- Modal ---------------------------------------------------------------
    function openModal() {
        let html = `<div class="modal-head"><h3>Onboard a connector</h3><button id="modal-close" class="ghost">Close</button></div>
      <p class="modal-sub">Each connector in the ecosystem builds a building in the city. Construction starts on an empty plot.</p>
      <div class="catalog">`;
        for (const c of CONNECTOR_CATALOG) {
            const built = world.buildings[c.id];
            const plot = world.plots.find(p => p.buildingId === c.id);
            const under = plot && plot.construction;
            const status = built ? (under ? '<span class="c-status building">UNDER CONSTRUCTION</span>' : '<span class="c-status online">ONLINE</span>') : '<span class="c-status queued">IN CATALOG</span>';
            const btn = built && !under ? '' :
                (under ? '<button class="build-btn" disabled>Building…</button>' : `<button class="build-btn" data-id="${c.id}">Build</button>`);
            html += `<div class="catalog-card">
        <div class="c-name" style="border-color:#${c.color.toString(16).padStart(6, '0')}">${escapeHtml(c.name)} ${c.live ? '<span class="badge live small">LIVE</span>' : ''}</div>
        <div class="c-blurb">${escapeHtml(c.blurb || c.role || '')}</div>
        <div class="c-tools">${c.tools?.map(t => `<span class="tool">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="c-foot">${status}${btn}</div>
      </div>`;
        }
        html += '</div>';
        modal.firstElementChild.innerHTML = html;
        modal.classList.add('open');
        const closeBtn = document.getElementById('modal-close');
        if (closeBtn)
            closeBtn.addEventListener('click', () => modal.classList.remove('open'));
        for (const btn of modal.querySelectorAll('.build-btn[data-id]')) {
            btn.addEventListener('click', () => {
                modal.classList.remove('open');
                actions.onboard(btn.dataset.id);
            });
        }
    }
    // ---- Panel refresh -------------------------------------------------------
    let acc = 0;
    function tick(dt) {
        acc += dt;
        if (acc > 0.25) {
            acc = 0;
            updateTopBar();
            updatePopList();
            if (selected)
                renderInspector();
        }
    }
    // ---- Replay events that fired before UI mounted --------------------------
    for (const evt of bus.recent())
        pushFeed(evt);
    if (getMode() === 'simulated')
        banner.classList.remove('hidden');
    updateTopBar();
    updatePopList();
    renderInspector();
    return { tick, select, refresh: () => { updatePopList(); renderInspector(); } };
}
//# sourceMappingURL=ui.js.map
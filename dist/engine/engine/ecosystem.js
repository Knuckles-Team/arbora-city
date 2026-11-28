// Ecosystem seed data for Arbora City.
// Core components become landmarks; connectors become buildable buildings.
// Connector repos link back to github.com/Knuckles-Team.
export const CORE_COMPONENTS = [
    {
        id: "arbora", name: "Arbora", kind: "gate", color: 0x5ea0ff,
        role: "The one door to the platform: served operations, admission, authentication, MCP and A2A serving, the registry, and hosting.",
        repo: "arbora",
        tools: ["admission.review", "registry.lookup", "mcp.serve", "a2a.serve"],
        rooms: ["admission", "registry", "serving", "hosting"],
        x: 0, z: 0, w: 14, d: 14,
    },
    {
        id: "medulla", name: "Medulla", kind: "vault", color: 0xa06bff,
        role: "The reasoning and durable knowledge engine: graph, RDF, SQL, vectors, time, blobs, evidence, and provenance.",
        repo: "medulla",
        tools: ["eg.graph.GetNodesByLabel", "eg.graph.GetSubgraph", "memory.write", "memory.read"],
        rooms: ["graph", "rdf", "sql", "vectors", "blobs", "evidence", "provenance"],
        x: -15, z: -15, w: 9, d: 9,
    },
    {
        id: "meristem", name: "Meristem", kind: "works", color: 0xff7847,
        role: "The in-run agent harness: run loop, context, fan-out, sandbox, replay, and trace events.",
        repo: "meristem",
        tools: ["agents.run", "agents.plan_run", "runs.events", "runs.execution_graph"],
        rooms: ["run-loop", "context", "fan-out", "sandbox", "replay", "trace"],
        x: 15, z: -15, w: 10, d: 8,
    },
    {
        id: "overstory", name: "Overstory", kind: "tower", color: 0x37d0c3,
        role: "The browser operator workspace: conversations, approvals, tool activity, and graph-backed views.",
        repo: "overstory",
        tools: ["browser.discover", "browser.request_call", "approvals.resolve"],
        rooms: ["conversations", "approvals", "tool-activity", "graph-view"],
        x: 15, z: 15, w: 7, d: 7,
    },
    {
        id: "tuig", name: "Tuig", kind: "kiosk", color: 0xffc94d,
        role: "The terminal operator surface for the REST interface.",
        repo: "tuig",
        tools: ["terminal.session", "rest.poll"],
        rooms: ["terminal"],
        x: -15, z: 15, w: 5, d: 5,
    },
    {
        id: "axil", name: "Axil", kind: "pavilion", color: 0xff6f9c,
        role: "The desktop cockpit: specialist agents, embedded terminals, and approvals.",
        repo: "axil",
        tools: ["specialist.run", "terminal.embed", "approvals.resolve"],
        rooms: ["desk", "terminal", "approvals"],
        x: 15, z: 5, w: 6, d: 6,
    },
    {
        id: "scion", name: "Scion SDK", kind: "dock", color: 0x7fd06f,
        role: "The connector contracts: identity, discovery, synchronization, replay, and write-back.",
        repo: "scion-sdk",
        tools: ["fleet.call", "identity.bind", "discovery.sync", "writeback.commit"],
        rooms: ["identity", "discovery", "sync", "write-back"],
        x: -5, z: 15, w: 8, d: 6,
    },
];
// Connector catalog. `live` marks servers observed in the live fleet at
// capture time. Archetype drives the building prop.
export const CONNECTOR_CATALOG = [
    { id: "sql-mcp", name: "Query Forge", repo: "sql-mcp", archetype: "tower", color: 0x5b8def, live: true, blurb: "Postgres · MySQL · MSSQL · Oracle · SQLite", tools: ["query", "list_tables", "schema"] },
    { id: "mealie-mcp", name: "The Diner", repo: "mealie-mcp", archetype: "diner", color: 0xffb35c, live: true, blurb: "Meal planning and recipes", tools: ["list_recipes", "plan_meal", "grocery_list"] },
    { id: "dockerhub-mcp", name: "Harbor Registry", repo: "dockerhub-api", archetype: "containers", color: 0x4d9de0, live: true, blurb: "Image registry, tags, provenance", tools: ["list_tags", "list_referrers", "list_platforms"] },
    { id: "audio-transcriber", name: "Listening Booth", repo: "audio-transcriber", archetype: "booth", color: 0x8f7bd8, live: true, blurb: "Audio to text", tools: ["transcribe", "summarize_audio"] },
    { id: "vector-mcp", name: "Vector Hall", repo: "vector-mcp", archetype: "tower", color: 0x9a6bff, live: true, blurb: "ChromaDB · Qdrant · PGVec", tools: ["list_collections", "upsert", "query"] },
    { id: "scholarx", name: "Observatory", repo: "scholarx", archetype: "books", color: 0x6fa86f, live: true, blurb: "OSF and ArXiv research", tools: ["arxiv_search", "osf_lookup", "cite"] },
    { id: "container-manager-mcp", name: "Container Yard", repo: "container-manager-mcp", archetype: "containers", color: 0x4d9de0, blurb: "Docker · Podman · Compose · Swarm", tools: ["list_containers", "create_container", "read_logs"] },
    { id: "searxng-mcp", name: "Search Kiosk", repo: "searxng-mcp", archetype: "kiosk", color: 0x5ec8d8, blurb: "Meta search", tools: ["web_search", "image_search"] },
    { id: "tunnel-manager", name: "Boring Works", repo: "tunnel-manager", archetype: "tower", color: 0x7d8ca3, blurb: "SSH tunnels to remote hosts", tools: ["open_tunnel", "close_tunnel", "list_tunnels"] },
    { id: "systems-manager", name: "Patch Depot", repo: "systems-manager", archetype: "depot", color: 0xd86f5e, blurb: "System updates and app upgrades", tools: ["update_system", "install_app", "list_upgrades"] },
    { id: "archivebox-api", name: "Museum", repo: "archivebox-api", archetype: "books", color: 0xb08968, blurb: "Web page archiving", tools: ["archive_page", "list_archives"] },
    { id: "objectstore-mcp", name: "Storage Silo", repo: "objectstore-mcp", archetype: "tanks", color: 0x6a8caf, blurb: "S3 · MinIO · R2 · GCS", tools: ["put_object", "get_object", "list_prefix"] },
    { id: "jellyfin-mcp", name: "Cinema", repo: "jellyfin-mcp", archetype: "screen", color: 0xc25b8e, blurb: "Jellyfin media server", tools: ["list_movies", "search_media", "resume_play"] },
    { id: "arr-mcp", name: "Broadcast", repo: "arr-mcp", archetype: "antenna", color: 0xd8845e, blurb: "ARR-stack media automation", tools: ["import_releases", "queue_release"] },
    { id: "home-assistant-agent", name: "Smart House", repo: "home-assistant-agent", archetype: "house", color: 0x77c2a8, blurb: "Home automation", tools: ["list_entities", "call_service", "get_scenes"] },
    { id: "uptime-kuma-agent", name: "Watchtower", repo: "uptime-kuma-agent", archetype: "tower", color: 0x66d0a0, blurb: "Uptime monitoring and alerts", tools: ["check_status", "run_ping", "list_alerts"] },
    { id: "adguard-home-agent", name: "Filter Gate", repo: "adguard-home-agent", archetype: "gate", color: 0x5e9c8f, blurb: "Network filtering", tools: ["list_blocked", "add_block", "get_stats"] },
    { id: "qbittorrent-agent", name: "Downlink", repo: "qbittorrent-agent", archetype: "containers", color: 0x5e7fd8, blurb: "Torrent queue", tools: ["add_torrent", "list_torrents", "get_progress"] },
    { id: "langfuse-agent", name: "Tracery", repo: "langfuse-agent", archetype: "screen", color: 0x8f6fd8, blurb: "Trace observability", tools: ["load_traces", "list_scores"] },
    { id: "firefly-iii-mcp", name: "Ledger", repo: "firefly-iii-mcp", archetype: "books", color: 0x6faf5e, blurb: "Personal finance", tools: ["get_balance", "list_transactions", "list_budgets"] },
    { id: "pulselink-mcp", name: "Pulse Wire", repo: "pulselink-mcp", archetype: "antenna", color: 0xd86f9e, blurb: "Keyless web and social research", tools: ["open_web", "scan_social"] },
    { id: "cloudflare-mcp", name: "Edge Tower", repo: "cloudflare-mcp", archetype: "tower", color: 0xf5a623, blurb: "Edge DNS, TLS, email routing", tools: ["list_dns", "list_tls", "route_email"] },
    { id: "technitium-dns-mcp", name: "Registry of Names", repo: "technitium-dns-mcp", archetype: "kiosk", color: 0x5e88c2, blurb: "DNS zones and records", tools: ["resolve", "list_zones", "list_records"] },
    { id: "paperless-ngx-mcp", name: "Document Archive", repo: "paperless-ngx-mcp", archetype: "books", color: 0xa38f6f, blurb: "Document management and OCR", tools: ["ocr_document", "list_tags", "search_documents"] },
];
export const INITIAL_CONNECTED = CONNECTOR_CATALOG.filter(c => c.live).map(c => c.id);
// Roster: every pinned rider becomes one citizen. kind "human" marks real
// operators; everyone else is an AI agent from the harness.
export const ROSTER = [
    { kind: "human", rider: "the-mayor", name: "Knuckles", hue: 0.02, role: "Chief operator — dispatches and approves", isOperator: true },
    { kind: "human", rider: "officer-meter", name: "Officer Meter", hue: 0.07, role: "Fleet supervisor — patrols the connector district", isOperator: true },
    { kind: "human", rider: "pivot", name: "Nightshift", hue: 0.12, role: "Night operator — works while the city sleeps", isOperator: true },
    { kind: "ai", rider: "chad-speedwell", name: "Chad Speedwell", hue: 0.05 },
    { kind: "ai", rider: "deacon-vane", name: "Deacon Vane", hue: 0.11 },
    { kind: "ai", rider: "dial-up", name: "Dial-Up", hue: 0.17 },
    { kind: "ai", rider: "kevin-from-accounting", name: "Kevin (Accounting)", hue: 0.23 },
    { kind: "ai", rider: "mother-rust", name: "Mother Rust", hue: 0.29 },
    { kind: "ai", rider: "sgt-pruitt", name: "Sgt. Pruitt", hue: 0.35 },
    { kind: "ai", rider: "tammy-two-stroke", name: "Tammy Two-Stroke", hue: 0.09 },
    { kind: "ai", rider: "trooper-dalrymple", name: "Trooper Dalrymple", hue: 0.21 },
    { kind: "ai", rider: "player", name: "The Rookie", hue: 0.31 },
    { kind: "ai", rider: "mara-vale", name: "Mara Vale", hue: 0.41 },
    { kind: "ai", rider: "deputy-lindqvist", name: "Deputy Lindqvist", hue: 0.47 },
    { kind: "ai", rider: "juniper-moss", name: "Juniper Moss", hue: 0.53 },
    { kind: "ai", rider: "old-growth", name: "Old Growth", hue: 0.15 },
    { kind: "ai", rider: "gripman-gus", name: "Gripman Gus", hue: 0.38 },
];
// ---- Mapping catalog: ontology classes → city forms -------------------------
// Each platform capability maps to a city building archetype.
// No engine code names a connector — roles derive from declared capabilities.
export const MAPPING_CATALOG = [
    { capability: "eg.graph.*", form: "vault", anchor: "core:KnowledgeGraph", priority: 1 },
    { capability: "eg.graph.GetNodesByLabel", form: "vault", anchor: "core:KnowledgeGraph", priority: 1 },
    { capability: "eg.graph.GetSubgraph", form: "vault", anchor: "core:KnowledgeGraph", priority: 1 },
    { capability: "memory.*", form: "vault", anchor: "core:DurableMemory", priority: 1 },
    { capability: "agents.*", form: "works", anchor: "core:AgentRuntime", priority: 1 },
    { capability: "agents.run", form: "works", anchor: "core:AgentRuntime", priority: 1 },
    { capability: "mcp.*", form: "dock", anchor: "core:MCPBridge", priority: 2 },
    { capability: "fleet.call", form: "dock", anchor: "core:FleetBridge", priority: 2 },
    { capability: "browser.*", form: "tower", anchor: "core:BrowserOps", priority: 2 },
    { capability: "approvals.*", form: "gate", anchor: "core:ApprovalGate", priority: 2 },
    { capability: "identity.*", form: "gate", anchor: "core:Identity", priority: 3 },
    { capability: "discovery.*", form: "dock", anchor: "core:Discovery", priority: 3 },
    { capability: "terminal.*", form: "kiosk", anchor: "core:Terminal", priority: 3 },
    { capability: "writeback.*", form: "dock", anchor: "core:Writeback", priority: 3 },
    { capability: "query", form: "tower", anchor: "core:QueryEngine", priority: 4 },
    { capability: "archive.*", form: "books", anchor: "core:Archive", priority: 4 },
    { capability: "storage.*", form: "tanks", anchor: "core:Storage", priority: 4 },
    { capability: "media.*", form: "screen", anchor: "core:MediaServer", priority: 4 },
    { capability: "dns.*", form: "kiosk", anchor: "core:DNS", priority: 4 },
    { capability: "security.*", form: "gate", anchor: "core:Security", priority: 5 },
    { capability: "monitoring.*", form: "tower", anchor: "core:Monitor", priority: 5 },
    { capability: "automation.*", form: "works", anchor: "core:Automation", priority: 5 },
];
// Resolve a connector's role from its declared classes/capabilities.
// Never uses the connector's name.
export function roleFor(connector) {
    const tools = connector.tools || [];
    let best = null;
    for (const tool of tools) {
        for (const entry of MAPPING_CATALOG) {
            const pattern = entry.capability;
            if (pattern.includes('*')) {
                const [prefix] = pattern.split('*');
                if (tool.startsWith(prefix)) {
                    if (!best || entry.priority < best.priority)
                        best = entry;
                }
            }
            else if (tool === pattern) {
                if (!best || entry.priority < best.priority)
                    best = entry;
            }
        }
    }
    return best ? { form: best.form, anchor: best.anchor, scenery: false } : { form: "generic", scenery: true };
}
//# sourceMappingURL=ecosystem.js.map
# CLAUDE.md — arbora-city

Read [AGENTS.md](AGENTS.md) first. It holds what this repository owns, the layout, the rules, the
commands and the exact steps to implement one spec row. Every requirement lives in
[specs/](specs/README.md).

## Repository skills

Load the entry skill first; it says which other skill fits the row you build.

| Skill | Use it for |
|---|---|
| [arbora-city-development](skills/arbora-city-development/SKILL.md) | Entry point: the repository map, the spec-driven loop, the row picker, commits, when to stop. |
| [city-engine-threejs](skills/city-engine-threejs/SKILL.md) | The renderer, node materials, the render worker, instancing, batching, LOD, chunks, disposal. |
| [city-game-systems](skills/city-game-systems/SKILL.md) | Game rules (archived — see `docs/system-inventory.md`): the systems registry, player commands, determinism, pools. |
| [city-planet-rust](skills/city-planet-rust/SKILL.md) | The Rust terrain kernel in `planet-engine/` and the WebAssembly boundary. |
| [city-client-server](skills/city-client-server/SKILL.md) | Authority, the wire, the session server and the Arbora boundary through `CitySource`. |
| [city-performance](skills/city-performance/SKILL.md) | Device profiles, budgets as tests, measuring, and fixing a regression. |
| [arbora-city-kit](skills/arbora-city-kit/SKILL.md) | The Blender asset kit, its gates, review through Arbora, and craft-suite assets. |
| [city-playtest-debug](skills/city-playtest-debug/SKILL.md) | Running and driving the game, debug views, replays and bug reports. |
| [city-game-audit](skills/city-game-audit/SKILL.md) | The 308-term craft audit, gap triage into specs, and the improvement plan. |
| [city-evidence](skills/city-evidence/SKILL.md) | Before/after screenshot proof that a visible change did what it says. |
| [city-pr-evidence](skills/city-pr-evidence/SKILL.md) | Screenshots or measurement charts as an Evidence section on a pull request. |
| [city-ui-demo](skills/city-ui-demo/SKILL.md) | Design options mocked up side by side before any product code is written. |

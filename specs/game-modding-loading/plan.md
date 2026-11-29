# GAME-MODDING-LOADING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mod loading system manages mod file loading. The system handles mod file discovery, mod dependency resolution, load order enforcement, and mod load status.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Modding API.
- **Storage**: In-memory mod state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Modding subsystem.
- **Performance Goals**: Load within two seconds.
- **Constraints**: Simple loading at MVP. No hot-reload.
- **Scale/Scope**: Up to twenty mods loaded.

## Project Structure

```
src/modding/loading/
├── discover.ts           # Mod discovery (new)
├── resolve.ts            # Dependency resolution (new)
├── order.ts              # Load ordering (new)
├── status.ts             # Load status (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Mod loading must compile. Dependencies must resolve.

## Production caller chain

Entry: `src/modding/loading/discover.ts`. Used by modding.

## Cross-repo seams

None.

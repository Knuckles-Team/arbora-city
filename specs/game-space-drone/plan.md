# GAME-SPACE-DRONE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Drone system provides unmanned operations.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Drone System

## Project Structure

```
src/space/drone/
├── deploy.ts
├── mine.ts
├── construct.ts
├── combat.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/space/drone/index.ts.

## Cross-repo seams

None.

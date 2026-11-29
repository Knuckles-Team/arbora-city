# GAME-DEPLOY-SELFHOST — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Self-hosting enables players to run their own game servers on their hardware. The system provides a Docker Compose configuration, a deployment wizard, and local server management tools.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation.
- **Storage**: Local file system.
- **Testing**: Vitest contract tests.
- **Target Platform**: Windows, Linux, macOS.
- **Project Type**: Self-hosting subsystem.
- **Performance Goals**: Self-host deployment within thirty seconds.
- **Constraints**: Docker Compose only at MVP. No systemd or service managers.
- **Scale/Scope**: Unlimited self-host servers.

## Project Structure

```
src/deploy/selfhost/
├── compose.ts            # Docker Compose (new)
├── start.ts              # Self-host start (new)
├── stop.ts               # Self-host stop (new)
├── update.ts             # Self-host update (new)
├── config.ts             # Self-host config (new)
├── health.ts             # Self-host health (new)
├── logs.ts               # Self-host logs (new)
├── backup.ts             # Self-host backup (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Self-hosting must compile. Docker Compose must work on all platforms.

## Production caller chain

Entry: `src/deploy/selfhost/compose.ts`. Called from self-host UI.

## Cross-repo seams

None.

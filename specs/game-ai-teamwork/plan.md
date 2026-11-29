# GAME-AI-TEAMWORK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI teamwork system manages AI team behavior. The system handles team formation, AI coordination, tactical calls, and team role assignment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI multiplayer. NPC AI.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Coordination within one second.
- **Constraints**: Simple teamwork at MVP. No complex tactical AI.
- **Scale/Scope**: Up to five AI team members.

## Project Structure

```
src/ai/teamwork/
├── formation.ts          # Team formation (new)
├── coordinate.ts         # Movement coordination (new)
├── tactical.ts           # Tactical calls (new)
├── roles.ts              # Role assignment (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Teamwork must compile. Coordination must work.

## Production caller chain

Entry: `src/ai/teamwork/formation.ts`. Used by AI multiplayer.

## Cross-repo seams

None.

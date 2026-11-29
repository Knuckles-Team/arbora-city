# GAME-DIALOGUE-CHOICES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Choice system manages dialogue choices. The system handles choice types (dialogue, action, reject), condition evaluation, and consequence execution.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Dialogue trees.
- **Storage**: In-memory choice data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Dialogue subsystem.
- **Performance Goals**: Choice evaluation within one hundred milliseconds.
- **Constraints**: Simple conditions at MVP. No complex scripting.
- **Scale/Scope**: Up to five hundred choice definitions.

## Project Structure

```
src/dialogue/choices/
├── define.ts             # Choice definition (new)
├── show.ts               # Available choices (new)
├── evaluate.ts           # Condition evaluation (new)
├── execute.ts            # Consequence execution (new)
├── types.ts              # Choice types (new)
├── rarity.ts             # Choice rarity (new)
├── disable.ts            # Choice disabling (new)
├── contextual.ts         # Contextual choices (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Choices must compile. Conditions must be evaluated correctly.

## Production caller chain

Entry: `src/dialogue/choices/define.ts`. Choice definitions used by dialogue system.

## Cross-repo seams

None.

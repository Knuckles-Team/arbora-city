# GAME-WEAPONS-EXPLOSIVES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Explosive system manages grenades, rocket launchers, and other explosive weapons. The system handles throwing, detonation, blast radius, and damage falloff.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Physics engine.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Explosion within one hundred milliseconds.
- **Constraints**: Simple explosion sphere. No complex fluid dynamics.
- **Scale/Scope**: Up to five explosive types with two charges each.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/explosives/
├── hand.ts               # Hand grenade (new)
├── frag.ts               # Frag grenade (new)
├── rocket.ts             # Rocket launch (new)
├── explode.ts            # Explosion (new)
├── damage.ts             # Blast damage (new)
├── destroy.ts            # Destruction (new)
├── smoke.ts              # Smoke grenade (new)
├── molotov.ts            # Molotov cocktail (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Explosives must compile. Blast damage must be area-based.

## Production caller chain

Entry: `src/game/weapons/explosives/frag.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.

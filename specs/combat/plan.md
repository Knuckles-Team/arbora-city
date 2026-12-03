# CITY-COMBAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One weapon state machine and one damage entry point serve every weapon, hazard and enemy. The fire pipeline runs each simulation tick: gate, aim ray, hit, damage, score. Projectiles, enemies, turrets, melee, law response and ships step in the same tick after the player step.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the engine keeps no durable state; the save of `CITY-RUNTIME-R003` and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/game/combat/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including a phone browser, with a 4 GB server for sessions
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: the combat step for 16 enemies and 32 projectiles under 1 ms per frame; at most 500 triangles per weapon and 100 particles per effect
- **Constraints**: no allocation per shot; every random draw is seeded; no displacement above speed times tick
- **Scale/Scope**: 6 weapon classes, 3 bows, 4 melee types, 16 fully simulated ships

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`; the game modules read nothing from Arbora.
- R-II The city is a projection of classes: pass. Weapons, vehicles and encounters are catalog entries keyed by class; no row names a connector, product or person.
- R-III Live and demo never mix unlabelled: pass. Encounters carry the play label and no row mixes live and demo data.
- R-IV Generated assets are built, never committed: pass. Meshes come from the kit build and live under `build/`.
- R-V Budgets are gates: pass. Each budget row names its test and the phone profile gate.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every mesh, sound and animation comes from a script in this repository.
- R-VIII Combat is play, never signal: pass. Every target is a game-spawned fictional figure or prop labelled as play (`CITY-COMBAT-R004.7`, `CITY-COMBAT-R033`); no Arbora entity is ever a target.
- R-IX The city never decides; Arbora authorizes: pass. Purchases, fines and repairs are local game ledger commands; no row writes to Arbora.
- R-X Demo is never a fallback: pass. No row reads a demo source.
- R-XI The simulation is deterministic: pass. Spread, jams, break-in chances and spawns draw from the simulation seed and tick; no row reads a clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/game/weapons/weapons/            (existing modules; machine.ts, effects.ts new)
src/game/player/combat.ts            (difficulty, aim assist, play switch)
src/game/player/life.ts              (new)
src/game/player/cover.ts             (new)
src/game/ai/ai/enemy.ts               (new)
src/game/mechanics/wanted.ts           (wanted machine)
src/game/mechanics/npcs.ts             (law response)
src/game/physics/explosion/            (existing)
src/game/physics/destruction/          (existing)
src/game/physics/particle/             (existing)
src/game/hazards/fire/fire.ts          (existing)
src/game/space-combat/combat.ts        (new)
tests/game/combat/                     (new)
e2e/combat.browser.ts                  (new)
```

## Phase 0: Research

No unknowns. The constants in the rows are starting defaults and a measurement on the target phone replaces them.

## Phase 1: Design

1. **Owner.** This repository, the combat spec. Inventory, citizens, missions and the session belong to their own specs.
2. **Cohesion.** Weapon data, the fire pipeline, damage and scoring change together and live in `src/game/weapons/weapons/`; enemies, law response and ships change for another reason and stay in their own modules.
3. **Dependency direction.** Enemies, turrets, bows and hazards call `applyDamage`; `applyDamage` calls nothing above it but the scoring event. Vehicles call the fire pipeline, never the reverse.
4. **Interface depth.** The public surface is `fireWeapon`, `reloadWeapon`, `switchWeapon`, `applyDamage`, `explode`, `onCrime` and `stepCombat`. Callers of `applyDamage`: `src/game/weapons/weapons/core/damage.ts` and `src/game/physics/explosion/damage.ts`.
5. **Special cases.** Every weapon class uses the same fire gate, machine and damage entry; class differences are data in the catalog table, with no branch per class.
6. **State.** `WeaponMachine` (`R013`, 8 states, 15 edges), `LifeMachine` (`R021.4`), `EnemyMachine` (`R004.8`), `WantedMachine` (`R030.1`), `ShipCombatMachine` (`R031.1`) and `CoverMachine`.
7. **Environment.** The host may disable combat and may set the difficulty default; both are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Machine and damage entry first, then the fire pipeline, ammunition, reload and stats. Then ballistics, recoil, attachments and ammo types. Then melee, explosives, bows, turrets, destruction and hazards. Then enemies, cover, scoring, law response and space combat. The wiring and proof rows come last in each rollup.

## Complexity Tracking

Constitution 1.2.0 scopes R-VIII to the Arbora projection, so combat as play needs no exception. The play label, the target filter (`CITY-COMBAT-R004.7`), no Arbora writes (`CITY-COMBAT-R033`) and the host switch keep it there.

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- combat`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The avatar input (`src/game/input/events.ts`) -> `fireWeapon` -> `castAimRay` -> `resolveHit` -> `applyDamage` -> `scoreKill`. The sim worker -> `step` (`src/game/mechanics/update.ts`) -> `stepProjectiles`, `stepEnemies`, `stepMelee`, `stepTurrets`, `updateWantedTick`, `stepLaw` and `stepSpaceCombat`.

## Cross-repo seams

none

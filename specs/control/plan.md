# CITY-CONTROL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`CityController` owns one `ControlActionMachine`. Every panel calls `control.request`, which previews through the source and opens the one confirm dialog. `Run` confirms the plan through the source. The tool board, the approval placards and the proposal board are panels over source reads. `MissionMachine` follows a run from its events, and `alertLevel` encodes the security stream.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: Arbora and the engine of record hold every decision
- **Testing**: Vitest suites under `tests/engine/control/`; Playwright suite `e2e/control.browser.ts` over the stub transport `e2e/fixtures/arboraStub.ts`
- **Target Platform**: Evergreen browsers; the panels are DOM on the main thread
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: a panel opens in under 100 ms after its read returns; the alert level updates within one event poll
- **Constraints**: no write without preview and confirm; no credential, policy or approval rule in the city; no combat
- **Scale/Scope**: 8 action states, 5 mission states, 5 alert levels, 14 refusal texts

## Constitution Check

- R-I The engine shows; the host fetches: pass. Every call goes through `CitySource` and the injected transport.
- R-II The city is a projection of classes: pass. Tools and approvals attach to buildings by server and role, never by a name branch.
- R-III Live and demo never mix unlabelled: pass. Demo actions refuse and say so.
- R-IV Generated assets are built, never committed: pass. No asset is added.
- R-V Budgets are gates: pass. Panels are DOM and add no draw call.
- R-VI Every lifecycle is an explicit machine: pass. `ControlActionMachine` and `MissionMachine` have edge tests.
- R-VII Original identity: pass. Glyphs and texts are our own.
- R-VIII No combat: pass. `R001.3` tests that no action harms an entity.
- R-IX The city never decides; Arbora authorizes: pass. `R001.3` tests preview and confirm on every write.
- R-X Demo is never a fallback: pass. A refusal shows its code; no demo data replaces a live read.
- R-XI The simulation is deterministic: pass. Control actions enter the simulation only as logged commands.

## Project Structure

```text
src/engine/control/actionMachine.ts (new)
src/engine/control/controller.ts    (new)
src/engine/control/confirmDialog.ts (new)
src/engine/control/refusals.json    (new)
src/engine/control/toolBoard.ts     (new)
src/engine/control/schemaForm.ts    (new)
src/engine/control/approvals.ts     (new)
src/engine/control/proposals.ts     (new)
src/engine/control/panels.ts        (new)
src/engine/control/mission.ts       (new)
src/engine/control/alertLevel.ts    (new)
tests/engine/control/               (new)
e2e/control.browser.ts, e2e/fixtures/arboraStub.ts (new)
```

## Phase 0: Research

Two design questions were resolved in [research.md](research.md): how every write gets a plan, and how the alert level stays an encoding.

## Phase 1: Design

1. **Owner.** This repository owns the panels and machines; Arbora owns every operation and every authorization decision.
2. **Cohesion.** The action machine, the dialog and the refusal texts change together; each panel changes with its read; missions and the alert level change with the event stream.
3. **Dependency direction.** Panels depend on the controller; the controller depends on `CitySource`; nothing in the source or the simulation depends on control.
4. **Interface depth.** `control.request(kind, target, args)` and `control.confirm(id)`. Call sites of `control.request`: `src/engine/control/toolBoard.ts`, `approvals.ts`, `proposals.ts` and `src/engine/core/actions.ts` (dispatch and edits).
5. **Special cases.** Tools, approvals, proposals, dispatch and edits are one request kind each on one machine; no write has its own confirm path.
6. **State.** `ControlActionMachine` (`R001.1`, 8 states, 13 edges) and `MissionMachine` (`R003.1`, 5 states, 11 edges). The alert level is a pure function of the event window.
7. **Environment.** The approval poll interval (15 s) and the alert window (15 minutes) are constants in `src/engine/control/`; no environment variable exists.

## Phase 2: Task approach

The action machine, the dialog and the authorization guard first, then the controller wiring and its proof. The tool board follows, then approvals and proposals, then missions, ride-along and the alert level.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the `networkFree` block), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- control`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). Every write in the browser suite reaches the stub twice: preview, then execute.

## Production caller chain

`mountCity` -> `createCityRuntime` (`src/engine/core/runtime.ts`) -> `createController(source, handle)` (`src/engine/control/controller.ts`). A door trigger (`src/engine/avatar/controller.ts::onTrigger`) or the inspector (`src/engine/core/ui.ts`) -> `openPanel` (`src/engine/control/panels.ts`) -> `openToolBoard`, the approval placard or `openProposalBoard` -> `control.request` -> `ControlActionMachine` -> `source.callTool`, `source.decideApproval` or `source.decideProposal` (`src/source/arbora.ts`) -> `openConfirm` -> `Run` -> `source.confirm`. `pollEvents` -> `applyEvent` (`src/engine/core/events.ts`) -> `mission.onEvent` and `alertLevel`.

## Cross-repo seams

none in rows. The operations behind each panel are consumed through `CITY-SOURCE-R010.2`, whose contract is `specs/source/contracts/arbora-operations.md`.

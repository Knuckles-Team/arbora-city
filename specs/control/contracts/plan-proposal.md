# Contract — a plan for a goal

Provider: arbora ARBORA-OPS-R947
Consumer: arbora-city CITY-CONTROL-R007

## Wire shape

`agents.plan_propose` takes `goal` (text) and answers `plan` and `plan_digest`. `plan` has the form that `agents.plan_run` takes. No task of the plan has started.

## Refusal codes

- `PLAN_PROPOSAL_INVALID`: no plan came back, or the engine refuses it. The city shows the reason and starts nothing.
- `UNAVAILABLE`: no model answers. The city says so and starts nothing.
- `SCOPE_REQUIRED`: the person may not start a run.

## Authoritative types

`PlanProposal` in Arbora (planned) and `PlanRunParams.plan`, which exists.

## Test vectors

One goal with its answer, recorded from a running Arbora when the operation is served (planned).

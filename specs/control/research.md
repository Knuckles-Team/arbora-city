# CITY-CONTROL — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Every write gets a plan

Decision: the source sends `require_plan: true` on every control write, so Arbora previews even an operation that would run without a plan.

- Arbora previews plan-gated operations and destructive tool calls. A non-destructive tool call would otherwise run at once.
- The person's confirmation must cover every action the city starts, so the city asks Arbora for a plan every time.
- Arbora still owns the decision: it mints the plan, binds it to the operation and arguments, and refuses a mismatched or expired plan.
- Rejected: a confirm dialog with no plan. The city would then decide that the person agreed; Arbora would have no record binding the agreement to the call.
- Rejected: one confirm path per panel. One machine and one dialog keep focus, expiry and refusals identical everywhere.

## The alert level is an encoding

Decision: a fixed count rule over a 15-minute window of `security_audit` and `alert` events, with a slow fall.

- The level shows how much the security stream reports; it chooses nothing and starts nothing, like the fire size of an alert.
- A slow fall of one level per 5 minutes keeps the meter from flickering after a burst.
- The thresholds are starting defaults; a measurement of real stream rates replaces them.
- Rejected: a score of the person. The city has no combat and no wanted state; the threat belongs to the system.
- Rejected: computing a risk verdict in the city. A verdict is a decision, which belongs to the engine.

## Ride-along

Decision: riding a run's bus is a camera and avatar state; the bus stays driven by data.

- The run's route and timing come from its events, so the person watches real work without changing it.

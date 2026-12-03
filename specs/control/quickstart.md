# CITY-CONTROL — Quickstart

The shortest path that shows the control surface working.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- control`.
3. The scenario `e2e/control.browser.ts::a_tool_run_previews_confirms_and_runs_once` runs one tool from its building through the dialog.
4. The scenario `e2e/control.browser.ts::approve_veto_and_proposal_decide_in_place` decides two approvals and one proposal.
5. The scenario `e2e/control.browser.ts::follow_a_run_ride_along_and_see_the_alert_level` follows a run and reads the alert meter.
4. The scenario `e2e/control.browser.ts::agent_and_player_routes_reach_equal_state` plays one route by interface and one by the player-action contract.

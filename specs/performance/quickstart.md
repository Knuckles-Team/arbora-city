# CITY-PERF — Quickstart

The shortest path that shows the performance work holding.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- perf`.
3. The scenario `e2e/perf.browser.ts::fly_across_the_island_within_budget` flies across the island at seed 42.
4. The scenario `e2e/perf.browser.ts::capture_a_frame_and_churn_without_leaks` captures one frame and runs the churn suite.
5. On the GPU runner, `e2e/perf.browser.ts::pass_budgets_on_gpu` checks every pass against its budget.
6. The scenario `e2e/perf.browser.ts::upstream_budgets_hold_per_profile` checks the engine budgets on `laptop` and `phone`.
7. The scenario `e2e/perf.browser.ts::skinned_animation_trigger` measures the deferred animation trigger.

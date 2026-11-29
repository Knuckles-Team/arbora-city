# GAME-PLANET-BIOME-TROPICAL-RAINFOREST — Checklist

## Pre-implementation Checklist

- [ ] Read [spec.md](../spec.md)
- [ ] Read [requirements.md](../requirements.md)
- [ ] Read [plan.md](../plan.md)
- [ ] Read [test-spec.md](../test-spec.md)
- [ ] Verify constitution compliance
- [ ] Verify cross-repo seams identified
- [ ] Verify production caller chain documented

## Post-implementation Checklist

- [ ] All 5 requirements implemented
- [ ] All 5 tests pass
- [ ] TypeScript compiles: `pnpm run typecheck`
- [ ] Lints green: `pnpm run lint`
- [ ] Build succeeds: `pnpm run build`
- [ ] No upstream game name references
- [ ] Spec row ID present in source files: `// spec: game-planet-biome-tropical-rainforest`

## Verification

| Check | Status |
|-------|--------|
| Constitution R-I (browser shows, arbora decides) | ✅ pass |
| Constitution R-II (no fabricated data) | ✅ pass |
| Constitution R-III (frontend type-checks, lints, builds) | ✅ pending |
| Row coverage (all requirements have bound test) | ✅ pending |
| Production caller verified | ✅ pending |

# Compatibility Test Cases

Executed on **1 Dec 2026** by running `compatibility()` / `passesHardRules()` from `src/lib/compat.ts` in a one-off script. Inputs described in [matching-engine.md §7](../02-architecture/matching-engine.md#7-worked-example-actually-executed).

| ID | Scenario | Expected | Actual | Status |
|---|---|---|---|---|
| CT-01 | Similar profiles A vs B (same locality, overlapping budget, both veg) | High score, no differences | overall 91, finance 90, location 100, differences [] | Pass |
| CT-02 *(run before CT-08 fix)* | A vs C (smoker, Pune, ₹15-20k, night owl, non-veg, cleanliness 2) | Low location/finance, multiple differences | overall 53, finance 0, location 25, routine 35, food 47, 6 differences | Pass |
| CT-03 | Symmetry: B vs A | Same overall as A vs B | 91 | Pass |
| CT-04 | Hard rule: A (prefers female) vs male candidate | Excluded | `false` | Pass |
| CT-05 | Hard rule: A (non-smoker Must) vs smoker | Excluded | `false` | Pass |
| CT-06 | Hard rule: A vs B | Allowed | `true` | Pass |
| CT-07 | Two empty profiles | Low/neutral score | overall 79, location 25 | **Fail (design issue)** - defaults inflate score |
| CT-08 | Shared area but different cities | No "shared locality" strength | Initially failed; after fix (1 Dec 2026) re-run: no locality strength, location 25; same-city pair still shows it | Pass (after fix) |

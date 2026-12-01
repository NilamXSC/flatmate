# Matching Engine

> **Implemented algorithm: deterministic, rules-based scoring.** No machine learning is used. Source: `apps/flatmate/src/lib/compat.ts` (pure functions, no I/O).

Diagram: [../11-diagrams/matching-flow.mmd](../11-diagrams/matching-flow.mmd)

## 1. Pipeline
| Stage | Where | What happens |
|---|---|---|
| Candidate retrieval | `listDiscover` | Up to 2000 profiles with `discoverable = true` are loaded |
| Exclusion | `listDiscover` | Removes self, unpublished, already-swiped, blocked (either direction) |
| Hard requirement filtering | `passesHardRules(me, other)` | Mandatory rules checked **both ways** |
| User filters | `listDiscover` | City, locality, budget, gender, age, occupation, move-in, etc. |
| Compatibility calculation | `compatibility(me, other)` | 8 dimension scores → weighted overall |
| Minimum score | `minScore` filter | Optional |
| Ranking | sort | `compatibility` (default), `budget` (ascending min budget), `recent` (last active) |
| Explanation | `strengths[]`, `differences[]` | Plain-language bullets |
| Paging | 20 per page | `nextOffset` |

## 2. Dimensions and weights (verified against code)
| Dimension | Key | Weight |
|---|---|---|
| Cleanliness & chores | `chores` | 20% |
| Daily routine (sleep) | `routine` | 15% |
| Social lifestyle | `social` | 15% |
| Financial (budget) | `finance` | 15% |
| Location | `location` | 15% |
| Accommodation | `accommodation` | 10% |
| Food habits | `food` | 5% |
| Personal boundaries | `boundaries` | 5% |

**Overall** = round( Σ (dimension × weight) / 100 ), clamped to 0-100.

Helper: `scale(a, b) = max(0, 100 − 22 × |a − b|)` for 1-5 scales (missing values default to 3).

## 3. Dimension formulas
- **Chores** = mean of `scale(cleanliness)`, `scale(choreSharing)`, `min(choreSharingA, choreSharingB) × 20`; +6 if both picked the same `choreSplit`, −4 if different.
- **Routine** by sleep schedule distance on [Early bird, Flexible, Night owl]: 0 → 100, 1 → 75, 2 → 35; minus `4 × |irregularA − irregularB|` when both answered "irregular hours".
- **Social** = mean(`scale(guests)`, `scale(noiseTolerance)`) − 8 × habit gap, where smoking/drinking levels are Never=0, Outside only/Socially=1, Yes/Regularly=2.
- **Finance (budget overlap)**: `lo = max(minA, minB)`, `hi = min(maxA, maxB)`, `span = min(rangeA, rangeB)` (≥1).
  - Overlap (`hi ≥ lo`): `70 + 30 × min(1, (hi − lo)/span)`
  - Gap: `70 − ((lo − hi)/span) × 50` (clamped at 0)
- **Location**: different city → 25; same city and a shared area/preferred locality → 100 (a shared locality only counts within the same city); same city otherwise → 80.
- **Accommodation**: base 70; one "Have a flat" + one "Looking for a flat" → 100; both "Have a flat" → 40; move-in dates >60 days apart −25, >30 days −10; different room type −10.
- **Food**: same diet 100; veg/vegan vs non-veg 55; otherwise 80; −8 if cooking frequency differs; −10 if shared-cooking answers differ.
- **Boundaries** = mean(`scale(privacy)`, `scale(quietTime)`) − 10 if "share belongings" answers differ.

## 4. Hard rules (bidirectional)
`passesHardRules(me, other) = satisfies(me, other) && satisfies(other, me)`. A chooser rejects a candidate when:
| Rule | Condition |
|---|---|
| Gender preference | chooser's `preferredGender` ≠ Any and ≠ candidate gender |
| Age range | candidate age outside `prefAgeMin`..`prefAgeMax` |
| Non-smoker "Must" | candidate smoking ≠ Never |
| No pets "Must" | candidate "Have pets" |
| Limited guests "Must" | candidate guests ≥ 4 |
| Quiet "Must" | candidate noise ≥ 5 **and** guests ≥ 4 |
| Clean "Must" | candidate cleanliness ≤ 2 |
| Shared cooking "Must" | candidate explicitly does not share cooking |

"Prefer" answers do not exclude; they are not currently weighted either (see [known-issues](../08-testing/known-issues.md)). Hard rules are also applied to the dashboard's top picks and to demo seeding.

## 5. Confidence
`confidence = 55 + 45 × average fraction of 8 optional detail keys answered by both people` (wakeTime, choreSplit, localities, roomType, sharedCooking, quietTime, commonCleaning, parties). Range 55-100. It is displayed, not used for ranking.

## 6. Missing data
Missing 1-5 answers default to 3, sleep to Flexible, smoking/drinking to Never; JSON details that fail validation parse to `{}`. Consequence: two near-empty profiles score fairly high (≈79). Documented as a known issue.

## 7. Worked example (actually executed)
The following inputs were run through `compatibility()` on 1 Dec 2026 via a one-off script.

Person A: female, prefers female, Guwahati / Zoo Road, ₹6,000-9,000, looking for a flat, cleanliness 4, early bird, vegetarian, never smokes, guests 2, noise 2, privacy 4, chores 4, non-smoker = Must.
Person B: female, Guwahati / Zoo Road, ₹7,000-10,000, has a flat, cleanliness 4, flexible, vegetarian, drinks socially, guests 2, noise 3.

```json
{ "overall": 91, "chores": 99, "routine": 75, "social": 81, "finance": 90,
  "location": 100, "accommodation": 100, "food": 92, "boundaries": 100,
  "confidence": 66,
  "strengths": ["similar cleanliness and chore expectations", "overlapping budgets",
                "a shared preferred locality", "a preference for a peaceful home"],
  "differences": [] }
```
Budget: lo = 7000, hi = 9000, span = 3000 → 70 + 30 × (2000/3000) = **90**. Reversing the order (B vs A) also gave **91** - the numeric score is symmetric by construction; only the wording of differences is perspective-based.

Hard-filter examples (executed): A vs B → passes; A vs a smoker in Pune → **fails** (A's non-smoker Must); A vs a male candidate → **fails** (A prefers female).

## 8. Planned ML enhancements (not implemented)
Learning weights from match/chat outcomes, collaborative filtering, and embedding similarity on free-text answers are **future work** only.

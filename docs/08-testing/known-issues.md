# Known Issues

| # | Issue | Impact | Source |
|---|---|---|---|
| 1 | Missing answers default to neutral values, so sparse profiles score ≈79 | Inflated scores for incomplete profiles | `compat.ts` defaults (CT-07) |
| 2 | ~~"Shared preferred locality" strength could appear when cities differ~~ | **Fixed 1 Dec 2026** - shared locality now requires the same city | `compat.ts` (CT-08) |
| 3 | "Prefer" requirements neither exclude nor affect score | Preference ignored | `passesHardRules` only handles "Must" |
| 4 | Discovery loads ≤2000 profiles and filters in memory | Won't scale beyond a few thousand profiles | `listDiscover` |
| 5 | Username uniqueness is app-level only | Rare race condition | `usernameTaken` |
| 6 | Polling-based chat (2 s) | Extra requests; not true realtime | `queries.ts` |
| 7 | No rate limiting | Spam possible | - |
| 8 | Phone verification has no OTP | Number not proven | `submitVerification` |
| 9 | Notification toggles have no effect yet | Expectation mismatch | Settings |
| 10 | Profile deletion keeps login account and reports | Partial erasure | `deleteMyProfile` |
| 11 | Responsive layouts not formally tested on all devices | Unknown device bugs | [responsive-test-cases](responsive-test-cases.md) |

Type-check result: see [CHANGELOG](../CHANGELOG.md) documentation entry.

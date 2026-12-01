# Functional Requirements

Status legend: ✅ Implemented · 🟡 Partial · ⏳ Planned

| ID | Requirement | Status | Implementation |
|---|---|---|---|
| FR-01 | Users sign in with email and a one-time code | ✅ | Zite Auth (platform) |
| FR-02 | Signed-out users are redirected to sign in for app pages | ✅ | `src/routes/_app.tsx` |
| FR-03 | Users without a profile are sent to onboarding | ✅ | `_app.tsx` beforeLoad |
| FR-04 | Username 4-20 chars `[a-z0-9_]`, unique, reserved words blocked | ✅ | `details.ts`, `checkUsername`, `saveProfile` |
| FR-05 | User must be 18+ (from date of birth) | ✅ | `profileSchema` |
| FR-06 | Save draft and publish profile; terms acceptance on first save | ✅ | `saveProfile` |
| FR-07 | Edit profile later | ✅ | `/profile` |
| FR-08 | Discover profiles ranked by compatibility | ✅ | `listDiscover` |
| FR-09 | Filter by city, locality, budget, gender, age, occupation, move-in, accommodation, room type, habits, min score | ✅ | `discoverFilters` |
| FR-10 | Save default discovery filters | ✅ | `settingsJson.savedFilters` |
| FR-11 | Like, pass, undo last pass | ✅ | `swipe`, `undoPass` |
| FR-12 | Mutual like creates a match | ✅ | `swipeGraph` |
| FR-13 | See who liked me | ✅ | `listLikedMe` |
| FR-14 | Chat only with matches; read receipts; typing (demo) | ✅ | `messages.functions.ts` |
| FR-15 | Unmatch, block, unblock, report | ✅ | `matches.functions.ts` |
| FR-16 | Privacy settings (photo, age, last seen, badges) | ✅ | `updateSettings`, `toView` |
| FR-17 | Submit verification evidence with consent | ✅ | `submitVerification` |
| FR-18 | Withdraw verification, hide badge | ✅ | `withdrawVerification`, `setVerificationVisibility` |
| FR-19 | Delete own profile data | ✅ | `deleteMyProfile` |
| FR-20 | Support/problem report | ✅ | `reportProblem` → Reports table |
| FR-21 | Email/push notifications for matches & messages | ⏳ | Preferences stored; no sender |
| FR-22 | Admin moderation dashboard | ⏳ | Database UI used instead |

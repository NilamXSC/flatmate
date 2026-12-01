# Changelog

Derived from the repository's git history (4 commits) and the work recorded in this project. Versions are informal milestones, not tagged releases.

## [Final check] - 2026-12-01
### Fixed
- Compatibility explanation no longer claims a "shared preferred locality" for people in different cities (`compat.ts`).
### Changed
- Removed local dev-server cache files (`apps/flatmate/.wrangler/state`) created during RUNBUILD verification.
### Verified
- `npm run typecheck` passes; no failed server-function runs in the last 24 h of logs.

## [RUNBUILD] - 2026-12-01
### Documentation
- Added `docs/RUNBUILD/` (17 guides + index). Verified `npm run dev` (HTTP 200 on port 5173), `npm run build` and `npm run typecheck` in the sandbox.

## [Docs] - 2026-12-01
### Documentation
- Added the `/docs` documentation repository (overview, architecture, database, API, features, security, development, testing, deployment, academic report, Mermaid diagrams) and a root `README.md`.
- Added `docs/07-development/accounts-and-credentials.md` (account audit).
- Executed `npm run typecheck` in `apps/flatmate`: **All apps pass** (route tree, tsgo, loaders).
- Executed compatibility engine checks (see `08-testing/compatibility-test-cases.md`).
- No application code was changed.

## [V2] - "Flatmate V2 - complete product refinement"
### Added
- 7-step onboarding with drafts, review & publish, terms acceptance.
- Unique usernames with reserved-word rules and live availability check; date of birth with 18+ check.
- Extended questionnaire (`details` JSON) and settings (`settingsJson`).
- Eight-dimension weighted compatibility engine with strengths, differences and confidence; bidirectional hard rules.
- Discover filter sheet, sorting modes, saved default filters, undo pass.
- Verifications table and Trust & Verification centre (manual review, masked references, consent).
- Privacy settings (photo, age, last seen, badges), blocked list, support reports.
- Swipe fly-off animation, haptics, match celebration.
- Demo conversations with realistic past timestamps; Guwahati demo profiles.
### Fixed
- Chat scroll-to-bottom effect that could crash the chat screen.
- Duplicate demo profile photos.
- Demo seeding made idempotent.

## [V1] - Initial MVP
### Added
- Landing page and signed-in app shell.
- Profiles, Swipes, Messages and Reports tables.
- Habit-based compatibility scoring, swipe matching, matches list, chat, settings, block/report.
### Fixed
- Type errors in the message error component and profile age typing.

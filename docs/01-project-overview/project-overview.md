# Project Overview

| Item | Value |
|---|---|
| Project name | **Flatmate** |
| Academic title | *An Intelligent Flatmate Matching and Lifestyle Compatibility Recommendation Platform Using Modern Web Technologies* |
| Tagline | Find a flatmate you'll actually get along with. |
| Type | Full-stack web application (responsive, mobile-first) |
| Region focus | India (INR budgets, Indian cities, Indian mobile numbers and document types) |
| Status | Working MVP / prototype - not yet published to a public URL |

## Background
Students, young professionals and people relocating to Indian cities usually find flatmates through WhatsApp groups, brokers, social media posts and listing sites. Those channels filter mainly by **location and rent**. Day-to-day friction between flatmates, however, usually comes from **lifestyle**: routines, cleanliness, guests, food habits, smoking/alcohol, money and chores.

## Proposed solution
Flatmate matches people on lifestyle compatibility first. Each member completes a structured 7-step profile; a transparent, rules-based engine ([matching-engine.md](../02-architecture/matching-engine.md)) computes a 0-100 score across eight weighted dimensions, removes candidates that break mandatory preferences, and explains strengths and differences in plain language. People who like each other become a match and can chat.

## Key features (implemented)
| Feature | Status | Document |
|---|---|---|
| Email one-time-code sign-in | Implemented (platform) | [registration-and-login](../05-features/registration-and-login.md) |
| Unique username, 7-step onboarding, drafts | Implemented | [onboarding-and-profiles](../05-features/onboarding-and-profiles.md) |
| Rules-based compatibility scoring with explanations | Implemented | [compatibility-scoring](../05-features/compatibility-scoring.md) |
| Discovery with filters, sorting, swipe, undo pass | Implemented | [discovery-and-swiping](../05-features/discovery-and-swiping.md) |
| Likes received, mutual matches, unmatch | Implemented | [likes-and-mutual-matches](../05-features/likes-and-mutual-matches.md) |
| Chat with typing indicator and read receipts (polling) | Implemented | [messaging-and-notifications](../05-features/messaging-and-notifications.md) |
| Trust & verification centre with manual review | Implemented (manual, no external provider) | [trust-and-verification](../05-features/trust-and-verification.md) |
| Privacy settings, block, report, delete profile | Implemented | [privacy-and-settings](../05-features/privacy-and-settings.md) |
| Push / email notifications | **Planned** (preferences stored only) | |
| Machine-learning recommendations | **Future enhancement** | [future-scope](../10-project-report/future-scope.md) |

## Target audience
- College and postgraduate students moving for study.
- Early-career professionals relocating for work.
- Existing tenants looking to fill a room ("Have a flat") and seekers ("Looking for a flat").

## Expected outcomes
- Fewer mismatched flat-shares through explicit lifestyle comparison.
- Safer first contact (match-gated chat, blocking, reporting, optional verification).
- A documented, testable algorithm suitable for academic evaluation.

## Current development status
The application compiles (`npm run typecheck`), runs in the Zite preview, and contains 28 clearly labelled demo profiles. It has **not** been published, has no automated test suite, and has not undergone a user study. See [known-issues](../08-testing/known-issues.md).

Related: [problem statement](problem-statement.md) · [objectives and scope](objectives-and-scope.md)

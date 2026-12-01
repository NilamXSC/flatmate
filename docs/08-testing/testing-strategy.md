# Testing Strategy

## Current state (honest)
| Level | Status |
|---|---|
| Static type checking (`npm run typecheck`) | **Executed** - see [known-issues](known-issues.md) for the latest result |
| Unit tests (automated) | None exist |
| Algorithm checks | Ad-hoc scripts run against `compat.ts` (results in [compatibility-test-cases](compatibility-test-cases.md)) |
| Integration / E2E tests | None |
| Manual UI testing | Partially done during development; not recorded per case |
| Performance / load testing | Not done |
| User acceptance / survey | Not done |

## Recommended approach (future)
- Unit tests for `compat.ts` with Vitest (pure functions, easy to test).
- Server-function tests with a test workspace.
- E2E with Playwright at 375, 768, 1024, 1440 and 1920 px.

Test cases: [test-cases](test-cases.md) · [compatibility](compatibility-test-cases.md) · [responsive](responsive-test-cases.md)

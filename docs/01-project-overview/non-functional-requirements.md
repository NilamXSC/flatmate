# Non-Functional Requirements

| Category | Requirement | Current state |
|---|---|---|
| Usability | Mobile-first, accessible controls, clear copy | Implemented; bottom nav on phones, labelled icons, focus rings |
| Responsiveness | Works from ~360 px phones to large monitors | Implemented with Tailwind breakpoints ([responsive-design](../05-features/responsive-design.md)) - not formally tested on all devices |
| Performance | Pages load data once and cache via TanStack Query | Implemented; discovery filters in memory over ≤2000 profiles (scalability limit) |
| Security | Server-side authorisation on every function | Implemented ([security-overview](../06-security/security-overview.md)) |
| Privacy | Data minimisation for documents | Only masked last 4 digits of references stored |
| Reliability | Idempotent writes for swipes and demo seeding | Swipe upsert on deterministic key; seed guard |
| Maintainability | Typed code (TypeScript, zod), pure algorithm module | `compat.ts` has no I/O |
| Scalability | Hundreds of active users | Adequate for MVP; see [limitations](../10-project-report/limitations.md) |
| Availability | Hosted on Cloudflare Workers via Zite | Depends on platform; no SLA documented |

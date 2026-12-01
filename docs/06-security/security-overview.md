# Security Overview

| Area | Implementation | Status |
|---|---|---|
| Password hashing | Not applicable - passwordless email codes (Zite Auth) | N/A |
| Authentication | Zite Auth email code; platform session cookie | Implemented (platform) |
| Session management | Platform-managed | Implemented (platform) |
| Authorisation | `signedInFn` on every function; caller profile from `context.user.id` | Implemented |
| Input validation | zod schemas on every function input | Implemented |
| Database security | Access only through server code; no client DB access | Implemented |
| Private messages | `assertMatched` on read and send | Implemented |
| File uploads | Zite upload service; URLs stored | Implemented - see residual risks |
| Identity documents | Masked references, consent, manual review | Implemented |
| Account deletion | Profile data deleted; login account and reports retained | Partial |
| Blocking & reporting | Block hides both ways; report stored | Implemented |
| Rate limiting | None at app level | **Not implemented** |
| Secrets | None used; would go in Zite Secrets (`process.env.ZITE_*`) | N/A |

Related: [authentication-and-authorization](authentication-and-authorization.md) · [data-privacy](data-privacy.md) · [document-handling](document-handling.md) · [threat-model](threat-model.md)

No compliance certification (e.g. DPDP Act 2023, ISO 27001) is claimed.

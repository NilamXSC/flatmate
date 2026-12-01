# Implementation

| Concern | Implementation summary | Details |
|---|---|---|
| Stack | React 19, TanStack Start/Router/Query, Tailwind, zod, zitejs | [technology-stack](../07-development/technology-stack.md) |
| Backend | 24 server functions across 6 modules | [api-overview](../04-api/api-overview.md) |
| Algorithm | `compat.ts` - pure TypeScript | [matching-engine](../02-architecture/matching-engine.md) |
| Data | 5 tables + JSON detail fields | [data-dictionary](../03-database/data-dictionary.md) |
| Realtime | Polling | [realtime-communication](../02-architecture/realtime-communication.md) |
| Security | Server-side authorisation, validation, masking | [security-overview](../06-security/security-overview.md) |
| UI | Responsive shell with bottom nav / rail / sidebar | [responsive-design](../05-features/responsive-design.md) |

Representative code - budget overlap in `compat.ts`:
```ts
const lo = Math.max(a.budgetMin ?? 0, b.budgetMin ?? 0), hi = Math.min(a.budgetMax ?? 0, b.budgetMax ?? 0);
const span = Math.max(1, Math.min((a.budgetMax ?? 1) - (a.budgetMin ?? 0), (b.budgetMax ?? 1) - (b.budgetMin ?? 0)));
const finance = clamp(hi >= lo ? 70 + 30 * Math.min(1, (hi - lo) / span) : 70 - ((lo - hi) / span) * 50);
```

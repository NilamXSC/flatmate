# System Architecture

Diagram source: [../11-diagrams/system-architecture.mmd](../11-diagrams/system-architecture.mmd)

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| W[Cloudflare Worker<br/>TanStack Start]
  W --> A[Zite Auth]
  W --> DB[(Zite Database)]
  U -->|useUpload| S[Zite file storage]
  W --> C[compat.ts engine]
  R[Reviewer] -->|Database UI| DB
```

## Actual stack vs. a typical MERN proposal
Flatmate is **not** a MERN application. It is built on the Zite platform:

| Layer | MERN (commonly proposed) | Flatmate (actual) |
|---|---|---|
| Frontend | React SPA | React 19 with **TanStack Start** (SSR + client hydration) and TanStack Router file routes |
| Backend | Express REST API | **TanStack Start server functions** (typed RPC) running on **Cloudflare Workers** |
| Database | MongoDB | **Zite Database** (managed relational tables accessed via the typed `zitejs/db` SDK) |
| Auth | JWT + bcrypt | **Zite Auth** - passwordless email code, platform session cookie |
| Storage | Multer / S3 | Zite upload service (`useUpload`) |

## Components
| Component | Responsibility | Location |
|---|---|---|
| Landing page | Public marketing page | `src/routes/index.tsx`, `src/components/landing/` |
| App shell | Navigation (sidebar / bottom bar), header | `src/components/AppShell.tsx` |
| Pages | Dashboard, discover, matches, messages, profile, settings, verification, person | `src/routes/_app/` |
| Server functions | Data access + authorisation | `src/lib/*.functions.ts` |
| Server helpers | Profile views, swipe graph, badges | `src/lib/flatmate.server.ts` |
| Matching engine | Pure scoring + hard rules | `src/lib/compat.ts` |
| Demo simulator | Seeds matches/chats for new members | `src/lib/demo.server.ts` |
| Schemas | zod schemas for details and settings JSON | `src/lib/details.ts` |

## External services
None beyond the Zite platform. No SMS, identity, maps, payment or email-sending integrations are connected (root `zite.config.json` lists no integrations).

See also: [frontend](frontend-architecture.md) · [backend](backend-architecture.md) · [database](database-architecture.md) · [auth](authentication-flow.md) · [matching](matching-engine.md) · [realtime](realtime-communication.md)

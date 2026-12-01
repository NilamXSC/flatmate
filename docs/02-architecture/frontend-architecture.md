# Frontend Architecture

- **Framework:** React 19 + TanStack Start, file-based routing in `apps/flatmate/src/routes/`.
- **Data:** TanStack Query. Query definitions in `src/lib/queries.ts`; loaders prefetch, components use `useSuspenseQuery`/`useQuery`; writes use `useMutation` and invalidate `['profiles', ...]` keys.
- **UI kit:** shadcn/ui primitives (`@project/components/ui/*`), Tailwind CSS 3, lucide-react icons, framer-motion animations, sonner toasts.
- **Signed-in pages** sit under the `_app` layout with `ssr: 'data-only'` (data loaded on server, rendered in browser).

## Route map
| URL | File | Purpose |
|---|---|---|
| `/` | `routes/index.tsx` | Landing page |
| `/onboarding` | `_app/onboarding.tsx` | 7-step profile creation |
| `/dashboard` | `_app/dashboard.tsx` | Summary, checklist, top picks |
| `/discover` | `_app/discover.tsx` | Swipe deck + filters |
| `/matches` | `_app/matches.tsx` | Matches and "liked you" |
| `/messages`, `/messages/$id` | `_app/messages*.tsx` | Conversation list + thread |
| `/people/$id` | `_app/people/$id.tsx` | Full profile + compatibility report |
| `/profile` | `_app/profile.tsx` | My profile / edit |
| `/settings` | `_app/settings.tsx` | Settings centre |
| `/verification` | `_app/verification.tsx` | Trust & verification |

Login, registration and sign-out screens are served by the Zite platform, not by app routes.

## Polling intervals (from code)
| Query | Interval |
|---|---|
| Thread (`getThread`) | 2 s |
| Matches list | 5 s |
| Dashboard badge (AppShell) | 10 s |

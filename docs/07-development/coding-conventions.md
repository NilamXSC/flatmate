# Coding Conventions

- TypeScript everywhere; zod for every server-function input.
- Server functions: `signedInFn({ method, description }).validator(...).handler(...)`, one exported const each, in `*.functions.ts`.
- Server-only helpers in `*.server.ts`; never imported by components.
- Never trust ids from the client for ownership - always `requireMe(context.user.id)`.
- Map records to view objects (`toView`/`toCard`) before returning.
- Query keys start with the table name (`['profiles', ...]`); mutations invalidate by prefix.
- Styling with semantic Tailwind tokens (`bg-primary`, `text-muted-foreground`), theme in `index.css`.
- Keep algorithm code pure (`compat.ts`) so it can be tested in isolation.

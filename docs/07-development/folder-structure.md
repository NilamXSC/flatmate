# Folder Structure

```text
.
├── README.md
├── docs/                         # This documentation
├── package.json                  # npm workspaces + typecheck script
├── zite.config.json              # Workspace config
├── .zite/db.ts                   # Generated database SDK (do not edit)
├── packages/components/          # Shared shadcn/ui components
└── apps/flatmate/
    ├── OVERVIEW.md
    ├── zite.config.json
    ├── tailwind.config.ts
    └── src/
        ├── index.css             # Theme variables
        ├── router.tsx
        ├── routes/
        │   ├── __root.tsx
        │   ├── index.tsx         # Landing
        │   ├── _app.tsx          # Auth guard + shell
        │   └── _app/             # dashboard, discover, matches, messages, people, profile, settings, verification, onboarding
        ├── components/           # AppShell, SwipeCard, Compat, DiscoverFilters, ProfileDetail, SafetyMenu, MatchCelebration, form/, landing/, verification/
        └── lib/
            ├── compat.ts         # Matching engine (pure)
            ├── details.ts        # zod schemas, username rules
            ├── types.ts
            ├── queries.ts        # TanStack Query options
            ├── flatmate.server.ts
            ├── demo.server.ts
            └── *.functions.ts    # Server functions
```

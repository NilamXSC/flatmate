# 03 · Environment Configuration

Flatmate's own code reads **no custom environment variables** (`grep process.env apps/flatmate/src` finds nothing). The only env file is `.env.local`, which the **Zite platform generates** so the dev server can talk to your workspace.

| File | Location | Committed? | Created by |
|---|---|---|---|
| `.env.local` | project root **and** `apps/flatmate/` | No (in `.gitignore`) | Zite platform / sandbox |
| `.env` | - | Not used | - |
| `.env.example` | - | **Not present** | - |

## Variables found in `.env.local` (values intentionally not shown)
| Variable | Purpose | Exposed to browser? |
|---|---|---|
| `VITE_APP_RUNTIME_URL` | URL of the Zite runtime the app connects to | Yes - `VITE_` prefix means Vite exposes it to client code; it is not a secret key |
| `ZITE_BASE_ID` | Identifies the workspace's database | Server-side |

Template (placeholders only):
```dotenv
VITE_APP_RUNTIME_URL=<provided-by-zite>
ZITE_BASE_ID=<provided-by-zite>
```

## Secrets
None are used. If a future integration needs one, add it in **Zite → Settings → Secrets**; server code would read `process.env.ZITE_<NAME>`. Never commit secrets.

## Production
The platform injects production configuration on publish (e.g. `ZITE_APP_URL`). You don't create a production `.env`.

## Troubleshooting
- Dev server starts but data/sign-in fails on a local machine → `.env.local` is missing or the machine isn't connected to the workspace. **Running fully outside the Zite environment was not verified.**

Previous: [02](02-project-setup.md) · Next: [04](04-installation-commands.md)

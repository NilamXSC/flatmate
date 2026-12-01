# 06 · Running the Backend

Flatmate has **no separate backend server** (no Express, no `npm start`). The backend is:

| Part | Where it runs |
|---|---|
| Server functions (`apps/flatmate/src/lib/*.functions.ts`) | Inside the same Vite dev server locally; Cloudflare Worker in production |
| Database | Zite Database (managed, remote) |
| Authentication | Zite Auth (managed, remote) |

## Start
Same as the frontend:
```bash
cd apps/flatmate
npm run dev
```
The backend is "running" when pages load data (e.g. the dashboard shows matches).

| Command | Status |
|---|---|
| `npm start` | Not configured |
| Separate backend port | Not applicable - same URL as the frontend |

## Testing backend functions
- Server functions are called by pages, not by fixed REST URLs - see [../04-api/api-overview.md](../04-api/api-overview.md).
- In the Zite editor: Logic tab → choose a function → **History** → **Test run** (choose a "Run as user").
- Inspect calls in browser DevTools → Network (requests under `/_serverFn/…`).

Previous: [05](05-running-the-frontend.md) · Next: [07](07-running-fullstack.md)

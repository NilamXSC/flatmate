# 14 · Deployment

**Configured platform: Zite (Cloudflare Workers).** Nothing else is configured.

## Deploy with Zite
1. `npm run typecheck` passes.
2. Zite editor → **Publish**.
3. Platform runs the build, deploys the Worker, serves it at the app URL (or a custom domain).
4. Verify: open the live URL, sign in, load the dashboard; check Logic → History for errors.

| Setting | Value |
|---|---|
| Build command | Run by platform (`vite build` with the zite plugin) |
| Start command | None (serverless Worker) |
| Output | `dist/client`, `dist/server` |
| Env vars | Injected by platform; secrets via Settings → Secrets |
| Database | Same Zite Database as preview |

Current state: **not published**.

## Other platforms
| Platform | Status |
|---|---|
| Vercel / Netlify / Render / Railway | **Not configured** - the app depends on Zite runtime services (auth, database), so a standalone deploy would not work without re-architecture |
| Supabase | Not used |
| Docker | Not configured |

Previous: [13](13-database-and-migrations.md) · Next: [15](15-common-errors-and-solutions.md)

# Environment Configuration

Flatmate currently uses **no custom environment variables or secrets**. `grep process.env apps/flatmate/src` returns no matches.

| Variable | Source | Used? |
|---|---|---|
| `ZITE_APP_URL` | Provided by platform | Not used by the app |
| Custom `ZITE_*` secrets | Zite Secrets (Settings → Secrets) | None defined |

There is therefore no `.env` or `.env.example` file. If a future integration needs a key, add it through Zite Secrets (never commit it) and document it here, e.g.:

```dotenv
# .env.example (template only - not currently required)
# ZITE_SMS_PROVIDER_API_KEY=
```

Configuration files:
| File | Content |
|---|---|
| `zite.config.json` (root) | Project name, runtime `start`; no integrations |
| `apps/flatmate/zite.config.json` | App id, `accessMode: external` |

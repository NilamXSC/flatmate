# Production Configuration

| Setting | Value | Where |
|---|---|---|
| Access mode | external | `apps/flatmate/zite.config.json` |
| Auth methods | Email code | App Login settings |
| Signup | Open | App Login settings |
| Integrations | None | root `zite.config.json` |
| Secrets | None | Settings → Secrets |

Before a real launch consider: restricting or monitoring signup, removing or flagging demo profiles (`isDemo`), adding rate limits, connecting an email provider for notifications, and a privacy policy reviewed by a qualified professional.

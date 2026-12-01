# Deployment Guide

Diagram: [../11-diagrams/deployment-architecture.mmd](../11-diagrams/deployment-architecture.mmd)

Flatmate is deployed by the **Zite platform** to Cloudflare Workers. There is no self-hosted deployment path documented or tested.

1. Ensure `npm run typecheck` passes in `apps/flatmate`.
2. In the Zite editor, click **Publish**. The platform runs the build (`vite build` with the zite plugin) and deploys the Worker.
3. The app is served at its Zite URL (`process.env.ZITE_APP_URL`), or a custom domain configured in app settings.
4. Access mode is **external** - the published app is publicly reachable; app pages still require sign-in.

Current state: **not published** (1 Dec 2026).

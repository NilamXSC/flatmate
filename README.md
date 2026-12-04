# Flatmate

*Find a flatmate you'll actually get along with.*

Flatmate is a responsive web app that matches people for shared housing in India on **lifestyle compatibility** - routines, cleanliness, chores, social habits, budget, location, accommodation, food and personal boundaries - rather than rent and location alone.

Academic title: *An Intelligent Flatmate Matching and Lifestyle Compatibility Recommendation Platform Using Modern Web Technologies.*

## Main features
- Passwordless email-code sign-in
- 7-step profile with unique usernames and drafts
- Explainable compatibility score (8 weighted dimensions, bidirectional hard rules)
- Discovery with filters, sorting and swipe deck
- Likes, mutual matches and match-only chat
- Privacy settings, block, report, profile deletion
- Trust & verification centre (manual review)

## Technology stack
React 19 · TanStack Start / Router / Query · TypeScript · Tailwind CSS · shadcn/ui · zod · Zite platform (database, auth, uploads) on Cloudflare Workers.

## Architecture
Browser → TanStack Start server functions (Cloudflare Worker) → Zite Database. Details: [docs/02-architecture/system-architecture.md](docs/02-architecture/system-architecture.md).

## Installation
```bash
npm install
cd apps/flatmate
npm run typecheck
```
The full app (auth, database, uploads) runs in the Zite editor preview. See [docs/07-development/installation-guide.md](docs/07-development/installation-guide.md).

Step-by-step run, build and deploy manual: [docs/RUNBUILD/README.md](docs/RUNBUILD/README.md).

## Demo environment
The database contains 28 fictional demo profiles. Sign in with your own email, publish a profile, and demo matches and conversations are created for you. There are no shared passwords or admin logins - see [docs/07-development/accounts-and-credentials.md](docs/07-development/accounts-and-credentials.md).

## Screenshots
No screenshots are committed to the repository yet.

## Documentation
Full documentation: **[docs/README.md](docs/README.md)**

## Development status
Working prototype, type check passing, not yet published. No automated test suite or user study yet - see [known issues](docs/08-testing/known-issues.md).

## Contributors
- *Nilam Sanjib Chakraborty - Fullstack and Security Dev*
- *Harshit Badan Goswami - Design and Frontend*
- *Project guide: Dr. Manjula Kalita (Assistant Professor)*

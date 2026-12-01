# Flatmate Documentation

**An Intelligent Flatmate Matching and Lifestyle Compatibility Recommendation Platform Using Modern Web Technologies**

*Find a flatmate you'll actually get along with.*

Flatmate matches people for shared housing in India by lifestyle compatibility - routines, cleanliness, social habits, budget, location, accommodation, food and boundaries - not just rent and location.

> Status legend used throughout: **Implemented**, **Partial**, **Planned**, **Future enhancement**, **Not applicable**.

## Quick links
- [Project overview](01-project-overview/project-overview.md)
- [System architecture](02-architecture/system-architecture.md)
- [Matching engine](02-architecture/matching-engine.md)
- [API overview](04-api/api-overview.md)
- [Installation guide](07-development/installation-guide.md)
- [Accounts, demo users & admin credentials](07-development/accounts-and-credentials.md)
- [Known issues](08-testing/known-issues.md)
- [RUNBUILD - run & build manual](RUNBUILD/README.md)
- [Changelog](CHANGELOG.md)

## Architecture overview
React 19 + TanStack Start pages and **server functions** running on Cloudflare Workers via the Zite platform, a managed **Zite Database** (5 tables), and **Zite Auth** passwordless email-code sign-in. Not a MERN stack - see [system-architecture](02-architecture/system-architecture.md).

```mermaid
flowchart LR
  B[Browser] --> W[Worker: TanStack Start] --> D[(Zite Database)]
  W --> A[Zite Auth]
  W --> C[compat.ts]
```

## Technology stack
TypeScript, React 19, TanStack Start/Router/Query, Vite 8, Tailwind CSS 3, shadcn/ui, framer-motion, zod 4, zitejs 0.10.36 - [details](07-development/technology-stack.md).

## Local setup
```bash
npm install
cd apps/flatmate && npm run typecheck
```
Full steps: [installation-guide](07-development/installation-guide.md).

## Main features
Email-code sign-in · 7-step profile · compatibility scores with explanations · discovery with filters · likes and mutual matches · match-only chat · privacy settings · block/report · manual-review verification centre. See [5. Features](#5-features).

## Database overview
Profiles, Swipes (Like/Pass/Block), Messages, Reports, Verifications - [schema](03-database/database-schema.md).

## Matching algorithm overview
Rules-based: bidirectional hard rules → 8 weighted dimensions (20/15/15/15/15/10/5/5) → ranked, explained results. No ML - [matching-engine](02-architecture/matching-engine.md).

## Security overview
Server-side authorisation on every function, zod validation, masked document references, match-gated messaging; no rate limiting yet - [security-overview](06-security/security-overview.md).

## Testing overview
Type check passes; compatibility engine checks executed; other test cases defined but not executed - [testing-strategy](08-testing/testing-strategy.md).

## Deployment overview
Published through the Zite editor to Cloudflare Workers; currently unpublished - [deployment-guide](09-deployment/deployment-guide.md).

## Current status
Working prototype with 28 demo profiles; no automated tests or user study yet.

## Table of contents
### 1. Project overview
- [Project overview](01-project-overview/project-overview.md) · [Problem statement](01-project-overview/problem-statement.md) · [Objectives & scope](01-project-overview/objectives-and-scope.md) · [Functional requirements](01-project-overview/functional-requirements.md) · [Non-functional requirements](01-project-overview/non-functional-requirements.md)
### 2. Architecture
- [System](02-architecture/system-architecture.md) · [Frontend](02-architecture/frontend-architecture.md) · [Backend](02-architecture/backend-architecture.md) · [Database](02-architecture/database-architecture.md) · [Authentication flow](02-architecture/authentication-flow.md) · [Matching engine](02-architecture/matching-engine.md) · [Realtime communication](02-architecture/realtime-communication.md)
### 3. Database
- [Schema](03-database/database-schema.md) · [ER diagram](03-database/entity-relationship-diagram.md) · [Data dictionary](03-database/data-dictionary.md) · [Indexes & constraints](03-database/indexes-and-constraints.md)
### 4. API
- [Overview](04-api/api-overview.md) · [Authentication](04-api/authentication-api.md) · [Profile](04-api/profile-api.md) · [Discovery & matching](04-api/discovery-and-matching-api.md) · [Messaging](04-api/messaging-api.md) · [Settings & verification](04-api/settings-and-verification-api.md) · [Error codes](04-api/error-codes.md)
### 5. Features
- [Registration & login](05-features/registration-and-login.md) · [Onboarding & profiles](05-features/onboarding-and-profiles.md) · [Lifestyle questionnaire](05-features/lifestyle-questionnaire.md) · [Compatibility scoring](05-features/compatibility-scoring.md) · [Discovery & swiping](05-features/discovery-and-swiping.md) · [Likes & mutual matches](05-features/likes-and-mutual-matches.md) · [Messaging & notifications](05-features/messaging-and-notifications.md) · [Trust & verification](05-features/trust-and-verification.md) · [Privacy & settings](05-features/privacy-and-settings.md) · [Responsive design](05-features/responsive-design.md)
### 6. Security
- [Overview](06-security/security-overview.md) · [AuthN & AuthZ](06-security/authentication-and-authorization.md) · [Data privacy](06-security/data-privacy.md) · [Document handling](06-security/document-handling.md) · [Threat model](06-security/threat-model.md)
### 7. Development
- [Technology stack](07-development/technology-stack.md) · [Installation](07-development/installation-guide.md) · [Environment](07-development/environment-configuration.md) · [Folder structure](07-development/folder-structure.md) · [Workflow](07-development/development-workflow.md) · [Conventions](07-development/coding-conventions.md) · [Accounts & credentials](07-development/accounts-and-credentials.md)
### 8. Testing
- [Strategy](08-testing/testing-strategy.md) · [Test cases](08-testing/test-cases.md) · [Compatibility tests](08-testing/compatibility-test-cases.md) · [Responsive tests](08-testing/responsive-test-cases.md) · [Known issues](08-testing/known-issues.md)
### 9. Deployment
- [Deployment guide](09-deployment/deployment-guide.md) · [Database setup](09-deployment/database-setup.md) · [Production configuration](09-deployment/production-configuration.md) · [Backup & recovery](09-deployment/backup-and-recovery.md)
### 10. Project report
- [Abstract](10-project-report/abstract.md) · [Introduction](10-project-report/introduction.md) · [Literature review](10-project-report/literature-review.md) · [Proposed system](10-project-report/proposed-system.md) · [Methodology](10-project-report/methodology.md) · [Implementation](10-project-report/implementation.md) · [Results & discussion](10-project-report/results-and-discussion.md) · [Limitations](10-project-report/limitations.md) · [Future scope & conclusion](10-project-report/future-scope.md)
### 11. Diagrams
- [System architecture](11-diagrams/system-architecture.mmd) · [Use cases](11-diagrams/use-case-diagram.mmd) · [Data flow](11-diagrams/data-flow-diagram.mmd) · [ER diagram](11-diagrams/entity-relationship-diagram.mmd) · [Authentication](11-diagrams/authentication-flow.mmd) · [Profile onboarding](11-diagrams/profile-onboarding.mmd) · [Matching](11-diagrams/matching-flow.mmd) · [Messaging](11-diagrams/messaging-flow.mmd) · [Deployment](11-diagrams/deployment-architecture.mmd)

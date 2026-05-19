# NamiConnect

NamiConnect is a local full-stack opportunity platform MVP for jobs, hackathons, trainings, internships, scholarships, and events.

## Run Locally

```bash
npm install
npm run db:reset
npm run dev
```

Open `http://localhost:3000`.

## Demo Accounts

All demo accounts use `NamiConnect2026!`.

- `seeker@namiconnect.local`
- `employer@namiconnect.local`
- `admin@namiconnect.local`

## What Is Included

- Unified opportunities system for jobs, hackathons, trainings, internships, scholarships, and events.
- Role-based local sessions for job seekers, employers, and admins.
- Sidebar-based authenticated dashboards with mobile drawer navigation.
- Public opportunity discovery, filtering, details, save, and apply/enroll flows.
- Employer opportunity publishing, applicant review, messaging, sessions, company profile, and analytics.
- Admin user management, opportunity moderation, companies, reports, and audit logs.
- SQLite database with Prisma Client and deterministic local setup/seed scripts.
- Playwright smoke tests for public discovery, role logins, and mobile drawer navigation.

The original zip exports are preserved in `references/` as visual references.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

External email, calendar, payments, team hackathon registration, and production deployment are intentionally out of scope for this MVP.

# Abuja Corpers Fest 2026
Next.js App Router + TypeScript + Neon PostgreSQL. Dedicated event project; unrelated databases untouched.

## Run
Node 22+, `npm install`, copy `.env.example` to `.env.local`, fill `DATABASE_URL` using the Neon project `nameless-cloud-95839041` (database `festival`, production branch), set `ADMIN_PASSWORD` to a unique random password of at least 16 characters, generate `SESSION_SECRET` with `openssl rand -hex 32`, set `APP_ORIGIN` to the exact URL you serve. `npm run typecheck`, `npm run build`, `npm run dev`. Schema already applied to the dedicated Neon database; `db/schema.sql` is provided for other environments. Never expose the database URL or admin secrets in public variables or commit them.

Public site `/`; dashboard `/admin`; login `/admin/login`; Excel export `/api/admin/export` (requires admin session). Registration uses POST `/api/register`. No payment, no ticket prices, no fabricated sponsors, no fabricated event time. Countdown targets the beginning of 11 December WAT unless NEXT_PUBLIC_EVENT_START is configured with the confirmed start time. On Vercel, set environment variables, set Node 22, and set APP_ORIGIN to the actual production origin. For preview deployments use a separate database and separate credentials. No deployment is included in this handoff.

## Before launch
- Confirm organiser's privacy contact, retention period, sponsor assets, time and final NYSC office list. Update privacy page and event details; do not open registration before this is done.
- FCT 2025 orientation guide lists four zonal inspectors and 14 LGI offices, not seven. Form uses all 14 plus Other/Not sure; verify with current local organisers. Source: https://www.scribd.com/document/876607049/2025-Nysc-Orientation-Guide-Batch-a-Stream-II-1
- Validate npm dependency resolution, lockfile, dependency audit, build, mobile/desktop layout and actual registration/login/export in staging. Network was unavailable for local npm install, so no completed Next.js build is claimed.
- Add production platform bot protection and monitor request-limit table; periodically remove expired counters under your approved maintenance process. Test actual IP forwarding on deployment. Configure a restricted database role for the app and a strong administrator password. Shared single-admin password is a basic implementation, not multi-user RBAC/MFA. Rotate secret to invalidate sessions. Configure backups and authorised data handling; do not share exported personal data publicly.
- Registration is free and compulsory; confirmation is displayed with a unique reference; email delivery and QR scanning are not implemented.

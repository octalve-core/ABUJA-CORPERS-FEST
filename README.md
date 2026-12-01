# Abuja Corpers Fest 2026
Next.js + TypeScript + Neon PostgreSQL. Friday, 11 December 2026 at 2:00 PM WAT. Free entry; registration required.

## Production configuration
Use Node 22.x and the main branch in Vercel. Set the following in Settings > Environment Variables, target Production only. Never publish secrets or use NEXT_PUBLIC_ prefixes for them.

| Key | Value |
| --- | --- |
| DATABASE_URL | Neon connection string for project nameless-cloud-95839041, production branch, festival database, festival_app role. Copy from Neon Connect; pooled connection recommended. |
| ADMIN_PASSWORD | A unique, random password of at least 16 characters (prefer 24+). |
| SESSION_SECRET | Independently generated random secret of at least 32 characters; prefer 64 hex characters. |
| APP_ORIGIN | Exact official HTTPS origin, no path/trailing slash. Use https://fest.reskill.ng once verified and connected, otherwise the real production Vercel URL. |
| PRIVACY_CONTROLLER | Verified legal identity of the data controller, approved by organisers. |
| PRIVACY_CONTACT_EMAIL | Real monitored contact for privacy requests, approved by organisers. |
| DATA_RETENTION_DAYS | Approved integer retention period from registration, 1–3650; 90 is a suggested starting point, not a legal requirement. |
| REGISTRATION_OPEN | false until privacy approval and acceptance; true to open registration. |

Generate a random admin password and separate session secret locally, e.g. with Node: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` (run twice and use different outputs). Store the admin password in a password manager and mark the three credentials sensitive in Vercel. No admin password is hardcoded. Redeploy after changing variables. Configure the canonical domain and redirect aliases to it, because the API deliberately rejects other origins. Preview builds must use a separate test database/credentials and must not access production attendee data.

The additive schema in db/schema.sql has been applied to the dedicated production database. Use festival_app, not the database owner, for runtime. The deployed festival_app role is restricted to SELECT/INSERT on registrations and admin_audit, SELECT/INSERT/DELETE on admin_sessions, and CRUD on request_limits; it cannot create schema objects. After creating a role in a new environment, apply the same grants and restrictions (see db/runtime-permissions.sql). Use an owner only for migrations/approved maintenance. Do not run migrations against unrelated databases.

## Routes
- / — public website, /#register — registration
- /admin/login — password-only single-organiser admin login
- /admin — protected statistics, office/vibe breakdown, search, pagination, filtered or all-record Excel export, recent login/logout/export activity
- /api/register — bounded JSON POST with consent, validation, unique email/phone, idempotent retry key, origin check and rate limit
- /api/admin/login and /api/admin/logout — POST only, origin checks, rate limit on login, revocable database sessions
- /api/admin/export — protected XLSX (maximum 10,000 matching rows and 4,000,000 bytes; narrow filters if exceeded)
- /privacy — controller, contact, purpose, rights and retention notice

## Acceptance before opening registration
1. Confirm controller, privacy contact, retention period and applicable cross-border processing safeguards, and current NYSC office list. Sponsor status alone does not establish controller identity.
2. Verify deployment of the exact release commit, build, typecheck and dependency audit. Use `npm install`, `npm run typecheck`, `npm run build`, `npm audit --omit=dev` in a clean checkout; commit a reviewed lockfile once generated.
3. With REGISTRATION_OPEN=false, confirm public form is closed; /admin redirects unauthenticated visitors and /api/admin/export returns 401. Confirm valid admin login, empty dashboard, downloadable XLSX with header row, and logout invalidation; wrong password must fail.
4. Use a separate preview database or controlled production test window before publicity. Set REGISTRATION_OPEN=true with the approved privacy configuration and redeploy. Use synthetic test contacts only. Verify success, stable reference on an identical retry, rejection of duplicate email/phone, invalid input, cross-origin requests and oversized payload; verify dashboard and filtered export against database. Remove only authorised identified synthetic fixtures using owner maintenance; never delete genuine records for testing.
5. Confirm mobile form, admin usability, canonical-domain origin, actual trusted IP headers, rate limiting, runtime logs, SSL, WAF/bot protection where available, backup and recovery. Configure spend/usage monitoring. No payment processing, email delivery, ticket QR scanning or multi-user MFA/RBAC is included; this is a single-organiser free event registration system.
6. Keep approved records only as long as necessary. The data controller must maintain an operational deletion/review process for Neon data, backups and downloaded XLSX files, respond to privacy requests, and restrict distribution. DATA_RETENTION_DAYS publishes the policy; it does not automatically delete registrations. Do not schedule destructive data deletion without controller approval.

## Local development
Use separate local/test credentials in .env.local (gitignored); APP_ORIGIN=http://localhost:3000. npm install, npm run typecheck, npm run dev. FCT orientation guide lists four zonal inspectors and 14 LGI offices; the list includes Other / Not sure pending organiser confirmation.

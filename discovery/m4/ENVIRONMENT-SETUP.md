# M4 — Environment Setup

Date: 2026-12-24
Branch: `m4/full-product-qa` (created from `m3/creative-redesign` @ `62cb39c`)
Base `main` / `origin/main`: `c589c1c` (unchanged)
Runtime: Windows, Git Bash, Node `v24.21.0`, npm `11.19.0`

## 1. What was available before setup

- No PostgreSQL service, `psql`, Docker, WSL or local Postgres installation was
  available on this machine.
- No `.env` existed in the repository, so `DATABASE_URL` and `AUTH_SECRET` were
  missing. The M3 report (`discovery/m3/REMAINING-ISSUES.md`) records the same
  blocker.
- User-owned working-tree changes were present and were left untouched:
  `D public/logo/zkr.jpg`, untracked `public/logo/ZKR-Monochrome Black.jpg`
  and untracked `AGENTS.md`.

## 2. Local database (disposable, outside the repository)

- Engine: disposable PostgreSQL **16.16** through
  `embedded-postgres@16.16.0-beta.19`.
- Install location: `C:/Users/admin/AppData/Local/Temp/zkr-m4-pg-tool`
  (OS temp folder, **not** a project dependency and not in `package.json`).
- Data directory: `C:/Users/admin/AppData/Local/Temp/zkr-m4-pg-tool/data`.
- Listener: `127.0.0.1:55432`, user `postgres`, database `zkr_estate_test`.
- A temporary launcher script `ZKR-Estate/.m4-local/run-pg.mjs` started the
  embedded server with `autoRehydrateSymlinks: true` because npm skipped the
  platform post-install step. `.m4-local/` is untracked and was deleted before
  the commits.
- The database password and `AUTH_SECRET` are random/local values stored only in
  the ignored `ZKR-Estate/.env` (`.gitignore` ignores `.env`). Values are not
  reproduced in these reports and were never staged.

## 3. Local `.env` (ignored, not committed)

Variable names written to `ZKR-Estate/.env`:

- `DATABASE_URL` — local disposable database URL on port `55432`
- `AUTH_SECRET` — random 32-byte local secret
- `AUTH_TRUST_HOST=true`
- `NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000`
- `E2E_BASE_URL=http://127.0.0.1:3000`
- `NEXT_TELEMETRY_DISABLED=1`

E2E commands need the env exported (`set -a; source .env; set +a`) because
Vitest does not load `.env` for the Prisma client used inside test files. The
production server started with `npm run start` loads `.env` itself.

## 4. Prisma and seed evidence

Commands run from `ZKR-Estate` with the local `.env`:

| Command | Result |
| --- | --- |
| `npx prisma validate` | exit 0, schema valid |
| `npx prisma generate` | exit 0, Prisma Client 5.22.0 generated |
| `npx prisma migrate deploy` | exit 0, applied `20261222120000_init` and `20261222120100_add_rate_limit` |
| `npx prisma migrate status` | up to date |
| `npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url … --exit-code` | exit 0, “No difference detected.” |
| `npm run db:seed` (run twice) | exit 0 both times; idempotent |

Seed state after two runs: 3 users (`admin@zkrestate.com` ADMIN,
`agent@zkrestate.com` AGENT, `user@zkrestate.com` USER), 9 properties
(`seed-property-1` … `seed-property-9`), 0 favorites, 0 messages,
0 appointments, 0 rate-limit rows. The seed file uses one shared demo password
(`prisma/seed.ts`, local demo only; never run this seed in production).

## 5. Local production server

- Build: `npm run build` → exit 0, Next.js 16.5.3 (Turbopack), compiled
  successfully (final build 4.2 s; earlier cold build 1.0 s).
- Start: `npm run start -- -H 127.0.0.1 -p 3000` on `http://127.0.0.1:3000`.
- `GET /api/health` → `200`, body `{"status":"ok"}`.
- The server was restarted after each source fix; the final QA/E2E pass ran
  against the final build.

## 6. QA fixtures (local database only)

A temporary untracked script `.m4-local/seed-fixtures.mjs` created realistic
dashboard data for visual QA, without changing seed accounts’ passwords or
properties:

- 3 favorites for `user@zkrestate.com` (seed properties 1, 3 and 6)
- 3 appointments for `user@zkrestate.com`: 1 `PENDING` (15 Jan 2027 10:00),
  1 `CONFIRMED` (20 Jan 2027 14:30), 1 past `CANCELLED` (10 Nov 2026)
- 3 messages between the user and the agent (one read, two unread)
- display name/phone on the user profile and phone on the agent profile

An appointment confirmed through the UI during QA was restored to `PENDING`.
After QA and the final E2E pass, fixtures were removed and the local database was
reset to the pure seed state: 3 users (`ZKR Admin`, `Zakaria Estate Agent`,
`Normal User`), 9 properties and 0 favorites/messages/appointments/rate-limit
rows.

## 7. Local files and cleanup

- `.m4-local/` (PG launcher, fixture script, resize helper, logs) — deleted
  before commit; never tracked.
- `.env` — ignored, left local for the user; never staged.
- `discovery/m4/qa/` — working screenshot folder (69 files, 9.8 MB) used during
  QA; replaced in the commit by the curated `discovery/m4/captures/` set
  (36 files, 3.6 MB).
- Embedded PostgreSQL files live in the OS temp folder and are not part of the
  repository.

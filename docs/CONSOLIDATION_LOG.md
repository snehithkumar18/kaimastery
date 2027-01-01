# KAI Mastery Consolidation & Launch-Readiness Log

## Part A1: Read-Only Inspection
- **Vercel Account / Team:** `snehithbarkam-5071` (`snehithbarkam-gmailcom's projects`)
- **Projects Found:**
  - `kaimastery` (`prj_GlxIZqUtAy4uTyWUQ6Vhl1HqtNge`) — Root Directory: `frontend`, Output: `dist`, Preset: `Vite`, Domain: `kaimastery.vercel.app`, Latest Prod: `dpl_CMxxZhprUmgzjVBNuFAwwNKaaVPr` (`1b88b0f94aa12ae91b3378e911a85af7add49a19`)
  - `frontend` (`prj_lwYrnBeEM1czkF0YX1SJSBNiTl2W`) — Root Directory: `.`, Output: `dist`, Preset: `Vite`, Domain: `frontend-sable-pi-27.vercel.app`, Latest Prod: `dpl_BpbMu4kxby96yytxar94rh8FYsd9` (`1b88b0f94aa12ae91b3378e911a85af7add49a19`)
  - `dist` (`prj_vCa6yli0k7a5mtRn5xXZP6Psu5Tn`) — Root Directory: `.`, Output: `` `public` if it exists, or `.` ``, Preset: `Other`, Domain: `dist-gilt-rho-35.vercel.app`, Latest Prod: `dpl_GAaAkNZXRyKuuGLT6UTFRm9rWSyH` (`1b88b0f94aa12ae91b3378e911a85af7add49a19`)
  - Other untouched projects: `ai-video-editing-agent`, `agent-bharath`, `kai-mastery` (undeployed), `thumbnail-genius` (`thumb.ly`)
- **Env Vars (Names Only):**
  - `kaimastery`: `RESEND_FROM_EMAIL` (Prod), `RESEND_API_KEY` (Prod), `CLERK_SECRET_KEY` (Dev/Prev/Prod), `JWT_SECRET` (Dev/Prev/Prod), `ALLOWED_ORIGINS` (Dev/Prev/Prod), `VITE_CLERK_PUBLISHABLE_KEY` (Dev/Prev/Prod), `TURSO_AUTH_TOKEN` (Dev/Prev/Prod), `TURSO_DATABASE_URL` (Dev/Prev/Prod)
  - `frontend`: None
  - `dist`: None
- **API Tree Comparison (`api/` vs `frontend/api/`):**
  - `frontend/api/` contains all new security/feature files (`auth/delete-account.js`, `auth/prefs.js`, `community/block.js`, `community/report.js`, `_lib/skillLevels.js`, `_lib/skillThresholds.js`) and all updated handlers (`community/media.js`, `community/posts.js`, `nutrition/scan-food.js`, `payments/webhook.js`, `skills/calibrate-ladder.js`, `skills/verify-mastery.js`, `workouts/log.js`, `_lib/turso.js`, `leads.js`, `leads/csv.js`, `router.js`).
  - Root `api/` is the older copy and lacks `isProActive`, `FREE_DAILY_FOOD_SCANS`, `executeBatch`, `public_id`, `pro_expires_at`, `delete-account`, and `community/report`.
- **Gate 1 Status:** Waiting for owner approval to proceed to Part A2.

## Pre-A2 Env Var Audit (`kaimastery`)
- `kai-mastery` (`prj` undeployed): Left untouched and logged for later review.
- Missing from `kaimastery` across **Production, Preview, and Development**:
  - `CASHFREE_CLIENT_SECRET`
  - `DODO_PAYMENTS_WEBHOOK_KEY`
  - `PAYMENT_WEBHOOK_SECRET` (only used if `ALLOW_LEGACY_HMAC_WEBHOOK=true`)
  - `GROQ_API_KEY`
  - `ADMIN_API_KEY`
  - `IMAGE_ENCRYPTION_KEY`
  - `RESEND_AUTO_SEND_ON_CAPTURE`
- Note: `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are present in **Production** only (not Preview/Development). `JWT_SECRET` was not modified.
- Waiting for owner to set variables in Vercel Dashboard before proceeding to Part A2.

## Part A2: Consolidation & Preview Deploy
- Created branch `vercel-consolidation` from `main`.
- Restored `bcryptjs` and `jsonwebtoken` to `frontend/package.json` so `frontend/api/` resolves on Vercel with `Root Directory = frontend` (verified `jsonwebtoken` is still absent from `frontend/dist/assets/*.js`).
- Added `await ensureProSchema()` in `getSafeUserById()` (`frontend/api/_lib/turso.js`) so `pro_expires_at` and `prefs` columns are migrated idempotently on first query.
- Deployed preview (no `--prod`): `https://kaimastery-l6wurdlsg-snehithbarkam-gmailcoms-projects.vercel.app` (`dpl_A5iGopqtZHmjUPkJvDJ8GffRbmU5`, status: `READY`).

## Part A3: Preview Verification Results (`https://kaimastery-l6wurdlsg-snehithbarkam-gmailcoms-projects.vercel.app`)
- `GET /api/health` -> **PASS** (`200`, `{"status":"online","platform":"Vercel Serverless"}`)
- `POST /api/auth/signup` & `POST /api/auth/login` -> **PASS** (`200` / `201`, test user id `4`)
- `POST /api/skills/calibrate-ladder` (L5 `elbow_lever_and_hang` vs L6 `l_sit_compression`) -> **PASS** (L5 `200`, L6 `403 Pro pass required for this level`)
- `POST /api/skills/verify-mastery` (no sessions) -> **PASS** (`400 Mastery not yet verified`)
- `POST /api/nutrition/scan-food` (no auth) -> **PASS** (`401 Access token required`)
- Live Groq food scan & payment webhooks -> **Not testable until env is set** (`GROQ_API_KEY`, `CASHFREE_CLIENT_SECRET`, `DODO_PAYMENTS_WEBHOOK_KEY`, `PAYMENT_WEBHOOK_SECRET` not yet set on `kaimastery`)
- Static pages (`/`, `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/guide/index.html`, `/.well-known/assetlinks.json`) -> **PASS** (all `200`)
- Cleanup note: `POST /api/auth/delete-account` returned `500` (`no such table: diet_logs`) because `diet_logs` table hasn't been created in Turso yet; will guard `delete-account.js` against `sqlite_master` before production merge if approved.
- **Gate 2 Status:** Waiting for owner approval before merging `vercel-consolidation` into `main` and deploying to production.

## GATE 2 Partial Approval Execution Log

### PART 1: Remove Test User (Stopped on Discrepancy)
- Backup `backups/turso-20261230-164237/users.json` and live Turso `users` table both show:
  - `id=1`, `created_at=2026-11-10 11:34:16`, `matches_preview_test=false`
  - `id=2`, `created_at=2026-11-10 11:55:58`, `matches_preview_test=false`
  - `id=3`, `created_at=2026-12-30 11:35:24`, `matches_preview_test=true` (`preview_test_*@example.com`)
- **Stopped without deleting:** Instruction specified deleting only `id = 4` if it matched `preview_test_%@example.com`, but `id = 4` does not exist (`preview_test` is `id = 3`). Live user count remains `3`.

### PART 2: Code Changes (No Database Writes)
- `frontend/api/_lib/turso.js`: `ensureProSchema()` runs once per function instance via `proSchemaEnsured`, sets flag only after success, and logs error in `catch`.
- `frontend/api/_lib/migrations/001_missing_tables.sql`: Created idempotent `CREATE TABLE IF NOT EXISTS` migration for the 4 tables missing from live `schema.sql`: `diet_logs`, `scan_usage`, `reports` (+ `idx_reports_unique_target`), `blocked_users`.
- `scripts/run-migrations.mjs`: Created safe migration runner requiring `MIGRATION_TARGET` (`preview` or `production`) and `CONFIRM_BACKUP_PATH` (for `production`). Not executed.
- `frontend/api/_handlers/auth/delete-account.js`: Uses `OPTIONAL_TABLES = new Set(['diet_logs', 'scan_usage'])`, checks `sqlite_master`, logs skipped optional tables, does not guard required tables.
- `frontend/api/_handlers/nutrition/scan-food.js` & `frontend/api/_handlers/payments/webhook.js`: Return `503` `{ error: 'not_configured', feature: '...', message: 'This feature is not available yet.' }` when secrets/keys are missing.
- `frontend/src/components/kai/CalAiFoodScanner.tsx` & `frontend/src/components/kai/HunterProPassModal.tsx`: Show friendly `This feature is not available yet.` notice on `not_configured`.
- `frontend/` verification: `npm test` (12 files, 36 tests passed), `npm run lint` (0 new errors, 1 pre-existing error in untouched `ClerkAuthComponents.tsx`), `npm run build` (passed in 2.35s).

### PART 3: Preview Verification (`https://kaimastery-8n9d4663m-snehithbarkam-gmailcoms-projects.vercel.app`)
- Preview vs Production `TURSO_DATABASE_URL`: Both are marked Sensitive/Hidden on `kaimastery` and cannot be confirmed separate via CLI (Preview previously wrote `id = 3` into the backed-up Production DB). Therefore `run-migrations.mjs` and all write tests were skipped and marked `BLOCKED: shared database`.
- Read-only / stateless checks:
  - `GET /api/health` -> **PASS** (`200`)
  - `POST /api/nutrition/scan-food` (no auth) -> **PASS** (`401`)
  - `POST /api/payments/webhook/cashfree` (missing secret) -> **PASS** (`503`, `error: "not_configured"`)
  - `POST /api/payments/webhook/dodo` (missing secret) -> **PASS** (`503`, `error: "not_configured"`)
  - Static pages (`/`, `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/guide/index.html`, `/.well-known/assetlinks.json`) -> **PASS** (`200`)
- **Gate 2 Status:** Stopped on `vercel-consolidation` (not merged to `main`). Waiting for owner approval.

### Test User Cleanup & Step A.1 Baseline
- Confirmed `id = 3` (`preview_test_*@example.com`, `created_at: 2026-12-30 11:35:24`) in `backups/turso-20261230-164237/users.json` with `0` referencing rows in `community_comments`, `community_posts`, `encrypted_media`, and `workout_sessions`.
- Deleted `id = 3` from `users` (`DELETED_ROWS=1`).
- Production `users` count after cleanup: **`2`** (Step A.1 baseline).
- Waiting for owner confirmation that Preview `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` have been updated before Step A.3.

## Autonomous Run Log
- **STEP 1 (Confirm Prod State):** Confirmed `PROD_USER_COUNT=2`, `PROD_USER_IDS=[1,2]`. `id = 3` is gone; `id = 1` and `id = 2` remain untouched.
- **STEP 2 (Turso CLI Check — STOPPED):** Checked `where.exe turso`, `Get-Command turso*`, `$env:USERPROFILE\.turso`, and `wsl which turso`. The Turso CLI is **not installed** in this environment. Stopped per Step 2 instructions to report what is missing.

- **STEP 3–6 (Preview DB & Write Tests):** Blocked on owner because Turso CLI is not installed in this environment to create `kaimastery-preview`.
- **STEP 7 (Local Verification in `frontend/`):**
  - `npm test`: **PASS** (12 test files, 36 tests passed)
  - `npm run lint`: **PASS (0 new errors)** (1 pre-existing `react-hooks(rules-of-hooks)` error in untouched `src/components/ClerkAuthComponents.tsx:61`)
  - `npm run build`: **PASS** (`tsc -b && vite build` in 3.14s)
- **STEP 8 (Prepare Merge on `vercel-consolidation`):**
  - Removed leftover `frontend/src/lib/talktofitMap.ts.bak`.
  - Created `docs/LAUNCH_CHECKLIST.md`.
  - Committed all changes on branch `vercel-consolidation` (not merged or pushed to `main`).

## Steps 3–6: Preview DB Isolation, Migrations & Full Verification (2026-12-31)
- **Step 3 (Vercel Preview Env Vars):** Updated **Preview-only** `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` on `kaimastery` to `kaimastery-preview`. Confirmed Production and Development env vars were untouched.
- **Step 4 (Isolation Test):**
  - Initialized base schema (0 rows) on `kaimastery-preview` from `backups/turso-20261230-164237/schema.sql`.
  - Deployed preview `https://kaimastery-6ww32397x-snehithbarkam-gmailcoms-projects.vercel.app` (`dpl_DMQzrkui2JYUAc3aHwSyZ6BqxK3E`, `READY`).
  - Production `users` count BEFORE signup: `2` (`[1, 2]`).
  - Signed up `preview_isolation_<ts>@example.com` on Preview → created `id: 1` on `kaimastery-preview`.
  - Production `users` count AFTER signup: `2` (`[1, 2]`). `kaimastery-preview` `users` count: `1` (`[1]`). **Isolation confirmed.**
- **Step 5 (Preview Migrations):** Ran `MIGRATION_TARGET=preview node scripts/run-migrations.mjs` against `kaimastery-preview`. Created `diet_logs`, `scan_usage`, `reports` (+ `idx_reports_unique_target`), and `blocked_users`.
- **Step 6 (Full Preview Verification on `dpl_DMQzrkui2JYUAc3aHwSyZ6BqxK3E`):**
  1. `GET /api/health` → **PASS** (`200`)
  2. Signup & Login → **PASS** (`200`/`201`, JWT issued, `id=2`)
  3. `calibrate-ladder` L5 → **PASS** (`200`); L6 → **PASS** (`403 Pro pass required for this level`)
  4. `verify-mastery` (no `set_logs`) → **PASS** (`400`); after logging qualifying 20-rep `push_up` session → **PASS** (`200`)
  5. `verify-mastery` (level skip `push_up` → `pull_up_and_dips`) → **PASS** (`400 Cannot skip skill levels`)
  6. `scan-food` unauth → **PASS** (`401`)
  7. `scan-food` auth (no `GROQ_API_KEY`) → **PASS** (`503 not_configured`)
  8. Payment webhooks (no secrets) → **PASS** (`503 not_configured`)
  9. Signed Cashfree/Dodo webhook idempotency → **PASS in Vitest** (`paymentWebhook.test.ts`); live preview **BLOCKED** until secrets are set
  10. Pro expiry (`isProActive`) → **PASS in Vitest** (`paymentWebhook.test.ts`)
  11. `delete-account` with test user → **PASS** (`200 deleted: true`)
  12. Static pages & `/.well-known/assetlinks.json` → **PASS** (all `200`)
  13. Level-5 UI unlocked / L6 locked → **PASS in Vitest** (`proAccess.test.ts`); live browser visual check **BLOCKED** by Vercel Deployment Protection login
- Final Production `users` count confirmed unchanged: **`2`**.

## Production Migration Execution (2026-12-31)
- **Fresh Production Backup:** `backups/turso-20261231-032044` (`allMatched: true`, `7,073 bytes`; `users: 2`, `leads: 9`, all other tables `0`).
- **Pre-Migration User Check:** Confirmed `users` count = `2` (`id`s `[1, 2]`).
- **Migration Command:** `MIGRATION_TARGET=production CONFIRM_BACKUP_PATH=backups/turso-20261231-032044 node scripts/run-migrations.mjs`
- **Created Objects (only):** `diet_logs`, `scan_usage`, `reports`, `idx_reports_unique_target`, `blocked_users`. No existing tables (`users`, `leads`, etc.) were altered.
- **Post-Migration Verification:**
  - `users` count: **`2`**, `leads` count: **`9`**
  - `SELECT COUNT(*) FROM scan_usage` (`0`) and `SELECT COUNT(*) FROM reports` (`0`) succeeded with no missing-table errors.
  - Read-only HTTP checks on `https://kaimastery.vercel.app`: `GET /api/community/posts` → `200`, `POST /api/nutrition/scan-food` (`{}`) → `400` (new `community/report` & `scan-food` auth/rate-limit code is on `vercel-consolidation`, awaiting merge).
- **Stopped:** Not merged to `main` and not deployed.

## Production Merge & Read-Only Verification (2026-12-31)
- **Pre-Merge Checks:**
  - `vercel-consolidation` clean; `main` merged via `--no-ff` merge commit **`82d002a`** (`82d002a1ec9b5628b66e74278855eef37dd98e14`) and pushed to `origin/main`.
  - Production env vars confirmed present: `GEMINI_API_KEY`, `GROQ_API_KEY`, `ADMIN_API_KEY`, `IMAGE_ENCRYPTION_KEY`, `RESEND_AUTO_SEND_ON_CAPTURE` (plus existing `RESEND_FROM_EMAIL`, `RESEND_API_KEY`, `CLERK_SECRET_KEY`, `JWT_SECRET`, `ALLOWED_ORIGINS`, `VITE_CLERK_PUBLISHABLE_KEY`, `TURSO_AUTH_TOKEN`, `TURSO_DATABASE_URL`).
  - Payment secrets confirmed absent on Production: `PAYMENT_WEBHOOK_SECRET`, `CASHFREE_CLIENT_SECRET`, `DODO_PAYMENTS_WEBHOOK_KEY`.
  - Preview `IMAGE_ENCRYPTION_KEY` rotated to a distinct 64-char SHA-256 key (Production unchanged).
  - Production `users` count: `2` (`id=1`, `id=2`, both `is_pro=0`, `pro_tier=""`, `pro_expires_at=null`); `encrypted_media` count: `0`.
- **Production Deployment:**
  - **ID:** `dpl_4dQu7WrWZef62EM3dBq7m8ac3cs9`
  - **Commit SHA:** `82d002a1ec9b5628b66e74278855eef37dd98e14`
  - **Status:** `READY` (`https://kaimastery.vercel.app`)
- **Read-Only Production Checks (`https://kaimastery.vercel.app`):**
  - `GET /api/health` → **PASS** (`HTTP 200`, `{"status":"online","platform":"Vercel Serverless"}`)
  - `POST /api/nutrition/scan-food` (no auth) → **PASS** (`HTTP 401`, `{"error":"Access token required"}`)
  - `POST /api/payments/webhook/cashfree` (valid JSON) → **PASS** (`HTTP 503`, `{"error":"not_configured","feature":"payments_webhook","message":"This feature is not available yet."}`) *(Note: initial PowerShell inline-quote curl sent unquoted invalid JSON and hit `500` via Vercel's `req.body` getter inside `readRawBody`, logged for a future follow-up fix.)*
  - `GET /api/community/posts` → **PASS** (`HTTP 200`, `{"posts":[]}`)
  - Static pages (`/`, `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/guide/index.html`, `/.well-known/assetlinks.json`) → **PASS** (all `HTTP 200`)

## Malformed JSON 400 Fix (`fix/invalid-json-400`)
- Added `readJsonBody(req)` in `frontend/api/_lib/turso.js` to catch Vercel's `req.body` getter throws and malformed JSON strings without logging request bodies.
- Updated all 16 handlers reading `req.body` or `readRawBody` to return `400 { error: 'invalid_json' }` on parse failure:
  `leads/capture.js`, `auth/clerk-sync.js`, `auth/delete-account.js`, `auth/login.js`, `auth/prefs.js`, `auth/signup.js`, `community/block.js`, `community/comments.js`, `community/posts.js`, `community/report.js`, `diet/logs.js`, `nutrition/scan-food.js`, `payments/webhook.js`, `skills/calibrate-ladder.js`, `skills/verify-mastery.js`, `workouts/log.js`.
- Added `frontend/src/lib/invalidJson400.test.ts` (18 cases covering every affected handler/method).
- Verified in `frontend/`: `npm test` (13 files, 55 tests passed), `npm run lint` (0 new errors; 1 pre-existing in `ClerkAuthComponents.tsx:61`), `npm run build` passed.

## Post-Merge Read-Only Production Verification (`81462e8`)
- **Deployment:** `dpl_4YWpKdtpVAqkvjm9aD37adRCT7VD` (`https://kaimastery-gg19rawie-snehithbarkam-gmailcoms-projects.vercel.app`, alias `kaimastery.vercel.app`) — `READY` (created `2026-12-31T18:09:37+05:30` immediately after pushing `origin/main` `81462e8631b2d917c43d8c3365e318d19bbc3671`; `vercel inspect --json` does not expose `meta.githubCommitSha`, and live responses confirm the `81462e8` code is active).
- **Read-Only Endpoint Checks (`https://kaimastery.vercel.app`):**
  - `POST /api/payments/webhook/cashfree` with malformed JSON (`{bad json`) → `400` `{"error":"invalid_json"}`
  - `POST /api/payments/webhook/dodo` with malformed JSON (`{bad json`) → `400` `{"error":"invalid_json"}`
  - `POST /api/payments/webhook/cashfree` with valid unsigned JSON (`{}`) → `503` `{"error":"not_configured","feature":"payments_webhook","message":"This feature is not available yet."}`
  - `POST /api/nutrition/scan-food` with malformed JSON (`{bad json`), no auth → `401` `{"error":"Access token required"}`
  - `POST /api/community/report` with malformed JSON (`{bad json`), no auth → `401` `{"error":"Access token required"}`
  - `GET /api/health`, `/`, `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/guide/index.html`, `/.well-known/assetlinks.json` → all `200`

## TWA Accessibility & Performance Preview (`fix/twa-a11y-perf`, `bd744c2`)
- **Branch:** `fix/twa-a11y-perf` pushed to `origin` (`bd744c2`), **not merged** to `main`.
- **Preview Deployment (kaimastery):** `dpl_G1C6eAM1ipu3XfnGA2WZgmLjd45Y` (`https://kaimastery-g4xtj2n2g-snehithbarkam-gmailcoms-projects.vercel.app`) — `READY` (cloning `fix/twa-a11y-perf` commit `bd744c2`). *(Note: an initial manual `vercel deploy` from `frontend/` also created `dpl_HuUsN8AsNsuv5yMgHVGNRQXaiEbV` on the legacy `frontend` project because `frontend/.vercel` is still linked there.)*
- **Preview Read-Only Checks (`https://kaimastery-g4xtj2n2g-snehithbarkam-gmailcoms-projects.vercel.app` via `vercel curl`):**
  - Static pages (`/`, `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/guide/index.html`, `/.well-known/assetlinks.json`) → all `200`
  - `/manifest.webmanifest` → valid JSON with `"id": "/"`, `"theme_color": "#FFFFFF"`, `/icon-192.png` with `"purpose": "any"`
  - `index.html` viewport meta → `width=device-width, initial-scale=1.0, viewport-fit=cover` (no `user-scalable=no`, no `maximum-scale`)
  - Google Fonts `<link>` → `media="print" onload="this.media='all'"` with `<noscript>` fallback
  - Built JS chunks: `dist/assets/vendor-three-DVi2UTF8.js` (`570.80 kB` / `141.33 kB` gzip) and `dist/assets/StretchAnimationVisual-BGHBti_g.js` (`43.29 kB` / `13.98 kB` gzip)
- **i18n Check (`"Change Language"`):** No i18n/translation files exist in `frontend/src/`; `LanguageSelectModal` (`"Select Language"`) and `FactionOnboardingFlow.tsx` (`"Choose Language"`) also use hardcoded English strings, so `"Change Language"` matches the rest of the codebase and does not need an i18n lookup yet.
- **Pre-Merge Cleanup & Hygiene:**
  - Deleted legacy preview deployment `dpl_HuUsN8AsNsuv5yMgHVGNRQXaiEbV` (`frontend-17j8anach-snehithbarkam-gmailcoms-projects.vercel.app`) via `vercel rm --confirm-name` and confirmed `vercel inspect` returns `Can't find the deployment`. `kaimastery` preview `dpl_G1C6eAM1ipu3XfnGA2WZgmLjd45Y` remains untouched.
  - Removed `frontend/.vercel/` (`Test-Path frontend/.vercel` → `False`).
  - Confirmed `.gitignore:30:.vercel` and `frontend/.gitignore:26:.vercel` both match via `git check-ignore -v .vercel/ frontend/.vercel/`.
  - Confirmed repo root `.vercel/project.json` and `vercel project inspect` target `kaimastery` (`prj_GlxIZqUtAy4uTyWUQ6Vhl1HqtNge`, Root Directory `frontend`).

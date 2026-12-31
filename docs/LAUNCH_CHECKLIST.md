# KAI Mastery Pre-Launch Checklist

## Consolidation & Infrastructure (Part A & B)

| Item | Status | Notes |
| --- | --- | --- |
| Turso Production Backup (`backups/turso-20261230-164237`) | **done** | 8 tables exported & row-count verified (`users: 3 -> 2` after removing `id=3`, `leads: 9`) |
| Test User `id=3` Cleanup on Production | **done** | `preview_test_*@example.com` deleted; `users` count confirmed `2` (`id`s `[1, 2]`) |
| Preview Database (`kaimastery-preview`) Creation & Vercel Preview Env | **done** | Created `kaimastery-preview` and updated Preview-only `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` on `kaimastery`; isolation confirmed |
| Preview Migration (`MIGRATION_TARGET=preview`) & Preview Write Tests (Steps 4–6) | **done** | `diet_logs`, `scan_usage`, `reports`, `blocked_users` created on `kaimastery-preview`; all preview write & auth tests passed on `dpl_DMQzrkui2JYUAc3aHwSyZ6BqxK3E` |
| Production Env Vars (`CASHFREE_CLIENT_SECRET`, `DODO_PAYMENTS_WEBHOOK_KEY`, `GROQ_API_KEY`, `ADMIN_API_KEY`, `IMAGE_ENCRYPTION_KEY`, `RESEND_AUTO_SEND_ON_CAPTURE`) | **blocked on owner** | Set in Vercel (`kaimastery` → Settings → Environment Variables) |
| Provider Webhook URL Setup (Cashfree & Dodo Dashboards) | **blocked on owner** | Point Cashfree to `/api/payments/webhook/cashfree` and Dodo to `/api/payments/webhook/dodo` |
| Production Migration Approval (`scripts/run-migrations.mjs`) | **blocked on owner** | Run with `MIGRATION_TARGET=production` and `CONFIRM_BACKUP_PATH=backups/turso-20261230-164237` after owner approval |
| Final Merge & Production Deploy (`vercel-consolidation` -> `main`) | **blocked on owner** | Do not merge/push until preview write tests & production migration are approved |
| Duplicate Vercel Projects (`frontend`, `dist`) & `api/`/`backend/` Removal | **blocked on owner** | Remove only after production switch & live verification pass; leave `kai-mastery` untouched for separate review |

---

## Remaining Launch Items (Part C)

| Item | Status | Notes |
| --- | --- | --- |
| **C1. Google Play Billing Decision (`[OWNER]`)** | **blocked on owner** | Owner must decide whether Android TWA sells Pro via Google Play Billing or web-only; record in `docs/DECISIONS.md` |
| **C2. Voice License (`[OWNER]`)** | **blocked on owner** | Confirm commercial rights for `"BrianNeural"` (`en-US-BrianNeural`) or approve replacement (see `docs/VOICE_LICENSE_TODO.md`) |
| **C3. Accessibility Audit** | **backlog** | `@media (prefers-reduced-motion: reduce)` added in `index.css` & `App.css`; `@axe-core/cli` not installed locally — run Lighthouse / Axe browser extension on Home, Workout, and Profile screens |
| **C4. Medical Disclaimer, Warm-up & Hide Numbers** | **done** (code & unit tests) | `MedicalDisclaimer.tsx`, pre-set warm-up in `ActiveWorkoutScreen.tsx`, `Hide numbers` toggle in `TrainingSettingsModal.tsx` (`prefs.test.ts` passed; live preview UI check pending) |
| **C5. Copy Review** | **done** | Zero matches for `"Unlimited"`, `"10 Calisthenics"`, `"claimedSlots"`, `"remainingSlots"`, `"500 slots"`; `"Brian"` only in internal `audioEngine.ts` comments/voice-filter (per C2) |
| **C6. Asset Report** | **done** | `docs/ASSET_REPORT.md` lists 35 files > 1 MB; no assets deleted or transcoded |
| **C7. Local Tests, Lint & Build** | **done** | `npm test` (12 files, 36 tests passed), `npm run lint` (0 new errors; 1 pre-existing in `ClerkAuthComponents.tsx:61`), `npm run build` (`2.12s–3.14s` passed) |

# KAI Mastery Pre-Launch Fix Log

## 1. Enforce Pro access on the server
- **Files changed:** `frontend/src/lib/paymentConfig.ts`, `frontend/src/components/DashboardScreen.tsx`, `frontend/src/components/FactionCommunityView.tsx`, `frontend/src/components/FactionDietView.tsx`, `frontend/src/components/FactionHomeScreen.tsx`, `frontend/src/components/kai/CalAiFoodScanner.tsx`, `frontend/api/_lib/turso.js`, `frontend/api/_lib/skillLevels.js` (generated from `frontend/src/content/skill_ladder.json`), `frontend/api/_handlers/skills/calibrate-ladder.js`, `frontend/api/_handlers/skills/verify-mastery.js`, `frontend/api/_handlers/workouts/log.js`
- **Tests added:** `frontend/src/lib/proAccess.test.ts` (asserts server `isLevelAllowedForUser` for L5 free, L6 free, L6 Pro; `getSkillLevel`; and client `isLevelUnlocked` / `isUserPro` ignoring `localStorage.kai_hunter_pro_pass`)
- **Verification:** `npm test` passed (`proAccess.test.ts` 4/4 tests). Live browser manual check skipped in CLI environment; verified via unit test with stubbed `localStorage`.

## 2. Fix the level-5 lock bug
- **Files changed:** `frontend/src/components/kai/ScientificSkillLadderView.tsx`, `frontend/src/components/MasterGuideLandingPage.tsx`
- **Tests added:** Boundary test in `frontend/src/lib/proAccess.test.ts`
- **Verification:** `npm test` passed; `skill.level >= 5` replaced with `skill.level > FREE_MAX_LEVEL` across `frontend/src`.

## 3. Make mastery require evidence
- **Files changed:** `frontend/src/content/progression_policy.json` (added `skillThresholds`), `frontend/api/_lib/skillThresholds.js` (generated), `frontend/api/_handlers/skills/verify-mastery.js`
- **Tests added:** `frontend/src/lib/verifyMastery.test.ts` (no sessions -> 400, below threshold -> 400, meets threshold -> 200, level skip -> 400)
- **Verification:** `npm test` passed (4/4 tests).

## 4. Fix workout logging performance
- **Files changed:** `frontend/api/_lib/turso.js` (added `executeBatch`), `frontend/api/_handlers/workouts/log.js`
- **Tests added:** `frontend/src/lib/workoutLogBatch.test.ts` (mocks `fetch` and asserts 1 `/v2/pipeline` HTTP call for 12 sets)
- **Verification:** `npm test` passed (1/1 test).

## 5. Remove the mismatched Pro copy and fix marketing claims
- **Files changed:** `frontend/src/lib/paymentConfig.ts` (added `FREE_DAILY_FOOD_SCANS = 1`, `PRO_DAILY_FOOD_SCANS = 50`, updated `PRO_TIERS` copy to 17 levels, neutral AI voice wording, and planned markers), `frontend/src/components/FactionModals.tsx` (removed `"Unlimited"`), `frontend/src/components/kai/CalAiFoodScanner.tsx`
- **Tests added:** None
- **Verification:** Repo grep for `"10 Calisthenics"`, `"Unlimited"`, and `"Brian"` in `paymentConfig.ts` returned 0 matches.

## 6. Fake scarcity counter
- **Files changed:** `frontend/src/lib/paymentConfig.ts`, `frontend/src/components/kai/HunterProPassModal.tsx` (Option A: removed `totalSlots`, `claimedSlots`, `remainingSlots` and slot-count copy)
- **Tests added:** None
- **Verification:** `npm run build` passed; grep for `remainingSlots|claimedSlots` returned 0 matches.

## 7. Payment webhook: expiry, refunds, idempotency
- **Files changed:** `frontend/api/_lib/turso.js` (`isProActive`, `ensureProSchema`, `pro_expires_at` in `SAFE_USER_COLS` and `getSafeUserById`), `frontend/api/_handlers/payments/webhook.js` (Cashfree + Dodo signature verification & event types, `INSERT OR IGNORE`, 365-day expiry for `hunter_pass`, `NULL` for `monarch_lifetime`, legacy HMAC gated behind `ALLOW_LEGACY_HMAC_WEBHOOK === 'true'`), `frontend/api/router.js`, `frontend/vercel.json`
- **Tests added:** `frontend/src/lib/paymentWebhook.test.ts` (expired/active/lifetime `isProActive`, duplicate Cashfree event granted once, Dodo `refund.succeeded` clears `is_pro`)
- **Verification:** `npm test` passed (3/3 tests).

## 8. Stop unauthenticated scan spending
- **Files changed:** `frontend/api/_handlers/nutrition/scan-food.js` (`verifyRequestUser` -> 401, `MAX_IMAGE_BASE64_BYTES` 4 MB -> 413, `scan_usage` atomic daily cap -> 429), `frontend/src/components/kai/CalAiFoodScanner.tsx` (sends `Authorization` header)
- **Tests added:** `frontend/src/lib/scanFood.test.ts` (401, 413, 429)
- **Verification:** `npm test` passed (3/3 tests).

## 9. Community media: random IDs and visibility
- **Files changed:** `frontend/api/_handlers/community/posts.js` (`public_id` column migration + backfill + `crypto.randomUUID()` on insert + `hidden` column), `frontend/api/_handlers/community/media.js` (UUID validation -> 400, lookup by `public_id`, hidden post check -> 404)
- **Tests added:** `frontend/src/lib/communityMedia.test.ts`
- **Verification:** `npm test` passed (3/3 tests).

## 10. Lock down the admin and leads endpoints
- **Files changed:** `frontend/api/leads.js`, `frontend/api/leads/csv.js` (removed `*` CORS, used `applyCors`, `crypto.timingSafeEqual` on equal-length buffers), `.gitignore`, `frontend/.gitignore`, `backend/.gitignore` (added `leads.csv` and `*.db`; ran `git rm --cached leads.csv`)
- **Tests added:** `frontend/src/lib/leadsAuth.test.ts`
- **Verification:** `npm test` passed (2/2 tests); `git status` confirms `leads.csv` untracked and ignored.

## 11. Remove server libraries from the browser bundle
- **Files changed:** `frontend/package.json`, `frontend/package-lock.json` (removed `bcryptjs` and `jsonwebtoken`, ran `npm install`), `frontend/tsconfig.app.json` (excluded `src/**/*.test.ts(x)`)
- **Tests added:** None
- **Verification:** `npm run build` passed; grep for `jsonwebtoken` in `frontend/dist/assets/*.js` returned 0 matches.

## 12. Remove duplicate API and legacy backend
- **Status:** **Paused / Stopped as instructed.** Both `root/.vercel/project.json` (`projectName: "kaimastery"`) and `frontend/.vercel/project.json` (`projectName: "frontend"`) exist without a `rootDirectory` field in either file, so it cannot be determined from repository files alone which Vercel project is live in production. No API or `backend/` files were deleted.

## 13. Remove leftover preview files
- **Files changed:** Deleted `frontend/preview-3d.html` and `frontend/src/preview3d.tsx`
- **Tests added:** None
- **Verification:** Grep for `preview3d|preview-3d` returned 0 matches; `frontend/public/video-gallery.html` does not exist; `npm run build` passed.

## 14. Account deletion (required for Google Play)
- **Files changed:** `frontend/api/_handlers/auth/delete-account.js`, `frontend/api/router.js`, `frontend/vercel.json`, `frontend/src/components/FactionProfileView.tsx`
- **Tests added:** `frontend/src/lib/deleteAccount.test.ts`
- **Verification:** `npm test` passed (1/1 test).

## 15. Community moderation
- **Files changed:** `frontend/api/_handlers/community/report.js`, `frontend/api/_handlers/community/block.js`, `frontend/api/_handlers/community/posts.js`, `frontend/api/router.js`, `frontend/vercel.json`, `frontend/src/components/FactionCommunityView.tsx`, `frontend/public/community-guidelines.html`
- **Tests added:** `frontend/src/lib/communityModeration.test.ts`
- **Verification:** `npm test` passed (2/2 tests).

## 16. Health, safety, and wellbeing copy
- **Files changed:** `frontend/src/components/kai/MedicalDisclaimer.tsx`, `frontend/src/lib/prefs.ts`, `frontend/api/_handlers/auth/prefs.js`, `frontend/api/_lib/turso.js`, `frontend/api/router.js`, `frontend/vercel.json`, `frontend/src/types.ts`, `frontend/src/App.tsx`, `frontend/src/components/kai/TrainingSettingsModal.tsx`, `frontend/src/components/kai/ActiveWorkoutScreen.tsx`, `frontend/src/components/FactionDietView.tsx`, `frontend/src/components/FactionHomeScreen.tsx`
- **Tests added:** `frontend/src/lib/prefs.test.ts`
- **Verification:** `npm test` passed (2/2 tests).

## 17. Voice license
- **Files changed:** `docs/VOICE_LICENSE_TODO.md` (created; no code or audio files modified)
- **Tests added:** None
- **Verification:** File exists and lists all `"Brian"` code references and all 17 `.mp3` files in `frontend/public/audio/voice/`.

## 18. Accessibility and reduced motion
- **Files changed:** `frontend/src/index.css`, `frontend/src/App.css`
- **Tests added:** None
- **Verification:** `@media (prefers-reduced-motion: reduce)` rules added and built. Automated `npx @axe-core/cli` audit skipped because `@axe-core/cli` is not installed locally and no new dependencies were permitted.

## 19. Assets: compress and lazy-load
- **Files changed:** `docs/ASSET_REPORT.md` (created), `frontend/src/components/MasterGuideLandingPage.tsx` (added `loading="lazy"` on spotlight image)
- **Tests added:** None
- **Verification:** Report exists listing 35 files > 1 MB; no assets deleted or transcoded.

## 20. Tests and final check
- **Verification:**
  - `npm test` in `frontend/`: **12 test files passed, 36 tests passed**.
  - `npm run lint` in `frontend/`: **0 new errors** (1 pre-existing error in untouched `src/components/ClerkAuthComponents.tsx:61`).
  - `npm run build` in `frontend/`: **Passed** (`tsc -b && vite build` in 2.12s).

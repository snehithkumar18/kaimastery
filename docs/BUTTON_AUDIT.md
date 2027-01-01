# KAI Mastery — Interactive Element Audit (`audit/all-buttons`)

- **Branch:** `audit/all-buttons` (branched from `main` after `fix/twa-a11y-perf` and UI fixes `8672e80` were merged)
- **Stage:** Stage 2 — Fixes & Cleanup Complete (not merged to `main`, not deployed to production)
- **Zero `alert()` rule:** Confirmed `0` remaining `alert(` calls in `frontend/src` (outside tests).

## Stage 2 Resolution Log
| Item | File | Resolution | Click-Verify Test (`buttonAudit.test.tsx`) |
|---|---|---|---|
| Upgrade Now | `FactionHomeScreen.tsx` | Wired `onClick={onOpenUpgradeModal}` | `1. Upgrade Now calls onOpenUpgradeModal` |
| Forgot? | `AuthScreen.tsx` | Set to disabled `COMING-SOON` (`aria-label="Password reset coming soon"`, visible `"Forgot? (Coming soon)"`) | `7. Forgot? in AuthScreen is disabled with COMING-SOON label` |
| Help (?) | `FactionHomeScreen.tsx` | Opens in-app Help modal with `support@kaimastery.com` and `/contact.html` link | `2. Help (?) opens in-app Help modal with support email and /contact.html link` |
| Water history | `FactionHomeScreen.tsx` | Reads `kai_mastery_hydration_data` (persisted on add); shows `"No water logged yet."` when empty & `"Saved on this device"` when logged | `3. Water history shows empty state, then persists +250 ml and shows Saved on this device` |
| Today Activity History | `FactionHomeScreen.tsx` | Opens Workout History modal reading `kai_mastery_workout_history`; shows `"No workouts logged yet."` when empty | `4. Workout History shows empty state when no workouts are logged` |
| Log weight + | `FactionHomeScreen.tsx` | Opens `WheelPickerModal`, saves to `kai_mastery_weight_history` & `kai_user_profile`, shows `"Weight log saved on this device"` | `5. Enter Your Weight saves to localStorage and persists across reload into Weight History` |
| Weight History | `FactionHomeScreen.tsx` | Opens Weight History modal reading `kai_mastery_weight_history`, shows `"Saved on this device"` & `"No weight entries logged yet."` when empty | `5. Enter Your Weight saves to localStorage and persists across reload into Weight History` |
| Pay (`UpgradeProModal`) | `FactionModals.tsx` | Removed fake `onSuccess()`/`alert()`; displays `"Online payments are not configured yet. Pro checkout is coming soon."` | `8. Pay in UpgradeProModal shows not-configured notice and does not grant Pro` |
| Save Reminders | `FactionModals.tsx` | Persists to `kai_notification_prefs_v1` and shows `"Notification preferences saved on this device."` | `9. Save Reminders in NotificationSettingsModal persists to localStorage and shows saved on this device` |
| Search (Workouts) | `FactionWorkoutView.tsx` | Toggles inline exercise filter input | `10. FactionWorkoutView Search, Edit Workout Days, Workout Goal, and History all work` |
| Edit Workout Days | `FactionWorkoutView.tsx` | Opens 7-day selector modal persisted to `kai_workout_days_v1` with `"Workout days saved on this device."` | `10. FactionWorkoutView Search, Edit Workout Days, Workout Goal, and History all work` |
| Workout Goal | `FactionWorkoutView.tsx` | Opens in-app modal showing real `primarySkill` & `goalMode` with `"Goal preferences saved on this device."` | `10. FactionWorkoutView Search, Edit Workout Days, Workout Goal, and History all work` |
| History (Workouts) | `FactionWorkoutView.tsx` | Opens in-app modal reading `kai_mastery_workout_history`; shows `"No workouts logged yet."` when empty | `10. FactionWorkoutView Search, Edit Workout Days, Workout Goal, and History all work` |
| Notifications & Dark Mode | `FactionHomeScreen.tsx` | Bell opens empty `"No notifications"` modal; Dark Mode persists `kai_theme` and toggles `html.dark` | `6. Notification Bell opens empty state and Dark Mode toggle switches theme` |
| Remaining `alert()`s | `ActiveWorkoutScreen.tsx`, `SkillBenchmarkModal.tsx`, `TrainingSettingsModal.tsx` | Removed all 5 remaining browser `alert()` calls | Verified via 0-match `alert(` grep |

## Verification (`frontend/` on `audit/all-buttons`)
- `alert(` grep in `frontend/src`: **0 matches**
- `npm test`: **14 passed (14)** test files, **65 passed (65)** tests (`55` existing + `10` new click-verify tests in `src/lib/buttonAudit.test.tsx`)
- `oxlint` on modified files: **0 errors** (13 warnings)
- `npm run build`: **passed** (`5.32s`)
- **Total interactive elements scanned:** 423 across 38 `.tsx` files
- **API routes verified:** All `/api/*` calls in `src/api.ts` and components match registered handlers in `frontend/api/router.js` or top-level functions (`health.js`, `leads/capture.js`). **0 `BROKEN-API`** items.
- **Public `href` targets verified:** All local `/privacy.html`, `/terms.html`, `/refund.html`, `/community-guidelines.html`, `/contact.html`, `/guide/index.html`, and `/guide/kai_calisthenics_foundation_guide.pdf` files exist in `frontend/public/`.

## Summary by Classification
| Classification | Count | Notes |
|---|---:|---|
| `WORKS` | 410 | Real state change, modal, navigation, or working API call |
| `NO-OP` | 1 | Silent dead button (`Upgrade Now` on Home banner missing `onClick`) |
| `STUB` | 12 | Placeholder `alert(...)` or hardcoded/simulated output |
| `BROKEN-API` | 0 | All called `/api/*` routes exist |

## Actionable Items (`NO-OP` and `STUB`)
| File | Line | Label | Screen / Modal | Status | Issue |
|---|---:|---|---|---|---|
| `frontend/src/components/FactionHomeScreen.tsx` | 745 | Upgrade Now | Home / Dark Premium Banner | **NO-OP** | Missing onClick={onOpenUpgradeModal} |
| `frontend/src/components/AuthScreen.tsx` | 682 | Forgot? | Auth / Email Login | **STUB** | Fake alert; no password reset endpoint exists |
| `frontend/src/components/FactionHomeScreen.tsx` | 302 | Help (?) | Home / Header | **STUB** | Uses browser alert() instead of in-app help sheet |
| `frontend/src/components/FactionHomeScreen.tsx` | 975 | Water history | Home / Water Intake Card | **STUB** | Hardcoded 1.25L alert |
| `frontend/src/components/FactionHomeScreen.tsx` | 1060 | History (Activity) | Home / Today Activity Card | **STUB** | Fake alert instead of navigating to Workouts/History |
| `frontend/src/components/FactionHomeScreen.tsx` | 1135 | + (Log weight) | Home / Weight Card | **STUB** | Hardcoded 72.0 kg alert instead of opening WheelPickerModal |
| `frontend/src/components/FactionHomeScreen.tsx` | 1142 | History (Weight) | Home / Weight Card | **STUB** | Hardcoded 72kg on 23-Nov alert |
| `frontend/src/components/FactionModals.tsx` | 585 | Pay ₹... (SubscriptionModal) | SubscriptionModal | **STUB** | Simulated payment alert; real payment providers not configured yet |
| `frontend/src/components/FactionModals.tsx` | 1022 | Save Reminders | RemindersModal | **STUB** | Browser alert() on save |
| `frontend/src/components/FactionWorkoutView.tsx` | 2525 | Search | Workouts / Top Bar | **STUB** | Fake alert instead of real search filter |
| `frontend/src/components/FactionWorkoutView.tsx` | 2552 | Edit Workout Days | Workouts / Kebab Menu | **STUB** | Hardcoded days alert |
| `frontend/src/components/FactionWorkoutView.tsx` | 2576 | Workout Goal | Workouts / Kebab Menu | **STUB** | Hardcoded goal alert |
| `frontend/src/components/FactionWorkoutView.tsx` | 2588 | History (Workouts) | Workouts / Kebab Menu | **STUB** | Hardcoded 14 workouts alert |

## Interactive Element Count by File (`WORKS` + flagged)
| File | Interactive Elements |
|---|---:|
| `frontend/src/components/FactionWorkoutView.tsx` | 63 |
| `frontend/src/components/FactionCommunityView.tsx` | 36 |
| `frontend/src/components/FactionHomeScreen.tsx` | 36 |
| `frontend/src/components/FactionModals.tsx` | 35 |
| `frontend/src/components/FactionProfileView.tsx` | 27 |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 19 |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 18 |
| `frontend/src/components/AuthScreen.tsx` | 17 |
| `frontend/src/components/FactionDietView.tsx` | 16 |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 15 |
| `frontend/src/components/kai/HydrationTracker.tsx` | 12 |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 12 |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 11 |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 11 |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 10 |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 10 |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 9 |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 9 |
| `frontend/src/components/kai/AssessmentModal.tsx` | 8 |
| `frontend/src/components/DashboardScreen.tsx` | 6 |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 6 |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 5 |
| `frontend/src/components/kai/BiomechanicsVideoPlayer.tsx` | 4 |
| `frontend/src/components/kai/NutritionMacroCalculator.tsx` | 4 |
| `frontend/src/components/kai/DiagnosticQuestionnaire.tsx` | 3 |
| `frontend/src/components/kai/HunterComboTrackView.tsx` | 3 |
| `frontend/src/components/kai/ScientificSkillLadderView.tsx` | 3 |
| `frontend/src/components/kai/HunterAwakeningModal.tsx` | 2 |
| `frontend/src/components/kai/InstallPwaBanner.tsx` | 2 |
| `frontend/src/components/kai/OverloadAdaptationCard.tsx` | 2 |
| `frontend/src/components/OpeningScreen.tsx` | 2 |
| `frontend/src/App.tsx` | 1 |
| `frontend/src/components/kai/AdBannerSlot.tsx` | 1 |
| `frontend/src/components/kai/DailyHunterQuests.tsx` | 1 |
| `frontend/src/components/kai/MedicalDisclaimer.tsx` | 1 |
| `frontend/src/components/kai/SkillIllustration.tsx` | 1 |
| `frontend/src/components/kai/SkillPathTree.tsx` | 1 |
| `frontend/src/lib/telemetry.tsx` | 1 |

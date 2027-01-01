# KAI Mastery — Interactive Element Audit (`audit/all-buttons`)

> **Audit Status & Scope**
> - **Tested by click-verify in a simulated DOM:** the **10** tests in `frontend/src/lib/buttonAudit.test.tsx` (covering the 14 controls listed in the Stage 2 Resolution Log).
> - **Classified by code reading only:** every other item in the 423-element inventory (listed below as `UNTESTED`).
> - **Not yet verified in a real browser on a device.**
> - **Remaining `window.alert` calls:** `0`.
> - **Preview deployment:** `dpl_L1FkDkmCA7CZsbzrG5W7prdYqtLF` (`READY`, commit `f9e0b6f`).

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

## `localStorage`-Only Persistence Inventory
| Feature / Control | `localStorage` Key(s) | Screen / Component |
|---|---|---|
| Water Intake (`+250 ml`, `+500 ml`, `Enter Water`) | `kai_mastery_hydration_data` | Home (`FactionHomeScreen.tsx`) / `HydrationTracker.tsx` / `ActiveWorkoutScreen.tsx` |
| Weight Log (`Enter Your Weight`) | `kai_mastery_weight_history`, `kai_user_profile` | Home (`FactionHomeScreen.tsx`) |
| Dark / Light Mode Toggle | `kai_theme` | Home (`FactionHomeScreen.tsx`), `App.tsx` |
| Notifications Read / Clear | `kai_notifications_v1` | Home (`FactionHomeScreen.tsx`) |
| Notification Settings (`Save`) | `kai_notification_prefs_v1` | Reminders Modal (`FactionModals.tsx`) |
| Edit Workout Days | `kai_workout_days_v1` | Workouts (`FactionWorkoutView.tsx`) |
| 3D Model Sex (`♂` / `♀`) | `kai_3d_sex` | Workouts (`FactionWorkoutView.tsx`, `TalkToFitPlayer3D.tsx`) |
| Onboarding / Equipment / Profile Edits | `kai_user_profile`, `kai_onboarding_completed` | Onboarding / Workouts (`DashboardScreen.tsx`, `FactionWorkoutView.tsx`) |
| Body Scan / Macro Profile / Daily Meals | `kai_mastery_nutrition_profile_v1`, `kai_body_scan_assessment`, `kai_mastery_logged_meals_today`, `kai_diet_extra_*`, `kai_macros_unlocked_*` | Diet (`FactionDietView.tsx`, `BodyScanAssessmentModal.tsx`, `DailyNutritionScanner.tsx`) |
| Daily Quests | `kai_mastery_daily_quests_v1` | Home / Quests (`DailyHunterQuests.tsx`) |
| Profile Avatar / Bio Link / Public Toggle | `kai_profile_avatar`, `kai_profile_link`, `kai_profile_public` | Profile (`FactionProfileView.tsx`) |
| Medical Disclaimer & PWA Banner | `kai_disclaimer_v1`, `kai_pwa_banner_dismissed` | App Root (`prefs.ts`, `InstallPwaBanner.tsx`) |
| Rewarded Ad Passes | `kai_rewarded_*` | Pro / Feature Gates (`paymentConfig.ts`) |

## Code-Read `WORKS` Items Without Click-Verify Tests (`UNTESTED`: 437)
| File | Line | Label / Aria | Handler / Target | Status |
|---|---:|---|---|---|
| `frontend/src/App.tsx` | 261 | Sign Out / Switch Account | `handleLogout` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 228 | Back | `onBackToIntro` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 277 | SMS to Phone | `() => setOtpTarget('phone')` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 288 | Code to Email | `() => setOtpTarget('email')` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 343 | ) : ( | `handleVerifyOtp` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 361 | Edit Details | `() => setIsOtpStep(false)` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 372 | Resend Code | `handleResendOtp` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 387 | (icon/JSX) | `() => { setMode('register'); setErrorMessage(null);` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 401 | (icon/JSX) | `() => { setMode('login'); setErrorMessage(null);` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 432 | (icon/JSX) | `` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 462 | (icon/JSX) | `handleGoogleAuth` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 511 | (icon/JSX) | `handleRegisterSubmit` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 587 | : | `() => setShowPassword(!showPassword)` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 640 | (icon/JSX) | `` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 655 | (icon/JSX) | `handleLoginSubmit` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 699 | : | `() => setShowLoginPassword(!showLoginPassword)` | **UNTESTED** |
| `frontend/src/components/AuthScreen.tsx` | 710 | ) : ( | `` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 263 | (icon/JSX) | `() => { setIsUpgradeOpen(true); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 296 | Home | `() => { setActiveTab('home'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 321 | Workouts | `() => { setActiveTab('workouts'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 346 | Diet | `() => { setActiveTab('diet'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 371 | Community | `() => { setActiveTab('community'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/DashboardScreen.tsx` | 396 | Profile | `() => { setActiveTab('profile'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 397 | (icon/JSX) | `() => setShowSearchInput(!showSearchInput)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 408 | (icon/JSX) | `() => setShowCreateModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 417 | Filter by My Fitness Circle | `() => setFilterCircleOnly(!filterCircleOnly)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 430 | (icon/JSX) | `() => setFilterSavedOnly(!filterSavedOnly)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 455 | (icon/JSX) | `() => setSearchQuery('')` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 473 | Posts | `() => setActiveTab('posts')` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 484 | Community | `() => setActiveTab('community')` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 501 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 527 | Clear | `() => setFilterSavedOnly(false)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 548 | + Share Milestone | `() => setShowCreateModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 584 | (icon/JSX) | `() => handleToggleFollow(post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 596 | (icon/JSX) | `() => setModerationPostId(post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 634 | (icon/JSX) | `() => handleToggleLike(post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 648 | (icon/JSX) | `() => setActiveCommentsPostId(post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 658 | (icon/JSX) | `() => { showToast('Link copied to clipboard!');` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 669 | Report post | `() => handleReportTarget('post', post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 673 | Block user | `() => handleReportTarget('post', post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 681 | Block user | `() => blockUserById(post.authorId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 685 | (icon/JSX) | `() => blockUserById(post.authorId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 694 | (icon/JSX) | `() => handleToggleBookmark(post.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 750 | Join | `() => showToast(`Joined ${guild.name` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 776 | (icon/JSX) | `() => setShowCreateModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 797 | (icon/JSX) | `() => photoInputRef.current?.click()` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 817 | Remove uploaded photo | `() => setUploadedImageDataUrl(null)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 844 | (icon/JSX) | `handleCreatePost` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 869 | (icon/JSX) | `() => setActiveCommentsPostId(null)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 897 | Report comment | `() => handleReportTarget('comment', c.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 901 | Block user | `() => handleReportTarget('comment', c.id)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 907 | Block user | `() => blockUserById(c.authorId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 911 | (icon/JSX) | `() => blockUserById(c.authorId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 938 | Post | `handleAddComment` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 963 | (icon/JSX) | `() => { showToast('Link copied to clipboard!'); setModerationPostId(nu` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 975 | (icon/JSX) | `() => handleReportPost(moderationPostId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 984 | (icon/JSX) | `() => handleBlockUser(moderationPostId)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 993 | Cancel | `() => setModerationPostId(null)` | **UNTESTED** |
| `frontend/src/components/FactionCommunityView.tsx` | 1027 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 380 | (icon/JSX) | `onBack` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 403 | (icon/JSX) | `() => setView(view === 'meals' ? 'plan_setup' : 'meals')` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 437 | (icon/JSX) | `() => setActivePicker('weight')` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 450 | (icon/JSX) | `() => setActivePicker('height')` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 480 | (icon/JSX) | `() => setGoal(item.id as any)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 521 | (icon/JSX) | `() => setEatType(item.id as any)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 564 | (icon/JSX) | `() => setActivity(act)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 599 | (icon/JSX) | `() => toggleCategory(cat)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 626 | (icon/JSX) | `() => toggleAllergy(all)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 645 | (icon/JSX) | `handleGeneratePlan` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 723 | : | `handleWatchAdForMacros` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 732 | (icon/JSX) | `() => onOpenUpgradeModal?.()` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 774 | Remove food item | `() => handleRemoveFoodEntry(item.id)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 824 | : | `() => toggleLogMeal(meal.id)` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 873 | Re-calculate | `() => setView('plan_setup')` | **UNTESTED** |
| `frontend/src/components/FactionDietView.tsx` | 888 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 283 | (icon/JSX) | `() => { setWorkoutMode(workoutMode === 'Home' ? 'Park' : 'Home'); audi` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 299 | (icon/JSX) | `handleOpenNotifications` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 318 | (icon/JSX) | `() => { setIsDarkMode((prev) => !prev); audioEngine.playTone(isDarkMod` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 377 | See All | `() => onGoToWorkouts()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 411 | START | `() => onGoToWorkouts(3)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 444 | START | `() => onGoToWorkouts(8)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 477 | START | `() => onGoToWorkouts(14)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 497 | See All | `() => onGoToWorkouts()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 510 | (icon/JSX) | `() => setSelectedDayIdx(idx)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 559 | (icon/JSX) | `onOpenOnboarding` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 620 | (icon/JSX) | `() => (onStartWorkout ? onStartWorkout(recommendedLevel) : onGoToWorko` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 640 | (icon/JSX) | `() => (unlocked ? onGoToWorkouts(lvl.level) : onOpenUpgradeModal())` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 673 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 714 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 756 | (icon/JSX) | `handleEarnStreakFreeze` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 776 | See All | `() => onGoToWorkouts()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 804 | Start Now | `() => onGoToWorkouts(recommendedLevel)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 831 | (icon/JSX) | `() => handleAddWater(0.25)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 845 | ))} | `() => setTodayActivityPage(i)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 867 | See All | `onGoToDiet` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 908 | (icon/JSX) | `onGoToDiet` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 952 | See All | `() => onGoToWorkouts()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 966 | (icon/JSX) | `() => onGoToWorkouts(skill.targetLevel)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 989 | ))} | `() => setSkillsPage(i)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1054 | +500 ml | `() => handleAddWater(0.5)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1255 | (icon/JSX) | `() => setIsNotificationsOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1263 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1272 | Close notifications | `handleClearNotifications` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1280 | Close notifications | `() => setIsNotificationsOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1337 | (icon/JSX) | `() => setIsHelpOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1343 | Close help | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1347 | Close help | `() => setIsHelpOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1385 | (icon/JSX) | `() => setIsWaterHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1391 | Close water history | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1395 | Close water history | `() => setIsWaterHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1433 | (icon/JSX) | `() => setIsActivityHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1439 | Close workout history | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1443 | Close workout history | `() => setIsActivityHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1484 | (icon/JSX) | `() => setIsWeightHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1490 | Close weight history | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionHomeScreen.tsx` | 1494 | Close weight history | `() => setIsWeightHistoryOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 117 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 133 | kg | `() => setSelectedUnit('kg')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 142 | lbs | `() => setSelectedUnit('lbs')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 156 | cm | `() => setSelectedUnit('cm')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 165 | ft | `() => setSelectedUnit('ft')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 177 | Close | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 224 | (icon/JSX) | `() => scrollToValue(val)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 245 | Done | `handleDone` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 295 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 316 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 330 | (icon/JSX) | `() => setCurrent(opt.sec)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 362 | (icon/JSX) | `handleContinue` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 430 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 447 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 468 | (icon/JSX) | `() => toggleInjury(item.id)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 505 | (icon/JSX) | `handleFinish` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 588 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 592 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 605 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 710 | (icon/JSX) | `() => setSelectedPlan('annual')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 756 | (icon/JSX) | `() => setSelectedPlan('monthly')` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 801 | ))} | `() => setActiveStoryIdx(dot)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 838 | (icon/JSX) | `() => { const apps: Array<'PhonePe' / 'Google Pay' / 'Paytm' / 'BHIM U` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 857 | (icon/JSX) | `handleStartCheckout` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 886 | (icon/JSX) | `() => setShowCheckoutDrawer(false)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 929 | (icon/JSX) | `() => setPaymentMethod(m.id as any)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 971 | (icon/JSX) | `handleConfirmPayment` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1048 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1067 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1109 | (icon/JSX) | `() => setWorkoutReminderFreq(freq)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1127 | (icon/JSX) | `() => setWorkoutReminderTime(t)` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1223 | (icon/JSX) | `handleSave` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1267 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1277 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/FactionModals.tsx` | 1291 | (icon/JSX) | `() => { onSelectLanguage(lang.name); onClose();` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 138 | (icon/JSX) | `onBack` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 179 | (icon/JSX) | `() => { setGender('Male'); audioEngine.playTone(320, 0.08, 'sine');` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 205 | (icon/JSX) | `() => { setGender('Female'); audioEngine.playTone(320, 0.08, 'sine');` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 301 | Continue | `() => { audioEngine.playTone(350, 0.1, 'sine'); setStep(2); // Go to S` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 326 | (icon/JSX) | `() => setStep(1)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 363 | (icon/JSX) | `() => { setTrainLocation('Park / Bars'); audioEngine.playTone(320, 0.0` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 388 | (icon/JSX) | `() => { setTrainLocation('Home Workout'); audioEngine.playTone(320, 0.` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 421 | (icon/JSX) | `() => setIsEquipmentOpen(true)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 451 | (icon/JSX) | `() => setActivePicker('weight')` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 467 | (icon/JSX) | `() => setActivePicker('height')` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 483 | (icon/JSX) | `() => setActivePicker('age')` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 497 | Finish Setup | `() => { setStep(3); // Go to S4 Setting-up Experience` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 544 | (icon/JSX) | `() => setIsEquipmentOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 566 | (icon/JSX) | `() => toggleEquipment(item)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 586 | Save Equipment | `() => setIsEquipmentOpen(false)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 744 | (icon/JSX) | `() => setPrimarySkill(skill.name)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 762 | Set Goal | `() => { audioEngine.playTone(400, 0.1, 'sine'); setStep(5); // Go to S` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 811 | (icon/JSX) | `() => setWarmUpEnabled(!warmUpEnabled)` | **UNTESTED** |
| `frontend/src/components/FactionOnboardingFlow.tsx` | 827 | Let's Start | `handleFinishAll` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 308 | Change Language | `onOpenLanguageModal` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 318 | Create Progress Post | `() => setShowCreatePostModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 343 | Edit profile photo | `() => avatarInputRef.current?.click()` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 428 | (icon/JSX) | `() => { const clean = linkDraft.trim(); setSocialLink(clean); try { lo` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 447 | (icon/JSX) | `() => { setLinkDraft(socialLink); setShowLinkEditor(true);` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 463 | Edit Profile | `onOpenOnboarding` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 471 | (icon/JSX) | `() => { const next = !isPublicProfile; setIsPublicProfile(next); try {` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 492 | (icon/JSX) | `handleShareProfile` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 508 | (icon/JSX) | `() => setShowCreatePostModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 529 | (icon/JSX) | `() => setShowCreatePostModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 593 | (icon/JSX) | `handleLeaveReview` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 612 | (icon/JSX) | `onOpenUpgradeModal` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 633 | (icon/JSX) | `onOpenNotificationsModal` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 654 | (icon/JSX) | `onOpenOnboarding` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 675 | (icon/JSX) | `onOpenLanguageModal` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 696 | (icon/JSX) | `onLogout` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 712 | (icon/JSX) | `() => { setDeleteInput(''); setDeleteError(null); setShowDeleteModal(t` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 743 | (icon/JSX) | `() => setShowDeleteModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 747 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 753 | (icon/JSX) | `() => setShowDeleteModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 778 | Cancel | `() => setShowDeleteModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 785 | (icon/JSX) | `handleDeleteAccount` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 802 | (icon/JSX) | `() => setShowCreatePostModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 806 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 812 | (icon/JSX) | `() => setShowCreatePostModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 822 | (icon/JSX) | `() => postPhotoInputRef.current?.click()` | **UNTESTED** |
| `frontend/src/components/FactionProfileView.tsx` | 849 | (icon/JSX) | `handlePublishPost` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1804 | Exit workout | `() => { setIsTimerRunning(false); if (autoStartMode === 'warmup') { on` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1832 | Rest timer settings | `() => setShowRestModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1929 | -10s | `() => setTimerSeconds((prev) => Math.max(5, prev - 10))` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1936 | +10s | `() => setTimerSeconds((prev) => prev + 10)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1964 | (icon/JSX) | `handleSkipRestNow` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1974 | (icon/JSX) | `() => { setIsTimerRunning(true); audioEngine.playTone(520, 0.12, 'sine` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1985 | (icon/JSX) | `handleCompleteSetNow` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 1996 | Pause | `() => setIsTimerRunning(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2004 | (icon/JSX) | `handleCompleteSetNow` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2016 | (icon/JSX) | `() => { setIsRestingInterval(false); setActiveExerciseIdx(activeExerci` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2054 | (icon/JSX) | `() => setViewState('list')` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2073 | (icon/JSX) | `() => setOpenAccordion((prev) => (prev ? null : 'instructions'))` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2082 | (icon/JSX) | `() => setShowRestModal(true)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2185 | (icon/JSX) | `() => setDetailTab('video')` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2197 | (icon/JSX) | `() => setDetailTab('muscle')` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2217 | (icon/JSX) | `() => setIsEditingSets(!isEditingSets)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2261 | Decrease reps | `() => handleUpdateReps(-1)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2270 | Increase reps | `() => handleUpdateReps(1)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2281 | Decrease weight | `() => handleUpdateWeight(-1)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2290 | Increase weight | `() => handleUpdateWeight(1)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2301 | } | `() => handleToggleSet(currentExercise.id, s.set)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2324 | (icon/JSX) | `() => setOpenAccordion(openAccordion === 'instructions' ? null : 'inst` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2347 | (icon/JSX) | `() => setOpenAccordion(openAccordion === 'setup' ? null : 'setup')` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2370 | (icon/JSX) | `() => setOpenAccordion(openAccordion === 'cues' ? null : 'cues')` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2393 | (icon/JSX) | `() => setOpenAccordion(openAccordion === 'mistakes' ? null : 'mistakes` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2426 | (icon/JSX) | `() => setActiveExerciseIdx((prev) => Math.max(0, prev - 1))` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2440 | (icon/JSX) | `() => setActiveExerciseIdx((prev) => Math.min(exercises.length - 1, pr` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2453 | (icon/JSX) | `() => { handleToggleSet(currentExercise.id, currentExercise.sets[activ` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2465 | (icon/JSX) | `() => handleLaunchPlayer()` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2491 | Back to Home | `onBack` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2511 | Switch 3D model to male | `() => { setPreferred3DSex('male'); setBodySex('male');` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2524 | Switch 3D model to female | `() => { setPreferred3DSex('female'); setBodySex('female');` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2567 | (icon/JSX) | `() => { setShowKebabMenu(false); setShowDaysModal(true);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2579 | (icon/JSX) | `() => { setShowKebabMenu(false); setShowEquipmentModal(true);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2591 | (icon/JSX) | `() => { setShowKebabMenu(false); setShowGoalModal(true);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2603 | (icon/JSX) | `() => { setShowKebabMenu(false); setShowHistoryModal(true);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2615 | (icon/JSX) | `() => { setShowKebabMenu(false); setCoachMarkStep(1); // Start Coach-M` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2629 | (icon/JSX) | `() => { setShowKebabMenu(false); setShowLanguageModal(true);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2649 | (icon/JSX) | `() => onOpenUpgradeModal?.()` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2658 | (icon/JSX) | `() => { setFlowToWorkoutAfterWarmup(true); handleStartStretchPlayer(0)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2679 | (icon/JSX) | `() => handleStartStretchPlayer(sIdx)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2700 | (icon/JSX) | `(e) => { e.stopPropagation(); handleStartStretchPlayer(sIdx);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2737 | (icon/JSX) | `() => handleOpenDetail(exIdx)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2764 | (icon/JSX) | `(e) => { e.stopPropagation(); handleLaunchPlayer(exIdx);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2776 | Exercise alternatives | `(e) => { e.stopPropagation(); setSwappingExercise(ex);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2825 | (icon/JSX) | `() => setSwappingExercise(null)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2838 | (icon/JSX) | `() => handleSwapExercise(alt)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2864 | Keep Current Exercise | `() => setSwappingExercise(null)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2890 | (icon/JSX) | `() => setShowLanguageModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2910 | (icon/JSX) | `() => setSelectedLanguage(lang.code)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2933 | Save Language | `() => { audioEngine.playChime(); setShowLanguageModal(false);` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2959 | (icon/JSX) | `() => setShowEquipmentModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 2981 | (icon/JSX) | `() => { setUserEquipment((prev) => prev.includes(item) ? prev.filter((` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3007 | (icon/JSX) | `() => { try { const raw = localStorage.getItem('kai_user_profile'); co` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3074 | Skip | `() => setCoachMarkStep(null)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3081 | (icon/JSX) | `() => { audioEngine.playTone(450, 0.08, 'sine'); if (coachMarkStep < 6` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3127 | Exit warm-up | `() => { setIsStretchRunning(false); setActiveStretchIdx(null); if (aut` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3154 | Skip → | `goToMainWorkout` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3201 | (icon/JSX) | `() => { setIsStretchRunning(true); audioEngine.playTone(520, 0.12, 'si` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3213 | Pause warm-up | `() => setIsStretchRunning(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3222 | (icon/JSX) | `() => { handleToggleStretchDone(currentStretch.id); if (activeStretchI` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3260 | Close workout days | `() => setShowDaysModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3264 | Close workout days | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3268 | Close workout days | `() => setShowDaysModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3281 | (icon/JSX) | `() => { const next = active ? workoutDays.filter((x) => x !== d) : [..` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3305 | Done | `() => setShowDaysModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3320 | Close workout goal | `() => setShowGoalModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3324 | Close workout goal | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3328 | Close workout goal | `() => setShowGoalModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3348 | Close | `() => setShowGoalModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3372 | Close workout history | `() => setShowHistoryModal(false)` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3376 | Close workout history | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/FactionWorkoutView.tsx` | 3380 | Close workout history | `() => setShowHistoryModal(false)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 428 | : | `handleToggleMute` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 437 | (icon/JSX) | `() => setShowVideoModal(!showVideoModal)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 444 | End | `onCancel` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 513 | Play Coach Voice | `() => { const cue = getVoiceCueForExercise(currentBlock.name); audioEn` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 534 | (icon/JSX) | `() => audioEngine.playKaiVoice( 'workout_start', 'Warm up wrists, shou` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 553 | Warm-Up Complete — Start Set 1 → | `() => setIsWarmup(false)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 608 | (icon/JSX) | `() => handleLogWaterSip(150)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 630 | : | `() => setIsTimerPaused(!isTimerPaused)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 637 | (icon/JSX) | `() => setRestSecondsRemaining((r) => r + 15)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 644 | Skip Rest → | `() => setIsResting(false)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 666 | (icon/JSX) | `() => setMetronomeActive(!metronomeActive)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 718 | - | `() => setLoggedReps((r) => Math.max(1, r - 1))` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 727 | + | `() => setLoggedReps((r) => r + 1)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 743 | (icon/JSX) | `() => setLoggedEffort(eff)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 763 | (icon/JSX) | `() => setCleanForm(!cleanForm)` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 776 | (icon/JSX) | `handleCompleteSet` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 801 | Stop Safely | `handlePainStop` | **UNTESTED** |
| `frontend/src/components/kai/ActiveWorkoutScreen.tsx` | 854 | (icon/JSX) | `handleFinalClaimAndClose` | **UNTESTED** |
| `frontend/src/components/kai/AdBannerSlot.tsx` | 45 | (icon/JSX) | `onUpgradeClick` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 106 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 145 | (icon/JSX) | `() => { const cur = results[currentTest.id]?.value // 0; setResults({ ` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 166 | (icon/JSX) | `() => { const cur = results[currentTest.id]?.value // 0; setResults({ ` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 206 | (icon/JSX) | `handlePainTrigger` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 218 | Previous | `() => setCurrentTestIndex(currentTestIndex - 1)` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 226 | Next Benchmark | `() => setCurrentTestIndex(currentTestIndex + 1)` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 233 | Calculate My Starting Rank | `calculateAssignment` | **UNTESTED** |
| `frontend/src/components/kai/AssessmentModal.tsx` | 287 | Done & Return to Dojo | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 385 | (icon/JSX) | `handlePlayVoice` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 401 | (icon/JSX) | `() => setSelectedId(ex.id)` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 418 | (icon/JSX) | `() => setActiveTab('form')` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 429 | (icon/JSX) | `() => setActiveTab('muscles')` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 440 | (icon/JSX) | `() => setActiveTab('biomechanics')` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 557 | Front Kinetic Chain | `() => setBodyView('front')` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 567 | Posterior Chain | `() => setBodyView('back')` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 777 | (icon/JSX) | `() => onTestBenchmark(selectedExercise.id)` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsMuscleLab.tsx` | 787 | (icon/JSX) | `() => onLaunchWorkout(selectedExercise.name)` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsVideoPlayer.tsx` | 62 | (icon/JSX) | `togglePlay` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsVideoPlayer.tsx` | 103 | Toggle 0.5x Slow-Motion for form check | `toggleSlowMo` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsVideoPlayer.tsx` | 119 | : | `toggleMute` | **UNTESTED** |
| `frontend/src/components/kai/BiomechanicsVideoPlayer.tsx` | 127 | (icon/JSX) | `toggleFullscreen` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 316 | (icon/JSX) | `() => { stopCamera(); onClose();` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 360 | (icon/JSX) | `handleCapturePhoto` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 385 | (icon/JSX) | `startCamera` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 393 | (icon/JSX) | `() => fileInputRef.current?.click()` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 469 | M | `() => setGender('male')` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 478 | F | `() => setGender('female')` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 515 | (icon/JSX) | `() => setGoal(item.id as any)` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 533 | (icon/JSX) | `runAnalysis` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 656 | (icon/JSX) | `handleApply` | **UNTESTED** |
| `frontend/src/components/kai/BodyScanAssessmentModal.tsx` | 665 | (icon/JSX) | `() => setScanStep('input_and_camera')` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 263 | (icon/JSX) | `handleScanButtonClick` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 307 | : | `handleWatchAdForScan` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 316 | (icon/JSX) | `() => onOpenUpgradeModal?.()` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 340 | Clear food photo | `() => { setPreviewUrl(null); setEstimate(null); setScanError(null);` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 438 | (icon/JSX) | `() => { setMultiplier(m); if (baseGrams > 0) setCustomGrams(String(Mat` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 453 | (icon/JSX) | `handleLogEstimate` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 468 | (icon/JSX) | `() => fileInputRef.current?.click()` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 488 | (icon/JSX) | `() => { audioEngine.playTone(620, 0.08, 'sine'); onAddFood({ name: ite` | **UNTESTED** |
| `frontend/src/components/kai/CalAiFoodScanner.tsx` | 541 | (icon/JSX) | `() => { onAddFood({ name: food.name, serving: food.serving, calories: ` | **UNTESTED** |
| `frontend/src/components/kai/DailyHunterQuests.tsx` | 213 | (icon/JSX) | `() => toggleQuest(quest.id)` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 556 | (icon/JSX) | `handleClearAll` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 640 | (icon/JSX) | `() => setSelectedMeal(meal)` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 668 | Scan Food or Barcode | `handleSimulateScanner` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 701 | ✕ | `() => setScanResult(null)` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 734 | (icon/JSX) | `() => handleApplySwap(scanResult)` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 746 | (icon/JSX) | `() => { handleAddFood(scanResult); setScanResult(null);` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 762 | (icon/JSX) | `() => setFilterCategory('all')` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 772 | (icon/JSX) | `() => setFilterCategory('bad_swaps')` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 782 | Clean Calisthenics Foods ⚡ | `() => setFilterCategory('clean')` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 815 | (icon/JSX) | `() => { if (food.isBad) { setScanResult(food);` | **UNTESTED** |
| `frontend/src/components/kai/DailyNutritionScanner.tsx` | 872 | Remove Item | `() => handleRemoveLog(item.logId)` | **UNTESTED** |
| `frontend/src/components/kai/DiagnosticQuestionnaire.tsx` | 106 | (icon/JSX) | `handleAnswerYes` | **UNTESTED** |
| `frontend/src/components/kai/DiagnosticQuestionnaire.tsx` | 114 | (icon/JSX) | `handleAnswerNo` | **UNTESTED** |
| `frontend/src/components/kai/DiagnosticQuestionnaire.tsx` | 185 | (icon/JSX) | `handleConfirmFocusSkill` | **UNTESTED** |
| `frontend/src/components/kai/HunterAwakeningModal.tsx` | 70 | Replay Voice Alert | `handlePlayVoice` | **UNTESTED** |
| `frontend/src/components/kai/HunterAwakeningModal.tsx` | 121 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/HunterComboTrackView.tsx` | 164 | (icon/JSX) | `() => setSelectedComboId(combo.id)` | **UNTESTED** |
| `frontend/src/components/kai/HunterComboTrackView.tsx` | 198 | (icon/JSX) | `() => onLaunchComboWorkout(activeCombo)` | **UNTESTED** |
| `frontend/src/components/kai/HunterComboTrackView.tsx` | 285 | (icon/JSX) | `() => onLaunchComboWorkout(activeCombo)` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 131 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 169 | (icon/JSX) | `() => { setRegion('IN'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 183 | (icon/JSX) | `() => { setRegion('INTL'); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 208 | (icon/JSX) | `() => { setSelectedTier(tier.id); audioEngine.playChime();` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 309 | (icon/JSX) | `handleCheckout` | **UNTESTED** |
| `frontend/src/components/kai/HunterProPassModal.tsx` | 349 | [Test Sandbox Unlock] | `handleSandboxInstantUnlock` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 283 | Adjust Daily Water Target | `() => setIsEditingGoal(!isEditingGoal)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 293 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 314 | (icon/JSX) | `() => handleSaveGoal(preset)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 338 | Set Goal | `() => handleSaveGoal(parseInt(customGoalInput, 10) // recommendedGoal)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 367 | Drink 250ml | `() => { handleAddWater(250); setShowAlertBanner(false);` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 376 | (icon/JSX) | `() => setShowAlertBanner(false)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 477 | (icon/JSX) | `() => handleAddWater(-250)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 485 | Reset daily water count | `handleReset` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 505 | (icon/JSX) | `() => handleAddWater(item.ml)` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 551 | (icon/JSX) | `toggleReminders` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 573 | Test Hydration Audio & Visual Alert | `() => { setShowAlertBanner(true); audioEngine.playWaterDrop(); audioEn` | **UNTESTED** |
| `frontend/src/components/kai/HydrationTracker.tsx` | 588 | (icon/JSX) | `() => { audioEngine.speakKai( percentage >= 100 ? 'Hydration master st` | **UNTESTED** |
| `frontend/src/components/kai/InstallPwaBanner.tsx` | 89 | Dismiss | `handleInstallClick` | **UNTESTED** |
| `frontend/src/components/kai/InstallPwaBanner.tsx` | 96 | Dismiss | `handleDismiss` | **UNTESTED** |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 32 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 36 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 53 | Close | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 87 | (icon/JSX) | `() => setHadPain((v) => !v)` | **UNTESTED** |
| `frontend/src/components/kai/LevelUpExplainerModal.tsx` | 130 | Done | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/MedicalDisclaimer.tsx` | 50 | (icon/JSX) | `handleAccept` | **UNTESTED** |
| `frontend/src/components/kai/NutritionMacroCalculator.tsx` | 239 | (icon/JSX) | `() => setIsEditing(!isEditing)` | **UNTESTED** |
| `frontend/src/components/kai/NutritionMacroCalculator.tsx` | 317 | (icon/JSX) | `() => saveProfile({ ...profile, goal: g.id as any` | **UNTESTED** |
| `frontend/src/components/kai/NutritionMacroCalculator.tsx` | 345 | (icon/JSX) | `() => saveProfile({ ...profile, dietStyle: d.id as any` | **UNTESTED** |
| `frontend/src/components/kai/NutritionMacroCalculator.tsx` | 472 | (icon/JSX) | `() => { setActiveMealTab(tab.id as any); audioEngine.playTone(550, 0.0` | **UNTESTED** |
| `frontend/src/components/kai/OverloadAdaptationCard.tsx` | 59 | (icon/JSX) | `handleAccept` | **UNTESTED** |
| `frontend/src/components/kai/OverloadAdaptationCard.tsx` | 66 | Keep Current | `() => setIsDismissed(true)` | **UNTESTED** |
| `frontend/src/components/kai/ScientificSkillLadderView.tsx` | 52 | (icon/JSX) | `onRetakeDiagnostic` | **UNTESTED** |
| `frontend/src/components/kai/ScientificSkillLadderView.tsx` | 70 | (icon/JSX) | `() => { if (isProLevel && !isPro) { setIsPaywallOpen(true);` | **UNTESTED** |
| `frontend/src/components/kai/ScientificSkillLadderView.tsx` | 124 | (icon/JSX) | `(e) => { e.stopPropagation(); setIsPaywallOpen(true);` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 183 | (icon/JSX) | `() => { stopCameraStream(); onClose();` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 217 | (icon/JSX) | `() => setTestMode('ai_pose')` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 229 | (icon/JSX) | `() => setTestMode('stopwatch')` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 275 | (icon/JSX) | `handleStartCamera` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 318 | (icon/JSX) | `handleStartAttempt` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 374 | Turn On Camera | `handleStartCamera` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 409 | - | `() => handleManualIncrement(-1)` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 416 | +1 Rep | `() => handleManualIncrement(1)` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 427 | (icon/JSX) | `handleFinishAttempt` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 487 | (icon/JSX) | `handleClaimReward` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 525 | Retry Test | `handleStartAttempt` | **UNTESTED** |
| `frontend/src/components/kai/SkillBenchmarkModal.tsx` | 532 | Back to Training | `() => { stopCameraStream(); onClose();` | **UNTESTED** |
| `frontend/src/components/kai/SkillIllustration.tsx` | 63 | (icon/JSX) | `(e) => { if (onUnlockClick) { e.stopPropagation(); onUnlockClick();` | **UNTESTED** |
| `frontend/src/components/kai/SkillPathTree.tsx` | 50 | (icon/JSX) | `() => { setSelectedStage(stage); onSelectStage?.(stage);` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 189 | Reset 3D camera | `handleResetView` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 202 | ♂ Male | `() => handleToggleSex('male')` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 213 | ♀ Female | `() => handleToggleSex('female')` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 253 | : | `handleTogglePlay` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 274 | ))} | `() => handleSpeedChange(s)` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 291 | All Muscles | `() => handleSelectMuscle(0)` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 303 | (icon/JSX) | `() => handleSelectMuscle(idx + 1)` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 327 | Clear | `handleClearMistake` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 341 | (icon/JSX) | `() => handleSelectMistake(mk.id, active ? !showWrongForm : true)` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 366 | ✗ Wrong Form | `() => handleSelectMistake(activeMistakeId, true)` | **UNTESTED** |
| `frontend/src/components/kai/TalkToFitPlayer3D.tsx` | 377 | ✓ Good Form | `() => handleSelectMistake(activeMistakeId, false)` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 111 | (icon/JSX) | `onClose` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 130 | (icon/JSX) | `() => toggleDay(idx)` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 154 | (icon/JSX) | `() => setDuration(mins)` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 179 | (icon/JSX) | `() => toggleEquipment(item.id)` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 202 | : | `() => { const nextMuted = audioEngine.toggleMute(); setIsAudioMuted(ne` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 219 | Hide numbers | `() => { const next = !hideNumbers; setHideNumbers(next); setHideNumber` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 224 | (icon/JSX) | `() => { const next = !hideNumbers; setHideNumbers(next); setHideNumber` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 240 | (icon/JSX) | `handleExportData` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 279 | (icon/JSX) | `handleDeleteAccount` | **UNTESTED** |
| `frontend/src/components/kai/TrainingSettingsModal.tsx` | 291 | (icon/JSX) | `handleSave` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 523 | (icon/JSX) | `handleSubmit` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 629 | Select Country Code | `() => setIsCountryPickerOpen(!isCountryPickerOpen)` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 712 | (icon/JSX) | `() => setCountrySearch('')` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 727 | (icon/JSX) | `() => { setSelectedCountry(country); setIsCountryPickerOpen(false); se` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 763 | ) : ( | `` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 950 | (icon/JSX) | `() => setSpotlightIndex(item.idx)` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1006 | (icon/JSX) | `() => { setSelectedBlueprintLevel(skill.level); audioEngine.playTone(4` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1158 | (icon/JSX) | `() => setSelectedBlueprintLevel(null)` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1162 | (icon/JSX) | `(e) => e.stopPropagation()` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1182 | Close workout blueprint | `() => setSelectedBlueprintLevel(null)` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1203 | (icon/JSX) | `() => setPreviewGender(previewGender === 'Male' ? 'Female' : 'Male')` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1210 | (icon/JSX) | `() => setPreviewSkillTier( previewSkillTier === 'Complete Beginner' ? ` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1226 | - | `() => setPreviewWeight((w) => Math.max(45, w - 5))` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1228 | + | `() => setPreviewWeight((w) => Math.min(130, w + 5))` | **UNTESTED** |
| `frontend/src/components/MasterGuideLandingPage.tsx` | 1230 | (icon/JSX) | `() => setPreviewLocation(previewLocation === 'Park / Bars' ? 'Home Wor` | **UNTESTED** |
| `frontend/src/components/OpeningScreen.tsx` | 45 | Click anywhere to replay animation | `handleReplay` | **UNTESTED** |
| `frontend/src/components/OpeningScreen.tsx` | 94 | START ASSESSMENT → | `handleStart` | **UNTESTED** |
| `frontend/src/lib/telemetry.tsx` | 96 | Reload App | `() => window.location.reload()` | **UNTESTED** |

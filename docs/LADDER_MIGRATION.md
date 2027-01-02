# KAI Mastery — 17-Level (`main`) to 24-Level (`feat/pose-check`) Ladder Migration Plan

**Branch:** `feat/pose-check`  
**Status:** Paused before Step 3 (awaiting production counts from owner). No badges wired.  
**Free Tier Policy on `feat/pose-check`:** `FREE_MAX_LEVEL = 5` (reverted from `6`; pricing copy untouched).

---

## 1. 17-Level (`main`) -> 24-Level (`feat/pose-check`) Skill Mapping & Progress Rules

| `main` Lvl | `main` Skill ID | `main` Name | `feat/pose-check` Lvl | `feat/pose-check` ID | `feat/pose-check` Name | Migration Rule for Existing Progress | Access Impact (at `FREE_MAX_LEVEL = 5`) |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **1** | `push_up` | The Kinetic Foundation (E-Rank Base) | **1** | `push_up` | Push-Up & Kinetic Base | **Keep level** (L1 -> L1) | None (Free -> Free) |
| **2** | `scapular_conditioning` | Scapular Control & Joint Armor | **2** | `scapular_conditioning` | Scapular Control & Joint Armor | **Keep level** (L2 -> L2) | None (Free -> Free) |
| **3** | `pull_up_and_dips` | The Vertical Pillars (Pull-Up & Dips) | **3** | `pull_up_and_dips` | The Vertical Pillars (Pull-Up & Dips) | **Keep level** (L3 -> L3) | None (Free -> Free) |
| **4** | `crow_and_leverage` | Leverage & Inversion Foundations | **4** | `crow_and_leverage` | Leverage & Inversion Foundations | **Keep level** (L4 -> L4) | None (Free -> Free) |
| **5** | `elbow_lever_and_hang` | Horizontal Equilibrium (Elbow Lever & German Hang) | **6** | `elbow_lever_and_hang` | L-Sit & Elbow Lever | **Move to new level** (L5 -> L6) *or grandfather L5* | **LOSE ACCESS** if moved to L6 (was Free at L5; L6 is Pro when `FREE_MAX_LEVEL = 5`) |
| **6** | `l_sit_compression` | Core Compression & Wall Handstand | **5** | `l_sit_compression` | Wall Handstand & Core Compression | **Move to new level** (L6 -> L5) | **GAIN ACCESS** (was Pro at L6; L5 is Free when `FREE_MAX_LEVEL = 5`) |
| **7** | `back_lever_and_pistol` | Full Back Lever & Pistol Squat Mastery | **11** | `back_lever_and_pistol` | Straddle Front Lever & Adv. Planche | **Move to new level** (L7 -> L11) | None (Pro -> Pro) |
| **8** | `handstand_and_dragon_flag` | Freestanding Handstand & Bruce Lee Core | **8** | `handstand_and_dragon_flag` | Freestanding Handstand & Bruce Lee Core | **Keep level** (L8 -> L8) | None (Pro -> Pro) |
| **9** | `muscle_up_and_straddle_fl` | The Bar Muscle-Up & Straddle Lever | **7** | `muscle_up_and_straddle_fl` | Bar Muscle-Up & Nordic Strength | **Move to new level** (L9 -> L7) | None (Pro -> Pro) |
| **10** | `freestanding_hspu_and_vsit` | Freestanding HSPU & The V-Sit | **10** | `freestanding_hspu_and_vsit` | Freestanding HSPU & V-Sit | **Keep level** (L10 -> L10) | None (Pro -> Pro) |
| **11** | `front_lever_and_human_flag` | The Front Horizon & The Human Flag | **15** | `front_lever_and_human_flag` | Full Front Lever & FL Rows | **Move to new level** (L11 -> L15) | None (Pro -> Pro) |
| **12** | `straddle_planche_and_fl_rows` | The Planche Awakening & Dynamic Lever | **16** | `straddle_planche_and_fl_rows` | Human Flag & Lateral Power | **Move to new level** (L12 -> L16) | None (Pro -> Pro) |
| **13** | `one_arm_pullup_and_manna` | Unilateral Pull & Manna Compression | **17** | `one_arm_pullup_and_manna` | Straddle Planche & 90-Degree Push-Up | **Move to new level** (L13 -> L17) | None (Pro -> Pro) |
| **14** | `full_planche_and_hefesto` | The Full Planche & The Hefesto | **19** | `full_planche_and_hefesto` | The Full Planche & The Hefesto | **Move to new level** (L14 -> L19) | None (Pro -> Pro) |
| **15** | `iron_cross_and_planche_pushups` | Ring Crosses & Planche Dynamics | **21** | `iron_cross_and_planche_pushups` | Ring Crosses & Planche Dynamics | **Move to new level** (L15 -> L21) | None (Pro -> Pro) |
| **16** | `maltese_and_two_finger_pushup` | The Maltese & Bruce Lee Fingertip Armor | **REMOVED** | `shadow_monarch_apex` (merged) | Merged into L24 (`Maltese, Victorian & Apex Feats`) | **Map to `shadow_monarch_apex` (L24)** or reset to Stage 4 start (`full_planche_and_hefesto` L19) | None (Pro -> Pro); ID no longer exists in `skill_ladder.json` |
| **17** | `shadow_monarch_apex` | The Shadow Monarch Apex (Anime God-Tier) | **24** | `shadow_monarch_apex` | Maltese, Victorian & Apex Feats | **Move to new level** (L17 -> L24) | None (Pro -> Pro) |

### New IDs Added in the 24-Level Ladder (Not in `main`)
- L9 `tuck_planche_dragon_pistol`, L12 `hollowback_handstand_press`, L13 `one_arm_pushup_tuck_fl`, L14 `one_arm_elbow_lever_back_lever`, L18 `one_arm_pullup_elite`, L20 `planche_press_handstand`, L22 `one_arm_handstand_manna`, L23 `one_arm_muscle_up_oaf`.

---

## 2. Affected Production Users (Counts Only)
> *Pending read-only counts from owner (do not query production directly from this environment).*

| Metric | Count |
| :--- | :---: |
| Total production users | *Pending owner input* |
| Users on `push_up` .. `crow_and_leverage` (L1–L4, unchanged) | *Pending owner input* |
| Users on `elbow_lever_and_hang` (L5 -> L6, potential free-tier loss at `FREE_MAX_LEVEL = 5`) | *Pending owner input* |
| Users on `l_sit_compression` (L6 -> L5, potential free-tier gain at `FREE_MAX_LEVEL = 5`) | *Pending owner input* |
| Users on `maltese_and_two_finger_pushup` (removed ID) | *Pending owner input* |
| Users on other moved IDs (`L7–L15`, `L17`) | *Pending owner input* |

---

## 3. Files Hard-Coding `5` or `6` (Free Tier / Stage Boundary)

| File | Line / Symbol | Current Value | Notes |
| :--- | :--- | :---: | :--- |
| `frontend/src/lib/paymentConfig.ts` | `FREE_MAX_LEVEL` | **`5`** *(set back from 6)* | Source of truth for client gating. |
| `frontend/api/_lib/turso.js` | `FREE_MAX_LEVEL` | **`5`** *(set back from 6)* | Source of truth for server gating. |
| `frontend/src/lib/talktofitMap.ts` | Line 172 (`return level <= 6;`) | **`6`** (hardcoded) | **Flagged:** should reference `FREE_MAX_LEVEL` instead of `6`. |
| `frontend/src/lib/personalizedWorkoutEngine.ts` | Line 1303 (`Stage 1: Free • L1–L6`) | **`6`** (hardcoded string) | **Flagged:** UI label says `L1–L6` even when `FREE_MAX_LEVEL = 5`. |
| `frontend/src/lib/personalizedWorkoutEngine.ts` | Line 1949 (`clampedLevel <= 6 ? 1 : ...`) | **`6`** (hardcoded) | Stage 1 upper bound (6 levels per stage). |
| `frontend/src/lib/proAccess.test.ts` | Line 37–43 | **`5`** *(updated from 6)* | Boundary unit test for `FREE_MAX_LEVEL`. |
| `frontend/src/lib/buttonAudit.test.tsx` | Line 511 (`L1-L5 free vs L6+ Pro`) | **`5`** *(updated from 6)* | Home Skill Levels gating click-test. |

---

## 4. Files Referencing the Old 17-Level Structure

| File | Reference |
| :--- | :--- |
| `frontend/src/lib/personalizedWorkoutEngine.ts` | `ALL_17_LEVEL_WORKOUTS` (line 236), `LEVEL_TO_BASE_BLUEPRINT` fallback `Math.min(17, item.level)` (line 1332) |
| `frontend/src/lib/personalizedWorkoutEngine.test.ts` | `expect(ALL_17_LEVEL_WORKOUTS.length).toBe(17)` (lines 3, 11–13) |
| `frontend/src/components/MasterGuideLandingPage.tsx` | `"The 17-Level Master Calisthenics Ladder"` / `"17-Level Master Showcase Grid"` (lines 985, 994, 1001) |
| `frontend/src/components/FactionProfileView.tsx` | `"Active Tier 1–17 Calisthenics Vault"` (line 671) |
| `frontend/src/components/FactionHomeScreen.tsx` | `"Levels {FREE_MAX_LEVEL + 1}–17 require Pro"` (line 1034) |
| `frontend/src/components/FactionWorkoutView.tsx` | Comment `// Selected Curriculum Level (1–17)` (line 1389) |

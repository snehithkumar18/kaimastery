# KAI Mastery — Pose Check Engine Inventory & Target Matrix

**Source Project:** `C:\Users\NEHITH\Documents\shipathon` (`trainr-ai` v1.0.0)  
**Target Branch:** `feat/pose-check` (branched from `audit/all-buttons`)  
**Level Source Verification:** `frontend/src/content/skill_ladder.json` — **24 levels** (last commit `056cfd6`, `2027-01-02 10:30:18 +0530`). Matches `ALL_24_LEVEL_WORKOUTS` shown on `FactionHomeScreen.tsx` (Levels 1–24 across Stages 1–4).

---

## Wording & Medical Disclaimer Policy
- Every user-facing string in the pose check feature must say **"starting-position check"** or **"readiness check"** — never `"mastered"` or `"completed skill"`.
- Required disclaimer on the check screen:  
  `"This check confirms a starting position. It is not medical advice."`

---

## 1. TRAINR AI File Inventory

| File (in `C:\Users\NEHITH\Documents\shipathon`) | Responsibility | Portable to Web? | Notes |
| :--- | :--- | :--- | :--- |
| `src/services/webPosePipeline.ts` | Browser `getUserMedia`, MediaPipe Pose (`window.Pose` from jsDelivr CDN), 13-keypoint `LANDMARK_MAP`, `requestAnimationFrame` fallback | **Yes** | Pure Web APIs (`HTMLVideoElement`, `navigator.mediaDevices`). Update keypoint type import to ported `types.ts`. |
| `src/services/poseEstimation.ts` | `calculateJointAngle(A, B, C)`, `analyzeJointAngles()`, exercise form rules | **Yes** | Pure TypeScript math. Port `calculateJointAngle` & angle helpers; replace hard-coded `squat`/`pushup` switch with generic `PoseTargetDefinition` evaluator. |
| `src/services/repCountingEngine.ts` | `KeypointName` (13 landmarks), `Keypoint`, `Keypoints`, EMA smoothing (`RepCountingEngine.smoothKeypoints`) | **Yes** | Pure TypeScript. Port types & EMA smoother (`alpha = 0.65`); exclude squat rep-counting state. |
| `src/types/pose.ts` | `Keypoint`, `JointAngleResult`, `FormFeedback`, `ExerciseType` | **Partial** | Port `Keypoint` & `JointAngleResult`; replace `ExerciseType` / `WorkoutSession` with generic `PoseTargetDefinition`. |
| `src/components/SkeletonOverlay.tsx` | Draws 12 skeleton bones + joint circles with good/warning/error colors | **Yes (adapt)** | Uses `react-native-svg` (`<Svg>`, `<Line>`, `<Circle>`); replace with standard web `<svg>`, `<line>`, `<circle>`. |
| `app/(tabs)/camera.tsx` | Expo camera screen, MediaPipe `<script>` CDN loader, squat rep state machine, voice coach | **Partial (reference)** | Exclude Expo/RN UI, squat rep counter, RevenueCat, Dodo, voice coach. Reuse only the jsDelivr `<script>` loader pattern. |
| `src/services/nativePosePipeline.ts` | Native TFJS MoveNet (`@tensorflow/tfjs`, `@tensorflow-models/pose-detection`) | **No** | Native-only (`typeof window === 'undefined'`), not needed for web/TWA. |

### Dependencies & CSP Check
- **NPM Packages:** Zero new npm packages added. MediaPipe Pose & Camera Utils load from jsDelivr CDN (`https://cdn.jsdelivr.net/npm/@mediapipe/pose/`, `https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/`) via `<script>` tags, matching TRAINR AI.
- **CSP / `vercel.json`:** Checked `frontend/vercel.json`, root `vercel.json`, and `frontend/index.html` — no `Content-Security-Policy` header is set, so `https://cdn.jsdelivr.net` is not blocked.

---

## 2. Beginner Achievability Review (Levels 1–6)

All six free-tier levels use a **3-second** hold (`holdSeconds: 3`), which is long enough to filter accidental frame noise while short enough that beginners do not fatigue before starting their workout:

1. **Level 1 (`push_up` — Push-Up):** High plank starting position (`3s`). Flagged tight elbow `155°` -> widened to **`150°–180°`** (elbows) and **`155°–180°`** (hips) so 2D camera perspective and a natural soft elbow don't fail beginners.
2. **Level 2 (`scapular_conditioning` — Inverted Row & Dips):** Straight-arm support/hang ready posture (`3s`). **`150°–180°`** (elbows) and **`150°–180°`** (hips) accommodate slight beginner hip/elbow variance.
3. **Level 3 (`pull_up_and_dips` — Pull-Up):** Active overhead hang / bar-grip setup (`3s`). Flagged tight `155°` overhead angle -> widened to **`140°–180°`** (overhead shoulder) and **`145°–180°`** (elbows) for beginners with tight lats/shoulders.
4. **Level 4 (`crow_and_leverage` — Crow Pose):** Bent-arm tripod / squat prep (`3s`). Flagged tight `85°–135°` elbow / `40°–95°` knee -> widened to **`80°–145°`** (elbows) and **`35°–105°`** (knees) so beginners with stiff hips/wrists can pass the starting position reliably.
5. **Level 5 (`l_sit_compression` — Wall Handstand):** Wall handstand line (`3s`). Flagged tight `155°` body line -> widened to **`150°–180°`** (elbows) and **`145°–180°`** (body line) to allow slight beginner lower-back arch against the wall.
6. **Level 6 (`elbow_lever_and_hang` — L-Sit & Elbow Lever):** Seated L-sit compression prep (`3s`). Flagged tight `155°` knee lockout -> widened to **`65°–115°`** (hips) and **`145°–180°`** (knees) so beginners with tight hamstrings are not blocked by a strict `180°` leg lock.

---

## 3. Low-Confidence Policy (Levels 11–12 & 14–24)

**Decision:** Levels **11–12** and **14–24** are marked `LOW-CONFIDENCE` (due to 2D phone-camera self-occlusion, ring/pole/high-bar framing, or extreme inversion/arch ambiguity). They **do not** auto-award a badge from the camera, **no guessed tolerances** are defined for them, and the UI displays `"Video review or self-report coming soon."`

---

## 4. Target Definitions Table (All 24 Levels)

| Level | `skill_ladder.json` `id` | Primary Skill | Status / Confidence | Target Starting Position | Joints Measured `[A, Vertex, C]` | Angle Range (deg) | Hold (s) |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **1** | `push_up` | Push-Up | **HIGH** | High plank ready position | `shoulder–elbow–wrist`, `shoulder–hip–ankle` | `150°–180°`, `155°–180°` | 3s |
| **2** | `scapular_conditioning` | Inverted Row & Dips | **HIGH** | Straight-arm support / hang ready | `shoulder–elbow–wrist`, `shoulder–hip–knee` | `150°–180°`, `150°–180°` | 3s |
| **3** | `pull_up_and_dips` | Pull-Up | **MEDIUM** | Active overhead bar-grip hang | `hip–shoulder–elbow`, `shoulder–elbow–wrist` | `140°–180°`, `145°–180°` | 3s |
| **4** | `crow_and_leverage` | Crow Pose | **MEDIUM** | Bent-arm tripod / squat prep | `shoulder–elbow–wrist`, `hip–knee–ankle` | `80°–145°`, `35°–105°` | 3s |
| **5** | `l_sit_compression` | Wall Handstand | **MEDIUM** | Wall handstand line | `shoulder–elbow–wrist`, `shoulder–hip–ankle` | `150°–180°`, `145°–180°` | 3s |
| **6** | `elbow_lever_and_hang` | L-Sit & Elbow Lever | **HIGH** | Seated L-sit / compression prep | `shoulder–hip–knee`, `hip–knee–ankle` | `65°–115°`, `145°–180°` | 3s |
| **7** | `muscle_up_and_straddle_fl` | Bar Muscle-Up | **MEDIUM** | False-grip hang / chest-pull setup | `shoulder–elbow–wrist`, `hip–shoulder–elbow` | `145°–180°`, `140°–180°` | 3s |
| **8** | `handstand_and_dragon_flag` | Freestanding Handstand | **MEDIUM** | Straight vertical handstand line | `shoulder–elbow–wrist`, `shoulder–hip–ankle` | `160°–180°`, `160°–180°` | 3s |
| **9** | `tuck_planche_dragon_pistol` | Tuck Planche | **MEDIUM** | Protracted lean with tucked knees | `shoulder–elbow–wrist`, `shoulder–hip–knee` | `155°–180°`, `40°–90°` | 3s |
| **10** | `freestanding_hspu_and_vsit` | Handstand Push-Up | **MEDIUM** | Top handstand lockout position | `shoulder–elbow–wrist`, `shoulder–hip–ankle` | `160°–180°`, `160°–180°` | 3s |
| **11** | `back_lever_and_pistol` | Straddle Front Lever | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **12** | `hollowback_handstand_press` | Hollowback Handstand | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **13** | `one_arm_pushup_tuck_fl` | One-Arm Push-Up | **MEDIUM** | Wide-stance single-arm plank | `shoulder–elbow–wrist`, `shoulder–hip–ankle` | `150°–180°`, `155°–180°` | 3s |
| **14** | `one_arm_elbow_lever_back_lever` | One-Arm Elbow Lever | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **15** | `front_lever_and_human_flag` | Full Front Lever | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **16** | `straddle_planche_and_fl_rows` | Human Flag | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **17** | `one_arm_pullup_and_manna` | Straddle Planche | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **18** | `one_arm_pullup_elite` | One-Arm Pull-Up | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **19** | `full_planche_and_hefesto` | Full Planche | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **20** | `planche_press_handstand` | Planche Press to Handstand | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **21** | `iron_cross_and_planche_pushups` | Iron Cross | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **22** | `one_arm_handstand_manna` | One-Arm Handstand | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **23** | `one_arm_muscle_up_oaf` | One-Arm Muscle-Up | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |
| **24** | `shadow_monarch_apex` | Maltese & Victorian Cross | **DISABLED (LOW-CONFIDENCE)** | *Video review or self-report coming soon.* | — | — | — |

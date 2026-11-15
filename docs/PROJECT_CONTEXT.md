# KAI MASTERY — Project Context (Living Blueprint)

## 1. Product Vision
A personalized anime calisthenics progression coach guided by **KAI**, your anime calisthenics sensei.
**Promise**: *"Know your level. Follow your next step. Master your skill."*

## 2. Core Loop
1. **Choose Skill**: (V1 Focus: First Strict Pull-Up; followed by Muscle-Up, Handstand, L-Sit).
2. **Onboarding & Safety Check**: Immediate screening for joint pain, impingement, or medical limits.
3. **Baseline Assessment**: Objective test of hang endurance, scapular depression, and pulling strength.
4. **Explainable Stage Assignment**: Deterministic placement into Kai Mastery Ranks with clear "why" evidence.
5. **Adaptive Weekly Plan**: Auto-tailored to user days, equipment, and session length.
6. **Active Workout & Form Calibration**: Big glanceable timer, anime form cues, zero-friction logging, and immediate "Something Hurts" regression.
7. **Progressive Overload & Retesting**: Evidence-driven volume adjustments and stage promotions.

## 3. Tech Stack & Architecture
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons.
- **Backend & Database**: Local SQLite (`kai mastery app/backend/kai_mastery.db`) managed via native `node:sqlite` + Express API (JWT auth & bcrypt).
- **Video & Media Engine**: Remotion programmatic anime calisthenics engine, rendering looping 4:5 and 9:16 form cues with muscle highlights.
- **Progression Engine**: 100% pure TypeScript in `src/domain` (no LLM hallucinations, pure deterministic biomechanical rules).

## 4. Design System Tokens (Electric Violet / "Gym-Tech" Luxury)
- **Primary Accent**: Electric Violet `#7C3AED` / Royal Indigo `#6D28D9`
- **Gradients**: `linear-gradient(135deg, #6D28D9 0%, #7C3AED 50%, #8B5CF6 100%)`
- **Canvas / Surfaces**:
  - Background Canvas: Soft Lavender `#F4F3F9`
  - Card Surface: Pure White `#FFFFFF` with `rounded-[2rem]` (32px) or `rounded-[2.5rem]` (40px)
  - High-Contrast Buttons & Badges: Obsidian Slate `#111827`
- **Functional Metric Accents**:
  - Fire & Streak Orange: `#F97316` / `#FB923C`
  - Biomechanics / Active Form Emerald: `#10B981` / `#22C55E`
  - Heart Rate / Discomfort Crimson: `#EF4444` / `#EC4899`
  - Time / Countdown Cyan: `#0EA5E9` / `#38BDF8`
  - Mastery Rank Gold: `#F59E0B` / `#FEF3C7`

## 5. Non-Negotiable Rules
1. **Deterministic Logic**: Stage and plan assignments come ONLY from pure TypeScript in `src/domain` using versioned JSON from `src/content`.
2. **Safety Gates Run First**: Joint pain or medical flags immediately pause advancement and route to safe regressions.
3. **KAI as the Hero**: KAI accompanies the trainee as their anime mentor, giving encouraging, direct, and calm feedback.
4. **Explainable "Why"**: Every stage assignment and exercise substitution gives an honest, human-readable reason.
5. **Local Data First**: Complete functionality with offline persistence and local project SQLite archiving.

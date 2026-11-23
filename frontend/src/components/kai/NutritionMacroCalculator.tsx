import React, { useState, useEffect, useMemo } from 'react';
import {
  Utensils,
  Flame,
  Sliders,
  Sparkles
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface NutritionProfile {
  age: number;
  gender: 'male' | 'female';
  weightKg: number;
  heightCm: number;
  activityLevel: 'sedentary' | 'moderate' | 'active';
  goal: 'cut' | 'recomp' | 'hypertrophy';
  dietStyle: 'nonveg' | 'veg' | 'vegan';
  customCalorieOffset?: number;
}

interface MacroBreakdown {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  bmr: number;
  tdee: number;
}

const STORAGE_KEY = 'kai_mastery_nutrition_profile_v1';

const DEFAULT_PROFILE: NutritionProfile = {
  age: 23,
  gender: 'male',
  weightKg: 70,
  heightCm: 175,
  activityLevel: 'moderate',
  goal: 'cut',
  dietStyle: 'nonveg'
};

export const NutritionMacroCalculator: React.FC<{ isCompact?: boolean; onEdit?: () => void }> = ({
  isCompact = false
}) => {
  const [profile, setProfile] = useState<NutritionProfile>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [activeMealTab, setActiveMealTab] = useState<'breakfast' | 'lunch' | 'preworkout' | 'dinner'>('breakfast');

  // Load saved profile on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch (_) {}
  }, []);

  const saveProfile = (newProfile: NutritionProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
    } catch (_) {}
    audioEngine.playTone(880, 0.1, 'sine');
  };

  // Scientific Calisthenics Macro Calculation Engine
  const macros: MacroBreakdown = useMemo(() => {
    const { age, gender, weightKg, heightCm, activityLevel, goal } = profile;

    // Mifflin-St Jeor BMR Equation
    let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
    bmr += gender === 'male' ? 5 : -161;

    // Activity Multiplier
    const activityMultipliers = {
      sedentary: 1.25, // Student/desk job + calisthenics
      moderate: 1.45,  // Daily steps (8-10k) + regular calisthenics
      active: 1.65     // Manual labor or double training days
    };
    const tdee = Math.round(bmr * activityMultipliers[activityLevel]);

    // Calisthenics Goal Calorie Adjustments
    let targetCalories = tdee;
    if (goal === 'cut') {
      targetCalories = tdee - 450; // Lean cut for muscle-up & planche leverage
    } else if (goal === 'hypertrophy') {
      targetCalories = tdee + 250; // Clean lean bulk without dead weight
    } else {
      targetCalories = tdee; // Body Recomposition
    }

    // High Relative-Strength Protein Target: 2.1g per kg bodyweight
    const proteinGrams = Math.round(weightKg * 2.1);
    const proteinCalories = proteinGrams * 4;

    // Healthy Hormonal Fat Target: 26% of target calories
    const fatCalories = targetCalories * 0.26;
    const fatsGrams = Math.round(fatCalories / 9);

    // Remaining Calories to Complex Carbohydrates for Glycogen
    const carbCalories = Math.max(200, targetCalories - (proteinCalories + fatCalories));
    const carbsGrams = Math.round(carbCalories / 4);

    return {
      calories: Math.round(targetCalories),
      proteinGrams,
      carbsGrams,
      fatsGrams,
      bmr: Math.round(bmr),
      tdee
    };
  }, [profile]);

  // Calisthenics Lever Multiplier Index
  const leverIndex = useMemo(() => {
    // Relative strength index: Protein-to-calorie density
    const ratio = (macros.proteinGrams / profile.weightKg).toFixed(1);
    if (profile.goal === 'cut') return { rating: `Apex Leverage (${ratio}g/kg)`, bonus: '+28% Lever Lightness', color: 'text-emerald-600' };
    if (profile.goal === 'recomp') return { rating: `Optimal Recomp (${ratio}g/kg)`, bonus: '+15% Tendon Power', color: 'text-[#7C3AED]' };
    return { rating: `Mass Hypertrophy (${ratio}g/kg)`, bonus: '+100% Muscle Density', color: 'text-amber-600' };
  }, [macros, profile]);

  // Curated High-Protein Calisthenics Meal Blueprints based on dietStyle
  const mealSuggestions = useMemo(() => {
    if (profile.dietStyle === 'veg') {
      return {
        breakfast: {
          title: 'High-Protein Paneer & Sprouted Oats',
          cals: Math.round(macros.calories * 0.25),
          p: Math.round(macros.proteinGrams * 0.25),
          items: ['100g Low-fat Paneer bhurji with herbs', '50g Rolled Oats with cinnamon', '1 scoop Whey or Soya protein', '1 handful of almonds']
        },
        lunch: {
          title: 'Soya Chunks & Lentil Power Bowl',
          cals: Math.round(macros.calories * 0.32),
          p: Math.round(macros.proteinGrams * 0.35),
          items: ['60g Boiled Soya Chunks curry (32g pure protein)', '150g Cooked Basmati Rice or 2 rotis', '1 bowl thick Dal / Lentil soup', 'Cucumber & tomato salad']
        },
        preworkout: {
          title: 'Fast-Twitch Glycogen Primer',
          cals: Math.round(macros.calories * 0.18),
          p: Math.round(macros.proteinGrams * 0.15),
          items: ['1 Large Banana with 1 tbsp Peanut Butter', '1 cup Black Coffee / Green Tea (zero sugar)', '150g Curd / Greek yogurt']
        },
        dinner: {
          title: 'Night Tendon Recovery Bowl',
          cals: Math.round(macros.calories * 0.25),
          p: Math.round(macros.proteinGrams * 0.25),
          items: ['120g Grilled Tofu or Paneer with turmeric', 'Large bowl of steamed broccoli & greens', '1 bowl Chickpeas / Chana masala', '1 tbsp Olive oil / ghee dressing']
        }
      };
    }

    if (profile.dietStyle === 'vegan') {
      return {
        breakfast: {
          title: 'Tofu Scramble & Chia Porridge',
          cals: Math.round(macros.calories * 0.25),
          p: Math.round(macros.proteinGrams * 0.25),
          items: ['150g Crumbled Tofu with turmeric & spinach', '40g Oats with 1 tbsp Chia seeds & almond milk', '1 scoop Plant protein (Pea/Brown rice)', 'Berries']
        },
        lunch: {
          title: 'Tempeh, Soya & Quinoa Feast',
          cals: Math.round(macros.calories * 0.32),
          p: Math.round(macros.proteinGrams * 0.35),
          items: ['100g Tempeh strips pan-seared', '50g Soya chunks sauteed with peppers', '120g Quinoa or brown rice', 'Steamed green beans']
        },
        preworkout: {
          title: 'Explosive Nitric Oxide Fuel',
          cals: Math.round(macros.calories * 0.18),
          p: Math.round(macros.proteinGrams * 0.15),
          items: ['2 Medjool dates with almond butter', '1 cup Beetroot juice or black coffee', '25g Pumpkin seeds (magnesium rich)']
        },
        dinner: {
          title: 'Seitan & Black Bean Macro Bowl',
          cals: Math.round(macros.calories * 0.25),
          p: Math.round(macros.proteinGrams * 0.25),
          items: ['100g Seitan strips (high wheat protein)', '1 cup Black beans & roasted sweet potato', 'Spinach, bell peppers & avocado slices', '1 tbsp Flaxseed oil']
        }
      };
    }

    // Default: Non-Vegetarian
    return {
      breakfast: {
        title: 'Shredded Omelette & Complex Oats',
        cals: Math.round(macros.calories * 0.25),
        p: Math.round(macros.proteinGrams * 0.28),
        items: ['3 Whole Eggs + 2 Egg Whites scrambled', '50g Rolled Oats with berries & 1 scoop Whey', '1 glass warm water with lemon', '6 Walnut halves']
      },
      lunch: {
        title: 'Flame-Grilled Chicken & Rice Fuel',
        cals: Math.round(macros.calories * 0.35),
        p: Math.round(macros.proteinGrams * 0.38),
        items: ['180g Boneless Chicken Breast (55g lean protein)', '150g Cooked Jasmine/Basmati Rice', 'Steamed broccoli, zucchini & carrots', '1 tsp Olive oil drizzle']
      },
      preworkout: {
        title: 'Pre-Workout Glycogen & Electrolytes',
        cals: Math.round(macros.calories * 0.15),
        p: Math.round(macros.proteinGrams * 0.12),
        items: ['1 Ripe Banana with a pinch of Himalayan pink salt', '1 double-shot Espresso or black coffee', '1 scoop Whey isolate in water (30 mins before)']
      },
      dinner: {
        title: 'Wild Fish or Chicken Tendon Repair',
        cals: Math.round(macros.calories * 0.25),
        p: Math.round(macros.proteinGrams * 0.22),
        items: ['160g Grilled Fish (Salmon/Tilapia) or Chicken', '1 Baked sweet potato with cinnamon', 'Large spinach & cucumber bowl', '1 tbsp Extra virgin olive oil']
      }
    };
  }, [profile.dietStyle, macros]);

  return (
    <div className={`w-full bg-white rounded-3xl border-2 border-purple-100 shadow-sm overflow-hidden text-left relative ${isCompact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'}`}>
      
      {/* Background Decorative Aura */}
      <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white shadow-md shadow-purple-500/25">
            <Utensils className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-slate-900 text-sm tracking-tight">MACRO & CALORIE ENGINE</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] font-black text-[9px] uppercase tracking-wider">
                {profile.goal.toUpperCase()}
              </span>
            </div>
            <span className="text-[10px] text-purple-600 block font-bold">
              Calisthenics Relative-Strength Formula
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-100 hover:text-[#7C3AED] text-slate-700 text-xs font-bold transition-all cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Close Settings' : 'Customize Profile'}</span>
        </button>
      </div>

      {/* Profile Customizer Drawer */}
      {isEditing && (
        <div className="mb-5 p-4 rounded-2xl bg-[#F8F7FD] border-2 border-purple-200/90 space-y-3 relative z-10 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-purple-100 pb-2">
            <span className="text-xs font-black text-slate-900 flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Athlete Metrics & Goal</span>
            </span>
            <span className="text-[10px] text-slate-400 font-bold">Mifflin-St Jeor + 2.1g/kg Protein</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {/* Weight */}
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Weight (kg)</label>
              <input
                type="number"
                value={profile.weightKg}
                onChange={(e) => saveProfile({ ...profile, weightKg: Number(e.target.value) || 70 })}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Height */}
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Height (cm)</label>
              <input
                type="number"
                value={profile.heightCm}
                onChange={(e) => saveProfile({ ...profile, heightCm: Number(e.target.value) || 175 })}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Age */}
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Age (years)</label>
              <input
                type="number"
                value={profile.age}
                onChange={(e) => saveProfile({ ...profile, age: Number(e.target.value) || 23 })}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Gender</label>
              <select
                value={profile.gender}
                onChange={(e) => saveProfile({ ...profile, gender: e.target.value as any })}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          {/* Goal Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Primary Calisthenics Goal</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cut', label: 'Lean Cut (-450 kcal)', desc: 'Lighter levers & planches' },
                { id: 'recomp', label: 'Recomp (Maintenance)', desc: 'Burn fat, gain power' },
                { id: 'hypertrophy', label: 'Lean Bulk (+250 kcal)', desc: 'Dense lats & arms' }
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => saveProfile({ ...profile, goal: g.id as any })}
                  className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                    profile.goal === g.id
                      ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                      : 'bg-white text-slate-700 border-purple-100 hover:bg-purple-50'
                  }`}
                >
                  <span className="text-[11px] font-black block leading-tight">{g.label}</span>
                  <span className={`text-[9px] block mt-0.5 ${profile.goal === g.id ? 'text-purple-200' : 'text-slate-400'}`}>
                    {g.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Diet Style Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Dietary Preference</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'nonveg', label: '🍗 Non-Veg', desc: 'Chicken, Eggs, Fish' },
                { id: 'veg', label: '🧀 Vegetarian', desc: 'Paneer, Soya, Dal' },
                { id: 'vegan', label: '🌱 Vegan', desc: 'Tofu, Tempeh, Beans' }
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => saveProfile({ ...profile, dietStyle: d.id as any })}
                  className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                    profile.dietStyle === d.id
                      ? 'bg-[#7C3AED] text-white border-purple-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-black block">{d.label}</span>
                  <span className={`text-[9px] block ${profile.dietStyle === d.id ? 'text-slate-300' : 'text-slate-400'}`}>
                    {d.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Target Calorie & Macro Hero Card */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4 relative z-10">
        
        {/* Total Calories Badge */}
        <div className="sm:col-span-5 p-4 rounded-2xl bg-gradient-to-br from-[#111827] via-[#1E1B4B] to-[#111827] text-white flex flex-col justify-between border-2 border-purple-900/60 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              <span>Target Energy</span>
            </span>
            <span className="text-[10px] font-bold text-emerald-400 font-mono">
              TDEE: {macros.tdee} kcal
            </span>
          </div>

          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {macros.calories.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-purple-200 ml-1.5">kcal / day</span>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
            <span className="text-slate-300 font-medium">{leverIndex.rating}</span>
            <span className="font-black text-amber-300">{leverIndex.bonus}</span>
          </div>
        </div>

        {/* 3 Macro Cards (Protein, Carbs, Fats) */}
        <div className="sm:col-span-7 grid grid-cols-3 gap-2">
          
          {/* Protein */}
          <div className="p-3 rounded-2xl bg-[#F5F3FF] border-2 border-purple-200 flex flex-col justify-between text-left">
            <div>
              <span className="text-[10px] font-black uppercase text-purple-700 block">🥩 PROTEIN</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block mt-1">
                {macros.proteinGrams}g
              </span>
            </div>
            <div className="mt-2 pt-1 border-t border-purple-200/60">
              <span className="text-[10px] text-purple-600 font-bold block leading-none">
                2.1g / kg
              </span>
              <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Tendon Armor</span>
            </div>
          </div>

          {/* Carbs */}
          <div className="p-3 rounded-2xl bg-[#F0FDF4] border-2 border-emerald-200 flex flex-col justify-between text-left">
            <div>
              <span className="text-[10px] font-black uppercase text-emerald-700 block">⚡ CARBS</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block mt-1">
                {macros.carbsGrams}g
              </span>
            </div>
            <div className="mt-2 pt-1 border-t border-emerald-200/60">
              <span className="text-[10px] text-emerald-600 font-bold block leading-none">
                Glycogen
              </span>
              <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Explosive ATP</span>
            </div>
          </div>

          {/* Fats */}
          <div className="p-3 rounded-2xl bg-[#FFFBEB] border-2 border-amber-200 flex flex-col justify-between text-left">
            <div>
              <span className="text-[10px] font-black uppercase text-amber-800 block">🥑 FATS</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block mt-1">
                {macros.fatsGrams}g
              </span>
            </div>
            <div className="mt-2 pt-1 border-t border-amber-200/60">
              <span className="text-[10px] text-amber-700 font-bold block leading-none">
                26% Energy
              </span>
              <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Joint Health</span>
            </div>
          </div>

        </div>

      </div>

      {/* Personalized Meal Plan Generator Section */}
      <div className="mt-4 pt-3 border-t border-slate-100 relative z-10">
        
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#7C3AED]" />
            <h4 className="text-xs sm:text-sm font-black text-slate-900">
              Personalized {profile.dietStyle.toUpperCase()} Meal Blueprint
            </h4>
          </div>
          <span className="text-[10px] font-bold text-slate-400">
            Macro-Matched to Your Profile
          </span>
        </div>

        {/* Meal Selector Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-3">
          {[
            { id: 'breakfast', label: 'Breakfast' },
            { id: 'lunch', label: 'Lunch' },
            { id: 'preworkout', label: 'Pre-Workout' },
            { id: 'dinner', label: 'Dinner' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveMealTab(tab.id as any);
                audioEngine.playTone(550, 0.08, 'sine');
              }}
              className={`py-1.5 px-1 rounded-xl text-[10px] font-black transition-all cursor-pointer truncate ${
                activeMealTab === tab.id
                  ? 'bg-white text-[#6D28D9] shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Meal Card */}
        {(() => {
          const meal = mealSuggestions[activeMealTab];
          return (
            <div className="p-3.5 rounded-2xl bg-[#F8F7FD] border-2 border-purple-100 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#7C3AED] block">
                    {activeMealTab.toUpperCase()} PROTOCOL
                  </span>
                  <h5 className="text-xs sm:text-sm font-black text-slate-900">
                    {meal.title}
                  </h5>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-purple-700 block">
                    ~{meal.cals} kcal
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-600 block">
                    {meal.p}g Protein
                  </span>
                </div>
              </div>

              {/* Meal Ingredient Items */}
              <div className="space-y-1 pt-1 border-t border-purple-100/70">
                {meal.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

      </div>

      {/* Kai Biomechanics Coach Advice Footnote */}
      <div className="mt-4 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5 relative z-10">
        <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center font-black text-xs flex-shrink-0 mt-0.5">
          K
        </div>
        <p className="text-[11px] text-amber-950 font-medium leading-relaxed">
          <strong className="font-black text-amber-900">Kai Sensei Rule:</strong> In calisthenics, every extra kilogram of useless body fat acts as dead weight pulling against your shoulders on the bar. Keep protein at 2.1g/kg to rebuild collagen tendons, and time carbohydrates 90 minutes before your explosive session.
        </p>
      </div>

    </div>
  );
};

export default NutritionMacroCalculator;
import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ArrowRight,
  Scale,
  Ruler,
  Check,
  Plus,
  Flame,
  Sparkles,
  RotateCcw,
  Crown
} from 'lucide-react';
import { WheelPickerModal } from './FactionModals';

interface FactionDietViewProps {
  onBack?: () => void;
  onOpenUpgradeModal?: () => void;
}

export const FactionDietView: React.FC<FactionDietViewProps> = ({
  onBack,
  onOpenUpgradeModal,
}) => {
  // If plan is already generated, default to 'meals' view; otherwise 'setup' (#30)
  const [hasPlanGenerated, setHasPlanGenerated] = useState(true);
  const [view, setView] = useState<'meals' | 'plan_setup'>('meals');

  // Diet Profile State (#30)
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(170);
  const [goal, setGoal] = useState<'Gain Weight' | 'Loss Weight' | 'Maintain Weight'>('Gain Weight');
  const [eatType, setEatType] = useState<'Vegetarian' | 'Non Vegetarian' | 'All'>('Vegetarian');
  const [activity, setActivity] = useState('Moderately Active');

  const [activePicker, setActivePicker] = useState<'weight' | 'height' | null>(null);

  // Selected food categories & allergies (#30)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Indian',
    'North Indian'
  ]);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(['None']);

  const foodCategories = [
    'Indian',
    'Italian Recipes',
    'Mexican',
    'Continental',
    'Punjabi',
    'Gujarati',
    'North Indian',
    'High-Protein Calisthenics'
  ];

  const allergiesList = [
    'None',
    'Milk',
    'Eggs',
    'Fish',
    'Crustacean shellfish',
    'Tree nuts',
    'Peanuts',
    'Wheat',
    'Soybeans',
    'Sesame',
    'Bitter Gourd'
  ];

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter((c) => c !== cat));
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const toggleAllergy = (all: string) => {
    if (all === 'None') {
      setSelectedAllergies(['None']);
      return;
    }
    const filtered = selectedAllergies.filter((a) => a !== 'None');
    if (filtered.includes(all)) {
      const next = filtered.filter((a) => a !== all);
      setSelectedAllergies(next.length ? next : ['None']);
    } else {
      setSelectedAllergies([...filtered, all]);
    }
  };

  // Athlete Daily Plan Meals (#31)
  const [meals, setMeals] = useState([
    {
      id: '1',
      period: 'Breakfast',
      timeLabel: '08:00 AM',
      title: 'Sprouted Moong & Paneer Scramble',
      cals: '420 kcal',
      time: '10 Min',
      protein: '28g',
      carbs: '42g',
      fat: '14g',
      icon: '🌱',
      ingredients: 'Sprouted green moong, 100g low-fat paneer, turmeric, green chillies, lemon.',
      logged: false
    },
    {
      id: '2',
      period: 'Mid-Morning Primer',
      timeLabel: '11:00 AM',
      title: 'Coconut Water & Roasted Almonds',
      cals: '180 kcal',
      time: '3 Min',
      protein: '6g',
      carbs: '14g',
      fat: '11g',
      icon: '🥥',
      ingredients: 'Fresh tender coconut water, 12 raw soaked almonds.',
      logged: false
    },
    {
      id: '3',
      period: 'Lunch',
      timeLabel: '01:30 PM',
      title: 'Brown Rice, Dal Tadka & Grilled Paneer Bowl',
      cals: '650 kcal',
      time: '20 Min',
      protein: '38g',
      carbs: '82g',
      fat: '18g',
      icon: '🥗',
      ingredients: '1 cup steamed brown rice, yellow dal tadka, 150g grilled spiced paneer, cucumber salad.',
      logged: true
    },
    {
      id: '4',
      period: 'Pre-Workout Fuel',
      timeLabel: '04:30 PM',
      title: 'Boiled Sweet Potato with Banana Shake',
      cals: '320 kcal',
      time: '5 Min',
      protein: '12g',
      carbs: '64g',
      fat: '4g',
      icon: '🍌',
      ingredients: '1 medium boiled sweet potato, 1 robusta banana, 250ml soy/almond milk.',
      logged: false
    },
    {
      id: '5',
      period: 'Dinner',
      timeLabel: '08:30 PM',
      title: 'Quinoa Khichdi with Soya Chunks & Spinach',
      cals: '540 kcal',
      time: '15 Min',
      protein: '36g',
      carbs: '68g',
      fat: '12g',
      icon: '🍲',
      ingredients: 'Organic quinoa, whole moong dal, 40g meal-maker soya chunks, baby spinach leaves.',
      logged: false
    }
  ]);

  const toggleLogMeal = (id: string) => {
    setMeals((prev) =>
      prev.map((m) => (m.id === id ? { ...m, logged: !m.logged } : m))
    );
  };

  const handleGeneratePlan = () => {
    setHasPlanGenerated(true);
    setView('meals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      
      {/* ---------------------------------------------------- */}
      {/* APP BAR (#30, #31)                                   */}
      {/* ---------------------------------------------------- */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-[#E5E5E5]">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black transition-colors cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-[18px] font-semibold text-[#111111] leading-tight">
              {view === 'plan_setup'
                ? 'Fill Details for Daily Diet Plans'
                : 'Daily Nutrition & Macros'}
            </h1>
            <p className="text-[11px] font-medium text-[#9A9A9A]">
              {view === 'plan_setup'
                ? 'Personalized for Calisthenics Strength'
                : `${goal} • ${eatType}`}
            </p>
          </div>
        </div>

        {hasPlanGenerated && (
          <button
            type="button"
            onClick={() => setView(view === 'meals' ? 'plan_setup' : 'meals')}
            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#111111] flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {view === 'meals' ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Edit</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>My Plan</span>
              </>
            )}
          </button>
        )}
      </header>

      {/* ---------------------------------------------------- */}
      {/* VIEW 1: FORM SETUP (#30)                             */}
      {/* ---------------------------------------------------- */}
      {view === 'plan_setup' ? (
        <div className="px-5 pt-4 space-y-6 pb-24">
          
          {/* Section 1: Select Weight and Height (#30) */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-3">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Select Weight and Height
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {/* Weight Dropdown Field */}
              <button
                type="button"
                onClick={() => setActivePicker('weight')}
                className="h-[52px] rounded-[16px] px-3.5 bg-slate-50 border border-[#E5E5E5] flex items-center justify-between hover:border-slate-400 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-[14px] font-bold text-[#111111]">{weight} kg</span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#9A9A9A]" />
              </button>

              {/* Height Dropdown Field */}
              <button
                type="button"
                onClick={() => setActivePicker('height')}
                className="h-[52px] rounded-[16px] px-3.5 bg-slate-50 border border-[#E5E5E5] flex items-center justify-between hover:border-slate-400 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-[14px] font-bold text-[#111111]">{height} cm</span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#9A9A9A]" />
              </button>
            </div>
          </div>

          {/* Section 2: What's Your Goal (#30) */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Please Select What's your goal
            </h3>

            <div className="space-y-2">
              {[
                { id: 'Gain Weight', label: 'Gain Weight (Calisthenics Hypertrophy)' },
                { id: 'Loss Weight', label: 'Loss Weight (Relative Strength Shred)' },
                { id: 'Maintain Weight', label: 'Maintain Weight (Pure Gymnastic Power)' },
              ].map((item) => {
                const isSelected = goal === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setGoal(item.id as any)}
                    className={`p-3.5 rounded-[18px] border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#111111] bg-slate-50 shadow-xs'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'border-[#111111] bg-[#111111]' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className={`text-[13px] ${isSelected ? 'font-bold text-[#111111]' : 'text-slate-700'}`}>
                        {item.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Eat Type (#30) */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Please select your eat type
            </h3>

            <div className="space-y-2">
              {[
                { id: 'Vegetarian', label: 'Vegetarian' },
                { id: 'Non Vegetarian', label: 'Non Vegetarian' },
                { id: 'All', label: 'All / Flexitarian' },
              ].map((item) => {
                const isSelected = eatType === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setEatType(item.id as any)}
                    className={`p-3.5 rounded-[18px] border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#111111] bg-slate-50 shadow-xs'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'border-[#111111] bg-[#111111]' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className={`text-[13px] ${isSelected ? 'font-bold text-[#111111]' : 'text-slate-700'}`}>
                        {item.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 4: Activity Level (#30) */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Activity Level
            </h3>

            <div className="space-y-2">
              {[
                'Sedentary',
                'Lightly Active',
                'Moderately Active',
                'Super Active',
                'Very Active',
              ].map((act) => {
                const isSelected = activity.startsWith(act);
                return (
                  <div
                    key={act}
                    onClick={() => setActivity(act)}
                    className={`p-3 rounded-[18px] border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#111111] bg-slate-50 shadow-xs'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'border-[#111111] bg-[#111111]' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className={`text-[13px] ${isSelected ? 'font-bold text-[#111111]' : 'text-slate-700'}`}>
                        {act}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Food Categories (#30) - Black Pill Multi-Select Chips */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Please select food category
            </h3>

            <div className="flex flex-wrap gap-2 pt-1">
              {foodCategories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`py-2 px-3.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-white border border-[#E5E5E5] text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 6: Allergies (#30) - Black Pill Multi-Select Chips */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Please select allergy
            </h3>

            <div className="flex flex-wrap gap-2 pt-1">
              {allergiesList.map((all) => {
                const isSelected = selectedAllergies.includes(all);
                return (
                  <button
                    key={all}
                    type="button"
                    onClick={() => toggleAllergy(all)}
                    className={`py-2 px-3.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-white border border-[#E5E5E5] text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {all}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pinned Red Continue Button (#30) */}
          <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,16px))] left-0 right-0 max-w-[430px] mx-auto px-4 z-40">
            <button
              type="button"
              onClick={handleGeneratePlan}
              className="w-full h-14 rounded-[20px] bg-[#ED1C24] hover:bg-red-700 active:scale-[0.99] text-white font-semibold text-[17px] shadow-lg shadow-red-500/25 flex items-center justify-center gap-3 transition-all cursor-pointer"
            >
              <span>Continue</span>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#ED1C24] shadow-xs">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </button>
          </div>

        </div>
      ) : (
        /* ---------------------------------------------------- */
        /* VIEW 2: GENERATED DAILY DIET PLAN (#31)              */
        /* ---------------------------------------------------- */
        <div className="px-5 pt-4 space-y-5 pb-8">
          
          {/* Daily Caloric & Macro Target Card (#31) */}
          <div className="p-5 rounded-[24px] bg-[#111111] text-white shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#ED1C24] text-white">
                Daily Macro Blueprint
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Target: {goal}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-black tracking-tight">2,450</span>
              <span className="text-sm font-bold text-slate-400">kcal / day</span>
            </div>

            {/* Macro Breakdown Row */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Protein</span>
                <span className="text-[14px] font-bold text-[#3B82F6]">165g</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Carbs</span>
                <span className="text-[14px] font-bold text-[#22C55E]">240g</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Fats</span>
                <span className="text-[14px] font-bold text-[#F0A05A]">65g</span>
              </div>
            </div>
          </div>

          {/* Meals Timeline (#31) */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[16px] font-bold text-[#111111]">
                Today's Meal Schedule
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                {meals.filter((m) => m.logged).length} of {meals.length} Logged
              </span>
            </div>

            {meals.map((meal) => (
              <div
                key={meal.id}
                className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] shadow-xs hover:border-slate-300 transition-all space-y-3"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-[16px] bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shrink-0 shadow-2xs">
                      {meal.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#ED1C24]">
                          {meal.period}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          • {meal.timeLabel}
                        </span>
                      </div>
                      <h4 className="text-[14px] font-bold text-[#111111] leading-snug">
                        {meal.title}
                      </h4>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLogMeal(meal.id)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      meal.logged
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {meal.logged ? <Check className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>

                {/* Ingredients Note */}
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                  {meal.ingredients}
                </p>

                {/* Macro Pills & Calorie Row */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-[#2563EB] font-bold text-[11px]">
                      P: {meal.protein}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                      C: {meal.carbs}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 font-bold text-[11px]">
                      F: {meal.fat}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 font-bold text-slate-600 text-[11px]">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span>{meal.cals}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recalibrate Prompt */}
          <div className="p-4 rounded-[20px] bg-slate-100 border border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span className="text-xs font-semibold text-slate-700">
                Need to tweak carbs or calories?
              </span>
            </div>
            <button
              type="button"
              onClick={() => setView('plan_setup')}
              className="text-xs font-bold text-[#ED1C24] hover:underline cursor-pointer"
            >
              Re-calculate
            </button>
          </div>

        </div>
      )}

      {/* Floating "Unlock Full Access" Pill (#17-#20, #27-#29) */}
      {onOpenUpgradeModal && view === 'meals' && (
        <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,16px))] right-4 z-40 animate-in fade-in slide-in-from-bottom-2">
          <button
            type="button"
            onClick={onOpenUpgradeModal}
            className="flex items-center gap-2.5 bg-[#0B0B0B] text-white pl-2.5 pr-4 py-2 rounded-full shadow-2xl border border-amber-500/30 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black shadow-xs shrink-0">
              <Crown className="w-4 h-4 fill-black" />
            </div>
            <div className="text-left">
              <div className="text-[12px] font-bold leading-tight flex items-center gap-1">
                <span>Unlock Full Access</span>
              </div>
              <div className="text-[10px] text-amber-400 font-medium">
                Only ₹2/ Day
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>
        </div>
      )}

      {/* Wheel Pickers for Weight & Height */}
      <WheelPickerModal
        isOpen={activePicker === 'weight'}
        onClose={() => setActivePicker(null)}
        title="Select your weight"
        unitType="weight"
        currentValue={weight}
        onSelect={(val) => setWeight(val)}
      />

      <WheelPickerModal
        isOpen={activePicker === 'height'}
        onClose={() => setActivePicker(null)}
        title="Select your height"
        unitType="height"
        currentValue={height}
        onSelect={(val) => setHeight(val)}
      />

    </div>
  );
};

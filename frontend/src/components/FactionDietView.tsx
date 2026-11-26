import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, Plus, Filter } from 'lucide-react';
import { WheelPickerModal } from './FactionModals';

interface FactionDietViewProps {
  onBack?: () => void;
}

export const FactionDietView: React.FC<FactionDietViewProps> = ({ onBack }) => {
  const [view, setView] = useState<'meals' | 'plan_setup'>('meals');

  // Diet Profile State
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(170);
  const [goal, setGoal] = useState<'Gain Muscle' | 'Lean Shred' | 'Maintain Weight'>('Gain Muscle');
  const [eatType, setEatType] = useState<'Vegetarian' | 'Non-Vegetarian' | 'All'>('Vegetarian');
  const [activity, setActivity] = useState('Moderately Active');

  const [activePicker, setActivePicker] = useState<'weight' | 'height' | null>(null);

  // Selected food categories & allergies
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
    'South Indian High-Protein'
  ];

  const allergiesList = [
    'None',
    'Milk / Dairy',
    'Eggs',
    'Fish',
    'Crustacean shellfish',
    'Tree nuts',
    'Peanuts',
    'Wheat / Gluten',
    'Soybeans',
    'Sesame',
    'Bitter Gourd'
  ];

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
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

  const athleteMeals = [
    {
      id: '1',
      title: 'Coconut Water Fresh Fruit Bowl',
      cals: '55 kcal',
      time: '3 Min',
      protein: '2g',
      carbs: '12g',
      fat: '1g',
      category: 'Hydration & Micros',
      icon: '🥥'
    },
    {
      id: '2',
      title: 'Banana Peanut Butter Oats Shake',
      cals: '365 kcal',
      time: '5 Min',
      protein: '14g',
      carbs: '59g',
      fat: '10g',
      category: 'Pre-Workout Fuel',
      icon: '🍌'
    },
    {
      id: '3',
      title: 'Paneer / Tofu Tikka Power Bowl',
      cals: '340 kcal',
      time: '12 Min',
      protein: '26g',
      carbs: '15g',
      fat: '14g',
      category: 'Muscle Recovery',
      icon: '🥗'
    },
    {
      id: '4',
      title: 'Masala Sprouted Moong Salad',
      cals: '210 kcal',
      time: '5 Min',
      protein: '16g',
      carbs: '30g',
      fat: '2g',
      category: 'Lean Fiber & Protein',
      icon: '🌱'
    },
    {
      id: '5',
      title: 'Boiled Egg Whites & Almond Crunch',
      cals: '180 kcal',
      time: '8 Min',
      protein: '22g',
      carbs: '4g',
      fat: '8g',
      category: 'High Protein Snack',
      icon: '🥚'
    }
  ];

  return (
    <div className="min-h-screen bg-white max-w-md mx-auto font-sans text-slate-900 select-none pb-28">
      
      {/* Top Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-base font-black text-slate-900 tracking-tight">
            Athlete Nutrition & Diet
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setView(view === 'meals' ? 'plan_setup' : 'meals')}
          className="text-xs font-black text-[#DC2626] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          <span>{view === 'meals' ? 'Diet Filters' : 'View Meals'}</span>
        </button>
      </header>

      {/* ---------------------------------------------------- */}
      {/* VIEW 1: ATHLETE MEALS FEED */}
      {/* ---------------------------------------------------- */}
      {view === 'meals' ? (
        <div className="px-5 pt-4 space-y-5">
          {/* Daily Caloric Target Banner */}
          <div className="p-5 rounded-3xl bg-slate-900 text-white shadow-xl shadow-slate-900/15 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-600 text-white">
                Daily Macro Target
              </span>
              <div className="text-3xl font-black mt-2 tracking-tight">
                2,400 <span className="text-sm font-bold text-slate-400">kcal</span>
              </div>
              <div className="flex gap-2 text-xs font-bold text-slate-300 mt-1">
                <span>150g Protein</span>
                <span>•</span>
                <span>280g Carbs</span>
                <span>•</span>
                <span>65g Fat</span>
              </div>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-2xl">
              ⚡
            </div>
          </div>

          {/* Quick Diet Preferences Reminder */}
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Instant Calisthenics Meals
            </h2>
            <span className="text-xs font-bold text-slate-400">
              {eatType} • {goal}
            </span>
          </div>

          {/* Meal Cards List */}
          <div className="space-y-3.5">
            {athleteMeals.map((meal) => (
              <div
                key={meal.id}
                className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all shadow-xs"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-3xl shadow-xs shrink-0">
                    {meal.icon}
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] font-extrabold uppercase text-[#DC2626]">
                      {meal.category}
                    </span>
                    <h3 className="text-sm font-black text-slate-900 leading-snug">
                      {meal.title}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 mt-1">
                      <span>🔥 {meal.cals}</span>
                      <span>•</span>
                      <span>🕒 {meal.time}</span>
                    </div>
                  </div>
                </div>

                {/* Macro Pills Bar */}
                <div className="mt-3 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-extrabold">
                      Protein: {meal.protein}
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                      Carbs: {meal.carbs}
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 text-xs font-extrabold">
                      Fat: {meal.fat}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => alert(`Logged ${meal.title} (+${meal.cals}) to your daily nutrition!`)}
                    className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ---------------------------------------------------- */
        /* VIEW 2: DIET PREFERENCES SETUP (MATCHING SCREENSHOT) */
        /* ---------------------------------------------------- */
        <div className="px-5 pt-4 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Fill Details for Daily Diet Plans
            </h2>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              Personalize calorie intake and macro splits for your calisthenics goals.
            </p>
          </div>

          {/* Biometrics */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 pl-1">
                Weight
              </label>
              <button
                type="button"
                onClick={() => setActivePicker('weight')}
                className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-slate-900 font-extrabold text-sm hover:border-slate-400 transition-all shadow-xs"
              >
                <span>{weight} kg</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 pl-1">
                Height
              </label>
              <button
                type="button"
                onClick={() => setActivePicker('height')}
                className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-slate-900 font-extrabold text-sm hover:border-slate-400 transition-all shadow-xs"
              >
                <span>{height} cm</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Goal Radios */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 pl-1">
              Please Select What's your goal
            </label>
            <div className="space-y-2">
              {[
                { id: 'Gain Muscle', label: 'Gain Muscle Weight (Hypertrophy)' },
                { id: 'Lean Shred', label: 'Loss Weight (Lean Bodyweight Shred)' },
                { id: 'Maintain Weight', label: 'Maintain Weight (Pure Relative Strength)' },
              ].map((g) => (
                <div
                  key={g.id}
                  onClick={() => setGoal(g.id as any)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                    goal === g.id
                      ? 'border-slate-900 bg-slate-50 font-extrabold text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    goal === g.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'
                  }`}>
                    {goal === g.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">{g.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Eat Type Radios */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 pl-1">
              Please select your eat type
            </label>
            <div className="space-y-2">
              {[
                { id: 'Vegetarian', label: 'Vegetarian' },
                { id: 'Non-Vegetarian', label: 'Non Vegetarian' },
                { id: 'All', label: 'All / Flexitarian' },
              ].map((et) => (
                <div
                  key={et.id}
                  onClick={() => setEatType(et.id as any)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                    eatType === et.id
                      ? 'border-slate-900 bg-slate-50 font-extrabold text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    eatType === et.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'
                  }`}>
                    {eatType === et.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">{et.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Level Radios */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 pl-1">
              Activity Level
            </label>
            <div className="space-y-2">
              {[
                'Sedentary (Office / Desk)',
                'Lightly Active (1–2 days/wk)',
                'Moderately Active (3–5 days/wk)',
                'Super Active (Heavy Calisthenics)',
                'Very Active (2x Daily Sessions)'
              ].map((act) => {
                const isSelected = activity.startsWith(act.split(' ')[0]);
                return (
                  <div
                    key={act}
                    onClick={() => setActivity(act)}
                    className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 font-extrabold text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? 'border-slate-900 bg-slate-900' : 'border-slate-300'
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <span className="text-xs">{act}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Food Categories (Pills) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 pl-1">
              Please select food category
            </label>
            <div className="flex flex-wrap gap-2">
              {foodCategories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`py-2 px-3.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Allergies (Pills) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 pl-1">
              Please select allergy
            </label>
            <div className="flex flex-wrap gap-2">
              {allergiesList.map((all) => {
                const isSelected = selectedAllergies.includes(all);
                return (
                  <button
                    key={all}
                    type="button"
                    onClick={() => toggleAllergy(all)}
                    className={`py-2 px-3.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {all}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continue Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                alert('Diet preferences updated! Recalibrated your meal plans.');
                setView('meals');
              }}
              className="w-full py-4 rounded-2xl bg-[#DC2626] hover:bg-red-700 active:scale-98 text-white font-black text-sm tracking-wide shadow-xl shadow-red-600/30 transition-all cursor-pointer"
            >
              Save Diet Preferences →
            </button>
          </div>
        </div>
      )}

      {/* Wheel Pickers */}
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

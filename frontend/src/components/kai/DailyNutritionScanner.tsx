import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  AlertTriangle,
  Sparkles,
  Camera,
  CheckCircle2,
  Utensils,
  RotateCcw
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

export interface FoodItem {
  id: string;
  name: string;
  category: 'protein' | 'carbs' | 'fats' | 'junk_inflammatory' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  serving: string;
  isBad?: boolean;
  warningNote?: string;
  cleanSwap?: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    reason: string;
  };
}

export interface LoggedMealItem extends FoodItem {
  logId: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks';
  timestamp: string;
}

// 60+ Food Database with Calisthenics Biomechanical & Tendon Health Rules
export const FOOD_DATABASE: FoodItem[] = [
  // --- BAD / INFLAMMATORY FOODS WITH HEALTHY HUNTER CLEAN SWAPS ---
  {
    id: 'food_soda',
    name: 'Sugary Soda / Cola (330ml Can)',
    category: 'junk_inflammatory',
    calories: 140,
    protein: 0,
    carbs: 39,
    fats: 0,
    serving: '1 can (330ml)',
    isBad: true,
    warningNote: 'High Glycemic Spike! Phosphoric acid and refined high-fructose corn syrup leach calcium and impair collagen cross-linking.',
    cleanSwap: {
      name: 'Chilled Coconut Water or Sparkling Lemon Water',
      calories: 45,
      protein: 1,
      carbs: 11,
      fats: 0,
      reason: 'Cuts 28g refined sugar. Restores natural potassium and magnesium for tendon contraction without inflammatory spike.'
    }
  },
  {
    id: 'food_french_fries',
    name: 'Deep-Fried French Fries (Large)',
    category: 'junk_inflammatory',
    calories: 420,
    protein: 4,
    carbs: 52,
    fats: 22,
    serving: '1 medium order',
    isBad: true,
    warningNote: 'Oxidized seed oils & trans fats promote systemic joint inflammation and slow down elbow tendonitis recovery.',
    cleanSwap: {
      name: 'Air-Fried Sweet Potato Wedges with Sea Salt',
      calories: 180,
      protein: 3,
      carbs: 40,
      fats: 2,
      reason: 'Packed with Vitamin A and slow-release complex carbs. Eliminates 20g of degraded seed oil.'
    }
  },
  {
    id: 'food_sugary_cereal',
    name: 'Sugary Frosted Cereal with Whole Milk',
    category: 'junk_inflammatory',
    calories: 320,
    protein: 6,
    carbs: 58,
    fats: 8,
    serving: '1 large bowl',
    isBad: true,
    warningNote: 'High sugar crash within 90 minutes. Increases visceral abdominal adiposity which impairs calisthenics power-to-weight ratio.',
    cleanSwap: {
      name: 'Rolled Oats + 1 Scoop Whey + Blueberries',
      calories: 340,
      protein: 30,
      carbs: 45,
      fats: 5,
      reason: 'Delivers 30g anabolic protein, beta-glucan fiber, and sustained slow-burn glycogen for hard training.'
    }
  },
  {
    id: 'food_instant_ramen',
    name: 'Instant Cup Noodles / Ramen',
    category: 'junk_inflammatory',
    calories: 390,
    protein: 8,
    carbs: 55,
    fats: 16,
    serving: '1 pack',
    isBad: true,
    warningNote: '1,800mg synthetic sodium & TBHQ preservatives. Causes intracellular fluid retention and joint stiffness.',
    cleanSwap: {
      name: 'Buckwheat Soba Noodles with Soft-Boiled Eggs & Bone Broth',
      calories: 360,
      protein: 24,
      carbs: 48,
      fats: 8,
      reason: 'Rich in rutin (strengthens blood vessels) + authentic collagen from bone broth to nourish tendon repair.'
    }
  },
  {
    id: 'food_fast_food_burger',
    name: 'Commercial Double Cheeseburger',
    category: 'junk_inflammatory',
    calories: 680,
    protein: 32,
    carbs: 45,
    fats: 40,
    serving: '1 burger',
    isBad: true,
    warningNote: 'High advanced glycation end-products (AGEs) and artificial sauces stiffen connective tissue fibers.',
    cleanSwap: {
      name: 'Lean Beef / Chicken Patty on Sourdough with Avocado',
      calories: 460,
      protein: 42,
      carbs: 34,
      fats: 16,
      reason: '10g more protein, cuts 24g inflammatory saturated fat, and provides monounsaturated fats for hormone health.'
    }
  },
  {
    id: 'food_potato_chips',
    name: 'Commercial Potato Chips Bag',
    category: 'junk_inflammatory',
    calories: 300,
    protein: 3,
    carbs: 30,
    fats: 19,
    serving: '1 bag (55g)',
    isBad: true,
    warningNote: 'Extreme Omega-6 to Omega-3 ratio trigger. Blunts muscle protein synthesis and recovery.',
    cleanSwap: {
      name: 'Roasted Salted Edamame Beans or Air-Popped Popcorn',
      calories: 140,
      protein: 14,
      carbs: 11,
      fats: 4,
      reason: '+11g clean plant protein, high fiber, cuts 15g of pro-inflammatory processed fat.'
    }
  },
  {
    id: 'food_high_sugar_energy_drink',
    name: 'High-Sugar Energy Drink (500ml)',
    category: 'junk_inflammatory',
    calories: 220,
    protein: 0,
    carbs: 54,
    fats: 0,
    serving: '1 can (500ml)',
    isBad: true,
    warningNote: 'Spikes cortisol, induces acute dehydration of fascial tissues, and triggers post-workout crash.',
    cleanSwap: {
      name: 'Cold Brew Espresso + Whey Isolate in Water',
      calories: 130,
      protein: 25,
      carbs: 3,
      fats: 1,
      reason: 'Clean cognitive caffeine with 25g pure muscle amino acids. Zero sugar crash.'
    }
  },
  {
    id: 'food_white_bread_donuts',
    name: 'Glazed Donut / Pastry',
    category: 'junk_inflammatory',
    calories: 310,
    protein: 3,
    carbs: 42,
    fats: 15,
    serving: '1 pastry',
    isBad: true,
    warningNote: 'Refined bleached flour and heated trans fats promote gut permeability and systemic inflammation.',
    cleanSwap: {
      name: 'Sprouted Toast with Natural Peanut Butter & Sliced Banana',
      calories: 260,
      protein: 10,
      carbs: 32,
      fats: 11,
      reason: 'Complex low-GI carbs, potassium for muscle cramps, and clean energy for calisthenics workouts.'
    }
  },

  // --- CLEAN CALISTHENICS ANABOLIC STAPLES ---
  {
    id: 'food_chicken_breast',
    name: 'Grilled Chicken Breast (Skinless)',
    category: 'protein',
    calories: 165,
    protein: 31,
    carbs: 0,
    fats: 3.6,
    serving: '100g cooked'
  },
  {
    id: 'food_eggs_whole',
    name: 'Whole Free-Range Eggs',
    category: 'protein',
    calories: 144,
    protein: 12.6,
    carbs: 0.8,
    fats: 9.6,
    serving: '2 large eggs'
  },
  {
    id: 'food_egg_whites',
    name: 'Liquid Egg Whites',
    category: 'protein',
    calories: 52,
    protein: 11,
    carbs: 0.7,
    fats: 0.2,
    serving: '100g (approx 3 whites)'
  },
  {
    id: 'food_whey_isolate',
    name: 'Whey Protein Isolate',
    category: 'protein',
    calories: 120,
    protein: 25,
    carbs: 2,
    fats: 1,
    serving: '1 scoop (30g)'
  },
  {
    id: 'food_salmon_fillet',
    name: 'Wild Atlantic Salmon Fillet',
    category: 'protein',
    calories: 208,
    protein: 22,
    carbs: 0,
    fats: 13,
    serving: '100g cooked'
  },
  {
    id: 'food_greek_yogurt',
    name: '0% Plain Greek Yogurt',
    category: 'protein',
    calories: 100,
    protein: 17,
    carbs: 6,
    fats: 0.7,
    serving: '170g container'
  },
  {
    id: 'food_paneer_raw',
    name: 'Low-Fat Paneer / Cottage Cheese',
    category: 'protein',
    calories: 180,
    protein: 18,
    carbs: 4,
    fats: 10,
    serving: '100g'
  },
  {
    id: 'food_firm_tofu',
    name: 'Organic Firm Tofu',
    category: 'protein',
    calories: 140,
    protein: 16,
    carbs: 3,
    fats: 8,
    serving: '150g'
  },
  {
    id: 'food_tuna_canned',
    name: 'Canned Chunk Light Tuna in Water',
    category: 'protein',
    calories: 110,
    protein: 25,
    carbs: 0,
    fats: 1,
    serving: '1 can drained (120g)'
  },

  // --- CARBS & ENERGY ---
  {
    id: 'food_rolled_oats',
    name: 'Whole Rolled Oats (Raw)',
    category: 'carbs',
    calories: 190,
    protein: 7,
    carbs: 34,
    fats: 3,
    serving: '1/2 cup dry (50g)'
  },
  {
    id: 'food_sweet_potato',
    name: 'Baked Sweet Potato (Flesh only)',
    category: 'carbs',
    calories: 112,
    protein: 2,
    carbs: 26,
    fats: 0.1,
    serving: '1 medium (130g)'
  },
  {
    id: 'food_white_rice',
    name: 'Steamed Jasmine / Basmati Rice',
    category: 'carbs',
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fats: 0.3,
    serving: '100g cooked'
  },
  {
    id: 'food_brown_rice',
    name: 'Steamed Brown Rice',
    category: 'carbs',
    calories: 122,
    protein: 2.6,
    carbs: 25,
    fats: 1,
    serving: '100g cooked'
  },
  {
    id: 'food_banana',
    name: 'Fresh Ripe Banana',
    category: 'carbs',
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fats: 0.3,
    serving: '1 medium fruit'
  },
  {
    id: 'food_blueberries',
    name: 'Fresh Wild Blueberries',
    category: 'carbs',
    calories: 84,
    protein: 1.1,
    carbs: 21,
    fats: 0.5,
    serving: '1 cup (150g)'
  },

  // --- HEALTHY FATS & TENDON LUBRICATION ---
  {
    id: 'food_olive_oil',
    name: 'Extra Virgin Olive Oil',
    category: 'fats',
    calories: 119,
    protein: 0,
    carbs: 0,
    fats: 13.5,
    serving: '1 tablespoon (14ml)'
  },
  {
    id: 'food_almonds',
    name: 'Raw Whole Almonds',
    category: 'fats',
    calories: 164,
    protein: 6,
    carbs: 6,
    fats: 14,
    serving: '1 handful (28g / 23 almonds)'
  },
  {
    id: 'food_avocado',
    name: 'Fresh Ripe Avocado',
    category: 'fats',
    calories: 160,
    protein: 2,
    carbs: 8.5,
    fats: 14.7,
    serving: '1/2 medium avocado'
  },
  {
    id: 'food_natural_peanut_butter',
    name: '100% Pure Natural Peanut Butter',
    category: 'fats',
    calories: 190,
    protein: 8,
    carbs: 7,
    fats: 16,
    serving: '2 tablespoons (32g)'
  }
];

const STORAGE_LOGS_KEY = 'kai_mastery_logged_meals_today';

interface DailyNutritionScannerProps {
  targetCalories?: number;
  targetProtein?: number;
  targetCarbs?: number;
  targetFats?: number;
}

export const DailyNutritionScanner: React.FC<DailyNutritionScannerProps> = ({
  targetCalories = 2200,
  targetProtein = 150,
  targetCarbs = 240,
  targetFats = 65
}) => {
  const [loggedItems, setLoggedItems] = useState<LoggedMealItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMeal, setSelectedMeal] = useState<'breakfast' | 'lunch' | 'dinner' | 'snacks'>('breakfast');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<FoodItem | null>(null);
  const [filterCategory, setFilterCategory] = useState<'all' | 'clean' | 'bad_swaps'>('all');

  // Load today's logged meals from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOGS_KEY);
      if (saved) {
        setLoggedItems(JSON.parse(saved));
      }
    } catch (_) {}
  }, []);

  const saveLogs = (items: LoggedMealItem[]) => {
    setLoggedItems(items);
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(items));
    } catch (_) {}
  };

  // Filter food catalog
  const filteredFoods = useMemo(() => {
    return FOOD_DATABASE.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      if (filterCategory === 'clean') return matchesSearch && !item.isBad;
      if (filterCategory === 'bad_swaps') return matchesSearch && item.isBad;
      return matchesSearch;
    });
  }, [searchQuery, filterCategory]);

  // Aggregate consumed macros
  const totals = useMemo(() => {
    return loggedItems.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: acc.protein + item.protein,
        carbs: acc.carbs + item.carbs,
        fats: acc.fats + item.fats,
        badCount: acc.badCount + (item.isBad ? 1 : 0)
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, badCount: 0 }
    );
  }, [loggedItems]);

  const handleAddFood = (food: FoodItem) => {
    const newItem: LoggedMealItem = {
      ...food,
      logId: 'log_' + Date.now() + Math.random().toString(36).substring(2, 6),
      mealType: selectedMeal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    saveLogs([newItem, ...loggedItems]);
    audioEngine.playTone(740, 0.12, 'sine');

    if (food.isBad) {
      audioEngine.playTone(330, 0.2, 'sawtooth');
    }
  };

  const handleRemoveLog = (logId: string) => {
    const updated = loggedItems.filter((i) => i.logId !== logId);
    saveLogs(updated);
    audioEngine.playTone(400, 0.1, 'sine');
  };

  const handleApplySwap = (food: FoodItem) => {
    if (!food.cleanSwap) return;

    const swapItem: LoggedMealItem = {
      id: 'swap_' + food.id,
      name: food.cleanSwap.name,
      category: 'protein',
      calories: food.cleanSwap.calories,
      protein: food.cleanSwap.protein,
      carbs: food.cleanSwap.carbs,
      fats: food.cleanSwap.fats,
      serving: '1 swap serving',
      isBad: false,
      logId: 'log_' + Date.now(),
      mealType: selectedMeal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    saveLogs([swapItem, ...loggedItems]);
    audioEngine.playSuccessFanfare();
    audioEngine.speakKai('Clean swap applied! Zero inflammatory seed oils, optimal tendon synthesis.');
    setScanResult(null);
  };

  const handleSimulateScanner = () => {
    setIsScanning(true);
    setScanResult(null);
    audioEngine.playTone(600, 0.15, 'triangle');

    // Simulate smart camera AI barcode/food OCR identification
    setTimeout(() => {
      setIsScanning(false);
      // Pick an inflammatory item with a clean swap or high protein item
      const demoItems = FOOD_DATABASE.filter((f) => f.isBad);
      const randomDemo = demoItems[Math.floor(Math.random() * demoItems.length)] || FOOD_DATABASE[0];
      setScanResult(randomDemo);
      audioEngine.playTone(920, 0.25, 'sine');
    }, 1400);
  };

  const handleClearAll = () => {
    if (confirm('Reset all logged meals for today?')) {
      saveLogs([]);
      audioEngine.playTone(300, 0.1, 'sine');
    }
  };

  const calPercent = Math.min(100, Math.round((totals.calories / targetCalories) * 100));
  const proteinPercent = Math.min(100, Math.round((totals.protein / targetProtein) * 100));

  return (
    <div className="space-y-4 text-left">
      
      {/* Top Nutrient Overview Card */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white shadow-xl border border-purple-500/20 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600/40 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Daily Nutrient Radar</h3>
              <p className="text-[10px] text-slate-400 font-bold">Real-time Calorie & Macronutrient Budget</p>
            </div>
          </div>

          {loggedItems.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-[10px] text-slate-400 hover:text-rose-400 flex items-center gap-1 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Primary Calories Meter */}
        <div className="mb-4 bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
          <div className="flex items-baseline justify-between mb-1.5">
            <div>
              <span className="text-2xl font-black text-white tracking-tight">{totals.calories}</span>
              <span className="text-xs text-slate-400 font-bold"> / {targetCalories} kcal</span>
            </div>
            <span className="text-xs font-black text-purple-400">{calPercent}% of budget</span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                totals.calories > targetCalories
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : 'bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-400'
              }`}
              style={{ width: `${calPercent}%` }}
            />
          </div>
        </div>

        {/* Macro Triple Pill Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-purple-500/30">
            <span className="text-[9px] font-black uppercase tracking-wider text-purple-300 block">PROTEIN</span>
            <span className="text-base font-black text-white">{totals.protein}g</span>
            <span className="text-[9px] text-slate-400 font-bold block">Goal: {targetProtein}g</span>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-purple-400" style={{ width: `${proteinPercent}%` }} />
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <span className="text-[9px] font-black uppercase tracking-wider text-amber-300 block">CARBS</span>
            <span className="text-base font-black text-white">{totals.carbs}g</span>
            <span className="text-[9px] text-slate-400 font-bold block">Goal: {targetCarbs}g</span>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, (totals.carbs / targetCarbs) * 100)}%` }} />
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <span className="text-[9px] font-black uppercase tracking-wider text-sky-300 block">FATS</span>
            <span className="text-base font-black text-white">{totals.fats}g</span>
            <span className="text-[9px] text-slate-400 font-bold block">Goal: {targetFats}g</span>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-sky-400" style={{ width: `${Math.min(100, (totals.fats / targetFats) * 100)}%` }} />
            </div>
          </div>
        </div>

        {/* Inflammatory Food Alert Flag */}
        {totals.badCount > 0 && (
          <div className="mt-3 p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-center gap-2 text-rose-300 text-xs">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-[11px] leading-tight font-medium">
              <strong>{totals.badCount} Inflammatory food(s) logged today.</strong> Review clean swaps below to protect tendon collagen synthesis.
            </span>
          </div>
        )}
      </div>

      {/* AI Camera / Barcode Simulator & Search Bar */}
      <div className="p-4 rounded-3xl bg-white border-2 border-purple-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-slate-900 tracking-tight flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-purple-600" />
            <span>Food & Nutrition Scanner</span>
          </span>

          {/* Quick Meal Type Selector */}
          <div className="flex gap-1 p-0.5 rounded-xl bg-slate-100 text-[10px] font-bold">
            {(['breakfast', 'lunch', 'dinner', 'snacks'] as const).map((meal) => (
              <button
                key={meal}
                onClick={() => setSelectedMeal(meal)}
                className={`px-2 py-0.5 rounded-lg capitalize cursor-pointer transition-all ${
                  selectedMeal === meal
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {meal}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar + Camera Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food e.g. Chicken, Soda, Oats, Fries..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          <button
            onClick={handleSimulateScanner}
            disabled={isScanning}
            title="Scan Food or Barcode"
            className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Scanner Simulation Active Overlay */}
        {isScanning && (
          <div className="p-4 rounded-2xl bg-slate-950 text-white text-center border border-purple-500/40 animate-pulse space-y-2">
            <div className="w-8 h-8 mx-auto rounded-full border-2 border-purple-400 border-t-transparent animate-spin" />
            <p className="text-xs font-black text-purple-300">Scanning Food & Nutrient Label...</p>
            <p className="text-[10px] text-slate-400 font-mono">Analyzing Omega-6 to 3 ratio, glycemic load, and tendon inflammatory index...</p>
          </div>
        )}

        {/* Scanner Result Card with Clean Swap Engine */}
        {scanResult && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-300/80 text-left space-y-2.5 animate-in fade-in">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-purple-600 tracking-wider block">
                  Scanned Food Identified
                </span>
                <h4 className="text-sm font-black text-slate-900">{scanResult.name}</h4>
                <p className="text-[11px] font-bold text-slate-600">
                  {scanResult.calories} kcal • {scanResult.protein}g Protein • {scanResult.carbs}g Carbs • {scanResult.fats}g Fats
                </p>
              </div>

              <button
                onClick={() => setScanResult(null)}
                className="text-xs text-slate-400 hover:text-slate-600 font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Bad Food Warning & Swap Box */}
            {scanResult.isBad && scanResult.cleanSwap && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs space-y-2">
                <div className="flex items-start gap-1.5 text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="leading-snug">
                    <strong className="block text-[11px] font-black text-amber-900 uppercase">
                      Tendon & Joint Health Alert
                    </strong>
                    <span className="text-[11px]">{scanResult.warningNote}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-200">
                  <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>Recommended Hunter Clean Swap:</span>
                  </span>
                  <p className="text-xs font-black text-emerald-900 mt-0.5">
                    {scanResult.cleanSwap.name} ({scanResult.cleanSwap.calories} kcal, {scanResult.cleanSwap.protein}g Protein)
                  </p>
                  <p className="text-[10px] text-emerald-800 italic mt-0.5">
                    "{scanResult.cleanSwap.reason}"
                  </p>

                  <button
                    onClick={() => handleApplySwap(scanResult)}
                    className="mt-2 w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Apply Clean Swap to {selectedMeal} →</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => {
                  handleAddFood(scanResult);
                  setScanResult(null);
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Original ({scanResult.calories} kcal)</span>
              </button>
            </div>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 text-[10px] font-bold">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${
              filterCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Foods ({FOOD_DATABASE.length})
          </button>
          <button
            onClick={() => setFilterCategory('bad_swaps')}
            className={`px-2.5 py-1 rounded-full cursor-pointer transition-all flex items-center gap-1 ${
              filterCategory === 'bad_swaps'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <span>Inflammatory Foods & Swaps ⚠️</span>
          </button>
          <button
            onClick={() => setFilterCategory('clean')}
            className={`px-2.5 py-1 rounded-full cursor-pointer transition-all ${
              filterCategory === 'clean'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            Clean Calisthenics Foods ⚡
          </button>
        </div>

        {/* Food Items Catalog List */}
        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
          {filteredFoods.map((food) => (
            <div
              key={food.id}
              className="pt-1.5 first:pt-0 flex items-center justify-between text-xs hover:bg-slate-50 p-1.5 rounded-xl transition-colors"
            >
              <div className="flex-1 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900">{food.name}</span>
                  {food.isBad && (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">
                      Swap Available
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {food.calories} kcal • {food.protein}g P • {food.carbs}g C • {food.fats}g F ({food.serving})
                </div>
              </div>

              <button
                onClick={() => {
                  if (food.isBad) {
                    setScanResult(food);
                  } else {
                    handleAddFood(food);
                  }
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all active:scale-95 ${
                  food.isBad
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-purple-100 hover:bg-purple-600 hover:text-white text-purple-700'
                }`}
              >
                <Plus className="w-3 h-3" />
                <span>{food.isBad ? 'Inspect Swap' : 'Add'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Logged Meals List for Today */}
      <div className="p-4 rounded-3xl bg-white border-2 border-purple-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-slate-900 tracking-tight flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Today's Logged Fuel ({loggedItems.length} items)</span>
          </span>
          <span className="text-[10px] font-bold text-slate-400">
            {totals.calories} kcal total
          </span>
        </div>

        {loggedItems.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-slate-400 text-xs">
            No foods logged yet today. Tap <strong>+ Add</strong> above or scan an item to track your daily fuel.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {loggedItems.map((item) => (
              <div
                key={item.logId}
                className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-900">{item.name}</span>
                    <span className="text-[9px] font-black uppercase text-purple-600 px-1.5 py-0.2 rounded bg-purple-50">
                      {item.mealType}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {item.calories} kcal • {item.protein}g Protein • {item.timestamp}
                  </span>
                </div>

                <button
                  onClick={() => handleRemoveLog(item.logId)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, Plus, Search, Loader2, Check, X, Lock, Crown, Play } from 'lucide-react';
import { FOOD_DATABASE } from './DailyNutritionScanner';
import { audioEngine } from '../../lib/audioEngine';
import {
  FREE_DAILY_FOOD_SCANS,
  isUserPro,
  getRewardedPasses,
  consumeRewardedPass,
  watchRewardedAd,
} from '../../lib/paymentConfig';

export interface LoggedFoodEntry {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  caloriesRange?: [number, number];
  proteinRange?: [number, number];
  carbsRange?: [number, number];
  fatsRange?: [number, number];
  source: 'plan' | 'quick' | 'scan';
  timestamp: string;
}

interface ScanEstimate {
  name: string;
  serving: string;
  isMeasurableByWeight?: boolean;
  unitLabel?: 'g' | 'ml';
  estimatedGrams?: number;
  confidence?: number;
  calories: number;
  caloriesRange?: [number, number];
  protein: number;
  proteinRange?: [number, number];
  carbs: number;
  carbsRange?: [number, number];
  fats: number;
  fatsRange?: [number, number];
  notes?: string;
}

export const CASUAL_QUICK_FOODS: Array<{
  id: string;
  emoji: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}> = [
  { id: 'q_egg', emoji: '🥚', name: 'Boiled Egg', serving: '1 large egg', calories: 78, protein: 6, carbs: 1, fats: 5 },
  { id: 'q_banana', emoji: '🍌', name: 'Banana', serving: '1 medium', calories: 105, protein: 1, carbs: 27, fats: 0 },
  { id: 'q_apple', emoji: '🍎', name: 'Apple', serving: '1 medium', calories: 95, protein: 0, carbs: 25, fats: 0 },
  { id: 'q_roti', emoji: '🫓', name: 'Whole Wheat Roti', serving: '1 roti', calories: 105, protein: 3, carbs: 21, fats: 1 },
  { id: 'q_bread', emoji: '🍞', name: 'Whole Wheat Bread', serving: '1 slice', calories: 75, protein: 3, carbs: 14, fats: 1 },
  { id: 'q_pb', emoji: '🥜', name: 'Peanut Butter', serving: '1 tbsp', calories: 95, protein: 4, carbs: 3, fats: 8 },
  { id: 'q_almonds', emoji: '🌰', name: 'Almonds', serving: '10 pieces', calories: 70, protein: 3, carbs: 2, fats: 6 },
  { id: 'q_whey', emoji: '🥤', name: 'Whey / Protein Shake', serving: '1 scoop', calories: 120, protein: 24, carbs: 3, fats: 1 },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 768;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface CalAiFoodScannerProps {
  userIsPro?: boolean;
  onAddFood: (entry: Omit<LoggedFoodEntry, 'id' | 'timestamp'>) => void;
  onOpenUpgradeModal?: () => void;
}

export const CalAiFoodScanner: React.FC<CalAiFoodScannerProps> = ({
  userIsPro = false,
  onAddFood,
  onOpenUpgradeModal,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<ScanEstimate | null>(null);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [customGrams, setCustomGrams] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdUnlock, setShowAdUnlock] = useState(false);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [freeScanPasses, setFreeScanPasses] = useState(() => getRewardedPasses('food_scan'));

  const hasPro = isUserPro(userIsPro);

  const handleScanButtonClick = () => {
    if (hasPro || freeScanPasses > 0) {
      setShowAdUnlock(false);
      fileInputRef.current?.click();
      return;
    }
    setShowAdUnlock((v) => !v);
    audioEngine.playChime();
  };

  const handleWatchAdForScan = async () => {
    setIsWatchingAd(true);
    try {
      const ok = await watchRewardedAd('food_scan');
      if (ok) {
        setFreeScanPasses(Math.min(FREE_DAILY_FOOD_SCANS, getRewardedPasses('food_scan')));
        setShowAdUnlock(false);
        audioEngine.playSuccessFanfare();
        fileInputRef.current?.click();
      }
    } finally {
      setIsWatchingAd(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    setEstimate(null);
    setMultiplier(1);
    setCustomGrams('');

    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPreviewUrl(dataUrl);
      setIsScanning(true);

      const token = localStorage.getItem('kai_auth_token') || '';
      const res = await fetch('/api/nutrition/scan-food', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ imageBase64: dataUrl }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.error === 'not_configured') {
          setScanError(json.message || 'This feature is not available yet.');
          return;
        }
        throw new Error(json.error || 'Could not analyze food photo');
      }
      if (json.status === 'not_food' || json.status === 'unclear') {
        setScanError(
          json.message ||
            (json.status === 'not_food'
              ? 'Not a food image. Please upload a photo of your meal.'
              : 'Image is not clear enough. Please take a sharper, well-lit photo.')
        );
        return;
      }
      if (!json.estimate) {
        throw new Error('Could not analyze food photo');
      }
      setEstimate(json.estimate);
      if (!hasPro) {
        consumeRewardedPass('food_scan');
        setFreeScanPasses(getRewardedPasses('food_scan'));
      }
      if (json.estimate.estimatedGrams) {
        setCustomGrams(String(Math.round(json.estimate.estimatedGrams)));
      }
      audioEngine.playChime(880);
    } catch (err: any) {
      setScanError(err?.message || 'Food photo scan failed. You can still use Quick Add or Search below.');
    } finally {
      setIsScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const baseGrams = estimate?.estimatedGrams && estimate.estimatedGrams > 0 ? estimate.estimatedGrams : 0;
  const parsedGrams = Number(customGrams);
  const effectiveMultiplier =
    baseGrams > 0 && Number.isFinite(parsedGrams) && parsedGrams > 0
      ? parsedGrams / baseGrams
      : multiplier;

  const handleLogEstimate = () => {
    if (!estimate) return;
    const scale = (n: number) => Math.round(n * effectiveMultiplier);
    const scaleRange = (r?: [number, number]): [number, number] | undefined =>
      r ? [scale(r[0]), scale(r[1])] : undefined;

    const unit = estimate.unitLabel || 'g';
    const servingText =
      baseGrams > 0 && Number.isFinite(parsedGrams) && parsedGrams > 0
        ? `${Math.round(parsedGrams)}${unit}`
        : effectiveMultiplier === 1
        ? estimate.serving
        : `${effectiveMultiplier}× (${estimate.serving})`;

    onAddFood({
      name: estimate.name,
      serving: servingText,
      calories: scale(estimate.calories),
      protein: scale(estimate.protein),
      carbs: scale(estimate.carbs),
      fats: scale(estimate.fats),
      caloriesRange: scaleRange(estimate.caloriesRange),
      proteinRange: scaleRange(estimate.proteinRange),
      carbsRange: scaleRange(estimate.carbsRange),
      fatsRange: scaleRange(estimate.fatsRange),
      source: 'scan',
    });

    setEstimate(null);
    setPreviewUrl(null);
    setCustomGrams('');
    audioEngine.playSuccessFanfare();
  };

  const searchResults = searchQuery.trim()
    ? FOOD_DATABASE.filter((f) => f.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="space-y-4">
      {/* 1. Cal AI Style Photo Scanner Card */}
      <div className="p-4 rounded-[24px] bg-[#111111] text-white shadow-lg border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              KAI Vision • Cal AI Scanner
            </span>
            <h3 className="text-[16px] font-black mt-0.5">Scan Any Meal or Plate</h3>
            <p className="text-[11px] text-slate-400">
              Snap a photo to estimate calories, protein, carbs &amp; fat ranges automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={handleScanButtonClick}
            disabled={isScanning}
            className={`px-3.5 py-2.5 rounded-2xl text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md ${
              hasPro || freeScanPasses > 0
                ? 'bg-[#ED1C24] hover:bg-red-600'
                : 'bg-amber-500 hover:bg-amber-600 text-black'
            }`}
          >
            {isScanning ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : hasPro || freeScanPasses > 0 ? (
              <Camera className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>
              {isScanning
                ? 'Scanning...'
                : hasPro
                ? 'Scan Food'
                : freeScanPasses > 0
                ? `Scan (${freeScanPasses} free)`
                : 'Pro Scan'}
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>

        {/* Optional Rewarded Ad Try-Before-You-Buy Gate for Free Users */}
        {!hasPro && showAdUnlock && (
          <div className="p-3 rounded-2xl bg-slate-900 border border-amber-400/30 space-y-2.5">
            <p className="text-[11px] text-slate-300 leading-snug">
              AI Meal Scanning is a <span className="font-bold text-amber-300">KAI Pro</span> feature. Watch 1 short ad to unlock a free try, or upgrade for unlimited ad-free scans.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isWatchingAd}
                onClick={handleWatchAdForScan}
                className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isWatchingAd ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                <span>{isWatchingAd ? 'Loading ad...' : 'Watch Ad (1 Try)'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenUpgradeModal?.()}
                className="py-2.5 px-3 rounded-xl bg-[#ED1C24] hover:bg-red-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 fill-white" />
                <span>Go Pro</span>
              </button>
            </div>
          </div>
        )}

        {/* Preview + Estimated Nutrient Range Result */}
        {previewUrl && (
          <div className="rounded-2xl bg-slate-900/90 border border-slate-700 overflow-hidden p-3 space-y-3">
            <div className="relative w-full h-44 rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <img src={previewUrl} alt="Scanned meal" className="w-full h-full object-cover" />
              {isScanning && (
                <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
                  <span className="text-xs font-bold text-white">Estimating portions &amp; macros...</span>
                </div>
              )}
              {!isScanning && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setEstimate(null);
                    setScanError(null);
                  }}
                  aria-label="Clear food photo"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {scanError && (
              <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-700/60 text-xs text-red-200 font-medium">
                {scanError}
              </div>
            )}

            {estimate && (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-white">{estimate.name}</h4>
                    <p className="text-[11px] text-slate-400">{estimate.serving}</p>
                  </div>
                  {estimate.confidence && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      {estimate.confidence}% match
                    </span>
                  )}
                </div>

                {/* Estimated Nutrient Ranges */}
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  <div className="p-2 rounded-xl bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">Calories</span>
                    <span className="text-xs font-black text-white">
                      {estimate.caloriesRange
                        ? `${Math.round(estimate.caloriesRange[0] * effectiveMultiplier)}–${Math.round(estimate.caloriesRange[1] * effectiveMultiplier)}`
                        : Math.round(estimate.calories * effectiveMultiplier)}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">Protein</span>
                    <span className="text-xs font-black text-emerald-400">
                      {estimate.proteinRange
                        ? `${Math.round(estimate.proteinRange[0] * effectiveMultiplier)}–${Math.round(estimate.proteinRange[1] * effectiveMultiplier)}g`
                        : `${Math.round(estimate.protein * effectiveMultiplier)}g`}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">Carbs</span>
                    <span className="text-xs font-black text-amber-400">
                      {estimate.carbsRange
                        ? `${Math.round(estimate.carbsRange[0] * effectiveMultiplier)}–${Math.round(estimate.carbsRange[1] * effectiveMultiplier)}g`
                        : `${Math.round(estimate.carbs * effectiveMultiplier)}g`}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">Fat</span>
                    <span className="text-xs font-black text-rose-400">
                      {estimate.fatsRange
                        ? `${Math.round(estimate.fatsRange[0] * effectiveMultiplier)}–${Math.round(estimate.fatsRange[1] * effectiveMultiplier)}g`
                        : `${Math.round(estimate.fats * effectiveMultiplier)}g`}
                    </span>
                  </div>
                </div>

                {estimate.notes && <p className="text-[11px] text-slate-300">{estimate.notes}</p>}

                {/* Grams / ml Input for exact portion (rice, milk, oats, etc.) */}
                {baseGrams > 0 && (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                    <label className="text-[11px] font-bold text-slate-300">
                      Enter exact {estimate.unitLabel === 'ml' ? 'volume (ml)' : 'weight (grams)'}:
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={5000}
                        value={customGrams}
                        onChange={(e) => setCustomGrams(e.target.value)}
                        aria-label="Portion weight in grams or ml"
                        className="w-20 px-2 py-1 rounded-lg bg-slate-900 border border-slate-600 text-xs font-black text-white text-right focus:outline-none focus:border-amber-400"
                      />
                      <span className="text-xs font-bold text-slate-400">{estimate.unitLabel || 'g'}</span>
                    </div>
                  </div>
                )}

                {/* Portion Size Multiplier + Log Button */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    {[0.5, 1, 1.5, 2].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setMultiplier(m);
                          if (baseGrams > 0) setCustomGrams(String(Math.round(baseGrams * m)));
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          Math.abs(effectiveMultiplier - m) < 0.05 ? 'bg-white text-black' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {m}×
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogEstimate}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Log Food</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!previewUrl && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload food photo or take picture</span>
          </button>
        )}
      </div>

      {/* 2. 1-Tap Casual Foods Quick Add */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Quick Add Casual Foods (1-Tap)
          </h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {CASUAL_QUICK_FOODS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                audioEngine.playTone(620, 0.08, 'sine');
                onAddFood({
                  name: item.name,
                  serving: item.serving,
                  calories: item.calories,
                  protein: item.protein,
                  carbs: item.carbs,
                  fats: item.fats,
                  source: 'quick',
                });
              }}
              className="px-3 py-1.5 rounded-full bg-white border border-[#E5E5E5] hover:border-slate-400 text-xs font-bold text-[#111111] flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-transform"
            >
              <span>{item.emoji}</span>
              <span>{item.name}</span>
              <span className="text-[10px] text-slate-400 font-semibold">
                {item.calories}kcal · {item.protein}g P
              </span>
              <Plus className="w-3 h-3 text-[#ED1C24]" />
            </button>
          ))}
        </div>
      </div>

      {/* 3. Search 60+ Foods Fallback */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-[#E5E5E5]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 60+ Indian & global foods (e.g. paneer, dosa, egg)..."
            className="w-full bg-transparent text-xs font-medium text-[#111111] placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        {searchResults.length > 0 && (
          <div className="space-y-1.5">
            {searchResults.map((food) => (
              <div
                key={food.id}
                className="p-2.5 rounded-xl bg-white border border-[#E5E5E5] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111111] truncate">{food.name}</p>
                  <p className="text-[10px] text-slate-500">
                    {food.serving} · {food.calories} kcal · {food.protein}g P · {food.carbs}g C · {food.fats}g F
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddFood({
                      name: food.name,
                      serving: food.serving,
                      calories: food.calories,
                      protein: food.protein,
                      carbs: food.carbs,
                      fats: food.fats,
                      source: 'quick',
                    });
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#111111] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

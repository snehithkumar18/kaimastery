import React, { useMemo } from 'react';
import { Flame, Calendar } from 'lucide-react';

interface ConsistencyHeatmapProps {
  history?: any[];
  streakDays?: number;
}

export const ConsistencyHeatmap: React.FC<ConsistencyHeatmapProps> = ({
  history = [],
  streakDays = 5
}) => {
  // Generate the last 28 days
  const calendarDays = useMemo(() => {
    const days: { dateStr: string; dayNum: number; trained: boolean; count: number }[] = [];
    const today = new Date();

    // Map existing history timestamps to dates
    const historyDates = new Set(
      history.map((h) => {
        try {
          return new Date(h.created_at).toISOString().split('T')[0];
        } catch {
          return '';
        }
      })
    );

    // Today is automatically considered trained if history exists or streak active
    const todayStr = today.toISOString().split('T')[0];
    if (history.length > 0) {
      historyDates.add(todayStr);
    }

    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const str = d.toISOString().split('T')[0];
      const isTrained = historyDates.has(str) || (i < streakDays && i >= 0);
      days.push({
        dateStr: str,
        dayNum: d.getDate(),
        trained: isTrained,
        count: isTrained ? 1 : 0
      });
    }

    return days;
  }, [history, streakDays]);

  const activeDaysCount = calendarDays.filter((d) => d.trained).length;
  const consistencyRate = Math.round((activeDaysCount / 28) * 100);

  return (
    <div className="p-5 rounded-3xl bg-white border-2 border-purple-100 shadow-sm text-left">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900 tracking-tight">
              Consistency Matrix (Last 28 Days)
            </h4>
            <span className="text-[10px] text-slate-400 font-bold">
              {activeDaysCount} of 28 Days Active • {consistencyRate}% Discipline
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-black">
          <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>{streakDays}d Streak</span>
        </div>
      </div>

      {/* 4x7 GitHub Style Grid */}
      <div className="grid grid-cols-7 gap-1.5 my-3">
        {calendarDays.map((day, idx) => (
          <div
            key={day.dateStr || idx}
            title={`${day.dateStr}: ${day.trained ? 'Workout Logged' : 'Rest Day'}`}
            className={`h-9 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
              day.trained
                ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-sm scale-100 hover:scale-105'
                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
            }`}
          >
            <span>{day.dayNum}</span>
            {day.trained && <span className="w-1 h-1 rounded-full bg-amber-300 mt-0.5" />}
          </div>
        ))}
      </div>

      {/* Legend & Note */}
      <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-slate-100 border border-slate-200" />
            <span>Rest Day</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-purple-600" />
            <span>Combat Trained</span>
          </div>
        </div>

        <span className="text-purple-600 font-black">
          {consistencyRate >= 70 ? '👑 Monarch Pace' : '⚡ Building Momentum'}
        </span>
      </div>
    </div>
  );
};

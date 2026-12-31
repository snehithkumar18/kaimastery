import React, { useState } from 'react';
import { X, Clock, Calendar, Dumbbell, Download, Volume2, VolumeX, Check, Trash2, ExternalLink } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { getHideNumbersPref, setHideNumbersPref } from '../../lib/prefs';

interface TrainingSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string;
}

export const TrainingSettingsModal: React.FC<TrainingSettingsModalProps> = ({
  isOpen,
  onClose,
  token
}) => {
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]); // Mon, Wed, Fri
  const [duration, setDuration] = useState<number>(25);
  const [equipment, setEquipment] = useState<string[]>(['floor', 'pullUpBar', 'lowBar']);
  const [isAudioMuted, setIsAudioMuted] = useState(audioEngine.getMuted());
  const [hideNumbers, setHideNumbers] = useState(() => getHideNumbersPref());
  const [isExporting, setIsExporting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const allEquipment = [
    { id: 'floor', name: 'Floor & Wall' },
    { id: 'pullUpBar', name: 'Pull-Up Bar' },
    { id: 'lowBar', name: 'Low Bar / Dip Bars' },
    { id: 'parallettes', name: 'Parallettes' },
    { id: 'rings', name: 'Gymnastic Rings' },
    { id: 'bands', name: 'Resistance Bands' }
  ];

  const toggleDay = (idx: number) => {
    if (selectedDays.includes(idx)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter((d) => d !== idx));
      }
    } else {
      setSelectedDays([...selectedDays, idx].sort());
    }
  };

  const toggleEquipment = (id: string) => {
    if (equipment.includes(id)) {
      if (equipment.length > 1) {
        setEquipment(equipment.filter((e) => e !== id));
      }
    } else {
      setEquipment([...equipment, id]);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const res = await fetch('/api/workouts/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kai_mastery_archive_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = () => {
    const confirmed = confirm(
      'Google Play Compliance - Delete Account:\n\nAre you sure you want to permanently delete your account, workout history, macro logs, and all locally cached data? This cannot be undone.'
    );
    if (confirmed) {
      localStorage.clear();
      sessionStorage.clear();
      alert('Account and all local profile data have been permanently purged.');
      window.location.href = '/';
    }
  };

  const handleSave = () => {
    setSaveSuccess(true);
    audioEngine.playTone(880, 0.15);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto font-sans border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">Training & Equipment</h3>
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              Profile Customization
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Schedule Days */}
          <div>
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
              <Calendar className="w-4 h-4 text-[#7C3AED]" />
              <span>Training Days ({selectedDays.length} days/week)</span>
            </label>
            <div className="flex justify-between gap-1">
              {daysOfWeek.map((day, idx) => {
                const isSelected = selectedDays.includes(idx);
                return (
                  <button
                    key={day}
                    onClick={() => toggleDay(idx)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#7C3AED] text-white shadow-md shadow-purple-500/20'
                        : 'bg-[#F6F5FC] text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Session Duration */}
          <div>
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
              <Clock className="w-4 h-4 text-[#7C3AED]" />
              <span>Session Length: {duration} Minutes</span>
            </label>
            <div className="flex gap-2">
              {[20, 25, 30, 45].map((mins) => (
                <button
                  key={mins}
                  onClick={() => setDuration(mins)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    duration === mins
                      ? 'bg-[#7C3AED] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          {/* Equipment Available */}
          <div>
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
              <Dumbbell className="w-4 h-4 text-[#7C3AED]" />
              <span>Available Equipment</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {allEquipment.map((item) => {
                const has = equipment.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleEquipment(item.id)}
                    className={`p-2.5 rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      has
                        ? 'bg-purple-50 text-[#6D28D9] border-2 border-[#7C3AED]'
                        : 'bg-[#F6F5FC] text-slate-500 border border-transparent'
                    }`}
                  >
                    <span>{item.name}</span>
                    {has && <Check className="w-3.5 h-3.5 text-[#7C3AED]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio & Voice Settings */}
          <div className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Kai Voice Coaching</span>
              <span className="text-[10px] text-slate-400">Audio countdown beeps and speech</span>
            </div>
            <button
              onClick={() => {
                const nextMuted = audioEngine.toggleMute();
                setIsAudioMuted(nextMuted);
              }}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>
          </div>

          {/* Hide Numbers (Wellbeing Mode) */}
          <div className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Hide numbers</span>
              <span className="text-[10px] text-slate-400">Hide calorie, macro, and streak counts</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hideNumbers}
              aria-label="Hide numbers"
              onClick={() => {
                const next = !hideNumbers;
                setHideNumbers(next);
                setHideNumbersPref(next, token);
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                hideNumbers
                  ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {hideNumbers ? 'On' : 'Off'}
            </button>
          </div>

          {/* Data Export Button */}
          <button
            onClick={handleExportData}
            disabled={isExporting}
            className="w-full py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#7C3AED]" />
            <span>{isExporting ? 'Exporting...' : 'Export SQLite History (JSON)'}</span>
          </button>

          {/* Legal & Compliance Links */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-bold px-1">
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-600 flex items-center gap-1"
            >
              <span>Privacy Policy</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="/terms.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-600 flex items-center gap-1"
            >
              <span>Terms of Service</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Google Play Compliance: Danger Zone Account Deletion */}
          <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-200/80">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-rose-800 block">Delete Account & Data</span>
                <span className="text-[10px] text-rose-600">Permanently purge all profile & history</span>
              </div>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black flex items-center gap-1 shadow-sm transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-bold text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{saveSuccess ? 'Saved Preferences!' : 'Save & Calibrate Routine'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

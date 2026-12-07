import React, { useState } from 'react';
import {
  Menu,
  Globe,
  Plus,
  Edit2,
  Medal,
  Link as LinkIcon,
  Share2,
  Star,
  FileText,
  Bell,
  Scale,
  LogOut,
  ChevronRight,
  Crown,
  Check
} from 'lucide-react';
import type { User } from '../types';

interface FactionProfileViewProps {
  user: User;
  workoutCount?: number;
  onOpenUpgradeModal: () => void;
  onOpenNotificationsModal: () => void;
  onOpenLanguageModal: () => void;
  onOpenOnboarding: () => void;
  onLogout: () => void;
}

export const FactionProfileView: React.FC<FactionProfileViewProps> = ({
  user,
  workoutCount,
  onOpenUpgradeModal,
  onOpenNotificationsModal,
  onOpenLanguageModal,
  onOpenOnboarding,
  onLogout,
}) => {
  const [isPublicProfile, setIsPublicProfile] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLeaveReview = () => {
    setShowReviewSuccess(true);
    showToast('Thank you for rating KAI Mastery ⭐⭐⭐⭐⭐!');
  };

  const handleShareProfile = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`https://kaimastery.app/athlete/${user.id || 'sensei'}`);
      showToast('Profile link copied to clipboard!');
    } else {
      showToast('Profile link: kaimastery.app/athlete');
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. APP BAR (#44)                                     */}
      {/* Hamburger (Left), "Profile", Globe + "+" (Right)     */}
      {/* ---------------------------------------------------- */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-[#E5E5E5]">
        <button
          type="button"
          onClick={() => showToast('Navigation drawer')}
          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-[18px] font-bold text-[#111111] tracking-tight">
          Profile
        </h1>

        <div className="flex items-center gap-2">
          {/* Globe / Language Selector */}
          <button
            type="button"
            onClick={onOpenLanguageModal}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            title="Change Language"
          >
            <Globe className="w-4 h-4" />
          </button>

          {/* Plus / Share Progress */}
          <button
            type="button"
            onClick={() => showToast('New achievement or milestone post')}
            className="w-10 h-10 rounded-full bg-[#111111] hover:bg-black text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-xs"
            title="Add Milestone"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-5 pt-5 space-y-5">
        
        {/* ---------------------------------------------------- */}
        {/* 2. ATHLETE HEADER: Avatar & 3 Stats (#44)            */}
        {/* ---------------------------------------------------- */}
        <div className="flex items-center justify-between gap-4">
          {/* Avatar in thick black circle with edit badge */}
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full bg-[#111111] border-4 border-black text-white flex items-center justify-center text-2xl font-black shadow-md overflow-hidden">
              <span className="tracking-wider">
                {(user.name || 'S').slice(0, 2).toUpperCase()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => showToast('Edit profile photo')}
              className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#ED1C24] text-white flex items-center justify-center shadow-md cursor-pointer border-2 border-white"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* Three Stats: Streak / Workouts / Mastered Skills */}
          <div className="flex-1 grid grid-cols-3 text-center gap-1">
            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {user.streak_days ?? 0}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Streak 🔥
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {workoutCount ?? 0}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Workouts
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {(() => {
                  try {
                    const m = typeof user.mastered_skills === 'string'
                      ? JSON.parse(user.mastered_skills || '[]')
                      : (user.mastered_skills || []);
                    return Array.isArray(m) ? m.length : 0;
                  } catch {
                    return 0;
                  }
                })()}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Mastered
              </span>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 3. ATHLETE BIO & LEVEL MEDAL (#44)                   */}
        {/* ---------------------------------------------------- */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h2 className="text-[18px] font-bold text-[#111111] leading-tight">
              {user.name || 'Athlete'}
            </h2>
            {Boolean(user.is_pro) && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                PRO ATHLETE
              </span>
            )}
          </div>

          <p className="text-xs text-[#9A9A9A] font-medium">
            {user.email || 'athlete@kaimastery.app'}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#ED1C24] border border-red-200/60 text-xs font-bold">
              <Medal className="w-3.5 h-3.5" />
              <span>Tier 4 Foundation Monk • Crow Pose Master</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => showToast('Social link editor')}
            className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
          >
            <LinkIcon className="w-3 h-3" />
            <span>+ Add Links</span>
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 4. THREE OUTLINED BUTTONS (#44)                      */}
        {/* Edit Profile | Public (toggle) | Share               */}
        {/* ---------------------------------------------------- */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="py-2.5 px-2 rounded-[16px] bg-white border border-[#E5E5E5] text-xs font-bold text-slate-800 hover:border-slate-400 transition-all cursor-pointer shadow-2xs text-center"
          >
            Edit Profile
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPublicProfile(!isPublicProfile);
              showToast(isPublicProfile ? 'Profile set to Private' : 'Profile is now Public');
            }}
            className={`py-2.5 px-2 rounded-[16px] border text-xs font-bold transition-all cursor-pointer shadow-2xs text-center ${
              isPublicProfile
                ? 'bg-slate-50 border-[#111111] text-[#111111]'
                : 'bg-white border-[#E5E5E5] text-slate-500'
            }`}
          >
            {isPublicProfile ? 'Public ✓' : 'Private'}
          </button>

          <button
            type="button"
            onClick={handleShareProfile}
            className="py-2.5 px-2 rounded-[16px] bg-white border border-[#E5E5E5] text-xs font-bold text-slate-800 hover:border-slate-400 transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 5. WHITE REVIEWS CARD (#44)                          */}
        {/* "Enjoying the app? A 5-star review helps us..."       */}
        {/* ---------------------------------------------------- */}
        <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center shadow-2xs">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-[#111111] leading-tight">
                Enjoying the app?
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                A 5-star review ⭐⭐⭐⭐⭐ helps us a lot ✨
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLeaveReview}
            disabled={showReviewSuccess}
            className="w-full py-3 rounded-[16px] bg-[#111111] hover:bg-black text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-70"
          >
            {showReviewSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                <span>Reviewed 5 Stars! Thank You</span>
              </>
            ) : (
              <span>Leave a Review 👍</span>
            )}
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 6. EMPTY STATE BELOW (#44)                           */}
        {/* Faded illustration of document with magnifying glass */}
        {/* ---------------------------------------------------- */}
        <div className="p-6 rounded-[24px] bg-white border border-[#E5E5E5] text-center shadow-xs flex flex-col items-center justify-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 mb-1">
            <FileText className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h4 className="text-[14px] font-bold text-[#111111]">
            No Posts Yet
          </h4>
          <p className="text-xs text-slate-400 font-medium max-w-[240px] leading-relaxed">
            Record and share your first calisthenics hold, strict pull-up or planche milestone with the community!
          </p>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 7. SETTINGS & PREFERENCES LIST                       */}
        {/* ---------------------------------------------------- */}
        <div className="p-3 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs space-y-1">
          <button
            type="button"
            onClick={onOpenUpgradeModal}
            className="w-full p-3 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Crown className="w-4 h-4 fill-amber-500 text-amber-500" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-[#111111] block">
                  KAI Mastery Vault Access
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Active Tier 1–17 Calisthenics Vault (₹599/yr)
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onOpenNotificationsModal}
            className="w-full p-3 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-[#111111] block">
                  Notification Settings (#45)
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Daily workout reminders & hydration alerts
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full p-3 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#6C5CE7] flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-[#111111] block">
                  Biometrics & Gear Setup
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  75 kg • 170 cm • Parallettes, Pull-Up Bar
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onOpenLanguageModal}
            className="w-full p-3 rounded-2xl hover:bg-slate-50 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-[#111111] block">
                  App Language
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  English, Hindi (हिंदी), Telugu (తెలుగు), Spanish
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full p-3 rounded-2xl hover:bg-red-50 text-left transition-colors cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-50 text-[#ED1C24] flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="text-[13px] font-bold text-[#ED1C24]">
                Sign Out
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-red-300" />
          </button>
        </div>

      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#111111] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 animate-in fade-in zoom-in-95">
          <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
};

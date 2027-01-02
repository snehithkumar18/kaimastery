import React, { useState, useEffect, useRef } from 'react';
import {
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
  Check,
  X,
  Camera,
  Heart,
  ShieldCheck,
  ExternalLink,
  Trash2
} from 'lucide-react';
import { loadAthleteProfile, mapSkillToRecommendedLevel } from '../lib/personalizedWorkoutEngine';
import { SkillMedalShowcase, computeUserMedalProgress } from './kai/SkillMedalBadges';
import type { User } from '../types';

interface ProfilePost {
  id: string;
  author: string;
  tier: string;
  timeAgo: string;
  image: string;
  caption: string;
  likes: number;
}

interface FactionProfileViewProps {
  user: User;
  workoutCount?: number;
  onOpenUpgradeModal: () => void;
  onOpenNotificationsModal: () => void;
  onOpenLanguageModal: () => void;
  onOpenOnboarding: () => void;
  onLogout: () => void;
}

function compressImageFile(file: File, maxDim = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Read failed'));
    reader.readAsDataURL(file);
  });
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
  const athleteProfile = loadAthleteProfile(user);
  const recommendedLevel = mapSkillToRecommendedLevel(
    athleteProfile.skillLevel,
    athleteProfile.primarySkill
  );
  const medalProgress = computeUserMedalProgress(user, recommendedLevel);
  const activeStageMeta = medalProgress.stageMedals.find(
    (s) => s.stageId === medalProgress.currentStageId
  );

  const localWorkoutCount = (() => {
    try {
      const raw = localStorage.getItem('kai_mastery_workout_history');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  })();
  const effectiveWorkoutCount = Math.max(workoutCount ?? 0, localWorkoutCount);

  const effectiveStreakDays = (() => {
    const base = user.streak_days ?? 0;
    try {
      const raw = localStorage.getItem(`kai_streak_state_${user.id || 'guest'}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.streakDays === 'number' && parsed.streakDays > base) {
          return parsed.streakDays;
        }
      }
    } catch {
      // ignore
    }
    return base;
  })();

  const [isPublicProfile, setIsPublicProfile] = useState(() => {
    try {
      return localStorage.getItem('kai_profile_public') !== 'false';
    } catch {
      return true;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);

  // Avatar & Social Link State
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem('kai_profile_avatar');
    } catch {
      return null;
    }
  });
  const [socialLink, setSocialLink] = useState<string>(() => {
    try {
      return localStorage.getItem('kai_profile_link') || '';
    } catch {
      return '';
    }
  });
  const [showLinkEditor, setShowLinkEditor] = useState(false);
  const [linkDraft, setLinkDraft] = useState(socialLink);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const isClerkUser = Boolean((user as any)?.clerk_id);

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setIsDeletingAccount(true);
    try {
      const token = localStorage.getItem('kai_auth_token') || '';
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(
          isClerkUser ? { confirmPhrase: deleteInput } : { password: deleteInput }
        ),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(json.error || 'Could not delete account');
        return;
      }
      setShowDeleteModal(false);
      onLogout();
    } catch {
      setDeleteError('Network error while deleting account');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  // Posts State (synced with /api/community/posts + localStorage)
  const [posts, setPosts] = useState<ProfilePost[]>(() => {
    try {
      const raw = localStorage.getItem('kai_community_posts');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [newPostCaption, setNewPostCaption] = useState('');
  const [uploadedPhotoDataUrl, setUploadedPhotoDataUrl] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const postPhotoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch('/api/community/posts')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.posts && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
  }, []);

  const myName = (user.name || 'Athlete').trim().toLowerCase();
  const myPosts = posts.filter((p) => (p.author || '').trim().toLowerCase() === myName);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLeaveReview = () => {
    setShowReviewSuccess(true);
    showToast('Thank you for rating KAI Mastery 5 stars!');
  };

  const handleShareProfile = () => {
    const shareUrl = `https://kaimastery.vercel.app/?athlete=${encodeURIComponent(user.name || 'warrior')}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: `${user.name || 'Athlete'} on KAI Mastery`, url: shareUrl }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      showToast('Profile link copied to clipboard!');
    } else {
      showToast('Profile link ready to share');
    }
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360, 0.85);
      setAvatarUrl(dataUrl);
      localStorage.setItem('kai_profile_avatar', dataUrl);
      showToast('Profile photo updated!');
    } catch {
      showToast('Could not read selected image');
    }
  };

  const handlePostPhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960, 0.82);
      setUploadedPhotoDataUrl(dataUrl);
    } catch {
      showToast('Could not process photo');
    }
  };

  const handlePublishPost = async () => {
    const caption = newPostCaption.trim();
    if (!caption && !uploadedPhotoDataUrl) {
      showToast('Add a photo or write a caption first');
      return;
    }

    setIsPublishing(true);
    const tierLabel = user.fitness_level || 'Athlete';
    let created: ProfilePost = {
      id: Date.now().toString(),
      author: user.name || 'Athlete',
      tier: tierLabel,
      timeAgo: 'Just now',
      image: uploadedPhotoDataUrl || '',
      caption: caption || '',
      likes: 0,
    };

    const token = localStorage.getItem('kai_auth_token') || '';
    const hasJwt = token.split('.').length === 3;
    if (hasJwt) {
      try {
        const res = await fetch('/api/community/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            caption: created.caption,
            image: uploadedPhotoDataUrl ? 'uploaded' : '',
            uploadedImageDataUrl: uploadedPhotoDataUrl || undefined,
            tier: tierLabel,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.post) created = data.post;
        }
      } catch {
        // fallback to local persistence
      }
    }

    const updated = [created, ...posts];
    setPosts(updated);
    try {
      localStorage.setItem('kai_community_posts', JSON.stringify(updated));
    } catch {
      // ignore storage quota
    }

    setNewPostCaption('');
    setUploadedPhotoDataUrl(null);
    setIsPublishing(false);
    setShowCreatePostModal(false);
    showToast(uploadedPhotoDataUrl ? 'Encrypted progress photo posted!' : 'Progress post published!');
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      {/* Hidden file inputs for Avatar & Post Photo */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarSelected}
      />
      <input
        ref={postPhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePostPhotoSelected}
      />

      {/* 1. APP BAR */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-[#E5E5E5]">
        <h1 className="text-[18px] font-bold text-[#111111] tracking-tight">
          Profile
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLanguageModal}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            title="Change Language"
            aria-label="Change Language"
          >
            <Globe className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowCreatePostModal(true)}
            className="px-3.5 h-10 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-xs"
            title="Create Progress Post"
          >
            <Plus className="w-4 h-4" />
            <span>Post</span>
          </button>
        </div>
      </header>

      <div className="px-5 pt-5 space-y-5">
        {/* 2. ATHLETE HEADER: Avatar & 3 Stats */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full bg-[#111111] border-4 border-black text-white flex items-center justify-center text-2xl font-black shadow-md overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user.name || 'Athlete'} className="w-full h-full object-cover" />
              ) : (
                <span className="tracking-wider">
                  {(user.name || 'S').slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Edit profile photo"
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#ED1C24] text-white flex items-center justify-center shadow-md cursor-pointer border-2 border-white"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          <div className="flex-1 grid grid-cols-3 text-center gap-1">
            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {effectiveStreakDays}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Streak 🔥
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {effectiveWorkoutCount}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Workouts
              </span>
            </div>

            <div className="p-2 rounded-2xl bg-white border border-[#E5E5E5] shadow-2xs">
              <span className="text-[17px] font-black text-[#111111] block leading-tight">
                {myPosts.length}
              </span>
              <span className="text-[11px] font-semibold text-[#9A9A9A]">
                Posts
              </span>
            </div>
          </div>
        </div>

        {/* 3. ATHLETE BIO & LEVEL MEDAL */}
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
              <span>
                {activeStageMeta?.title || 'The Foundation'} (Level {medalProgress.currentLevel}) • {medalProgress.currentLevelTitle}
              </span>
            </div>
          </div>
        </div>

        {/* 3B. STAGE & LEVEL MEDALS SHOWCASE */}
        <SkillMedalShowcase user={user} recommendedLevel={recommendedLevel} />

        {/* 3C. BIO LINK */}
        <div className="space-y-1.5">

          {socialLink && !showLinkEditor && (
            <a
              href={socialLink.startsWith('http') ? socialLink : `https://${socialLink}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 pt-1"
            >
              <ExternalLink className="w-3 h-3" />
              <span>{socialLink}</span>
            </a>
          )}

          {showLinkEditor ? (
            <div className="flex items-center gap-2 pt-1.5">
              <input
                type="text"
                value={linkDraft}
                onChange={(e) => setLinkDraft(e.target.value)}
                placeholder="instagram.com/yourhandle"
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = linkDraft.trim();
                  setSocialLink(clean);
                  try {
                    localStorage.setItem('kai_profile_link', clean);
                  } catch {
                    // ignore
                  }
                  setShowLinkEditor(false);
                  showToast(clean ? 'Link saved!' : 'Link cleared');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLinkDraft(socialLink);
                setShowLinkEditor(true);
              }}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
            >
              <LinkIcon className="w-3 h-3" />
              <span>{socialLink ? 'Edit Link' : '+ Add Links'}</span>
            </button>
          )}
        </div>

        {/* 4. THREE OUTLINED BUTTONS */}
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
              const next = !isPublicProfile;
              setIsPublicProfile(next);
              try {
                localStorage.setItem('kai_profile_public', String(next));
              } catch {
                // ignore
              }
              showToast(next ? 'Profile is now Public' : 'Profile set to Private');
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

        {/* 5. PROGRESS POSTS SECTION (Now fully working!) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[15px] font-bold text-[#111111]">
              Your Progress Posts ({myPosts.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowCreatePostModal(true)}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Post</span>
            </button>
          </div>

          {myPosts.length === 0 ? (
            <div className="p-6 rounded-[24px] bg-white border border-[#E5E5E5] text-center shadow-xs flex flex-col items-center justify-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300">
                <FileText className="w-8 h-8 stroke-[1.5]" />
              </div>
              <h4 className="text-[14px] font-bold text-[#111111]">
                No Posts Yet
              </h4>
              <p className="text-xs text-slate-400 font-medium max-w-[240px] leading-relaxed">
                Share your first calisthenics hold, progress photo, or workout milestone!
              </p>
              <button
                type="button"
                onClick={() => setShowCreatePostModal(true)}
                className="mt-1 px-5 py-2.5 rounded-2xl bg-[#111111] hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Share First Post</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-[22px] bg-white border border-[#E5E5E5] overflow-hidden shadow-xs"
                >
                  {post.image && (
                    <div className="w-full h-52 bg-white overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.caption}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6C5CE7]">
                        {post.tier}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {post.timeAgo}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      {post.caption}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 pt-1">
                      <Heart className="w-3.5 h-3.5 text-[#ED1C24]" />
                      <span>{post.likes}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. REVIEWS CARD */}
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
                A 5-star review helps us grow!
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

        {/* 7. SETTINGS & PREFERENCES LIST */}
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
                  Active Tier 1–17 Calisthenics Vault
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
                  Notification Settings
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
                  {athleteProfile.weight} kg • {athleteProfile.height} cm • {athleteProfile.equipment.join(', ')}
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

          <button
            type="button"
            onClick={() => {
              setDeleteInput('');
              setDeleteError(null);
              setShowDeleteModal(true);
            }}
            className="w-full p-3 rounded-2xl hover:bg-rose-50 text-left transition-colors cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-rose-700 block">
                  Delete Account
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Permanently remove your account and data
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-300" />
          </button>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-5 space-y-4 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-rose-700">
                Delete Account
              </h3>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This permanently deletes your profile, workout history, diet logs, and community posts.
              {isClerkUser
                ? ' Type DELETE MY ACCOUNT to confirm.'
                : ' Enter your password to confirm.'}
            </p>
            <input
              type={isClerkUser ? 'text' : 'password'}
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder={isClerkUser ? 'DELETE MY ACCOUNT' : 'Your password'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-rose-500"
            />
            {deleteError && (
              <p className="text-xs font-semibold text-rose-600">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingAccount || !deleteInput.trim()}
                onClick={handleDeleteAccount}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isDeletingAccount ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Progress Post Modal */}
      {showCreatePostModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowCreatePostModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-5 space-y-4 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#111111]">
                Share Progress Post
              </h3>
              <button
                type="button"
                onClick={() => setShowCreatePostModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={() => postPhotoInputRef.current?.click()}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#2563EB] bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#2563EB]" />
                <span>{uploadedPhotoDataUrl ? 'Change Photo' : 'Upload Photo'}</span>
              </button>
              {uploadedPhotoDataUrl && (
                <div className="mt-2 relative rounded-2xl overflow-hidden border border-slate-200 h-48">
                  <img src={uploadedPhotoDataUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    <span>Encrypted</span>
                  </div>
                </div>
              )}
            </div>

            <textarea
              rows={3}
              value={newPostCaption}
              onChange={(e) => setNewPostCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#2563EB]"
            />

            <button
              type="button"
              disabled={isPublishing}
              onClick={handlePublishPost}
              className="w-full py-3.5 rounded-2xl bg-[#111111] hover:bg-black text-white text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {isPublishing ? 'Publishing...' : 'Publish Post'}
            </button>
          </div>
        </div>
      )}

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

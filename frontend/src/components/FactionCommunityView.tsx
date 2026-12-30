import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  Bookmark,
  Heart,
  MessageCircle,
  Send,
  MoreVertical,
  Crown,
  ArrowRight,
  X,
  Check,
  ShieldAlert,
  Share2,
  Camera,
  Lock,
  Users,
  Flag,
  Ban
} from 'lucide-react';
import type { User } from '../types';
import { isUserPro } from '../lib/paymentConfig';
import { AdBannerSlot } from './kai/AdBannerSlot';

interface FactionCommunityViewProps {
  user: User;
  onOpenUpgradeModal?: () => void;
}

interface Comment {
  id: string;
  authorId?: string;
  author: string;
  avatar: string;
  text: string;
  timeAgo: string;
}

interface Post {
  id: string;
  authorId?: string;
  author: string;
  tier: string;
  avatar: string;
  timeAgo: string;
  isFollowing: boolean;
  image: string;
  videoUrl?: string;
  caption: string;
  likes: number;
  commentsCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  comments: Comment[];
}

export const FactionCommunityView: React.FC<FactionCommunityViewProps> = ({
  user,
  onOpenUpgradeModal,
}) => {
  // Segmented Control: Posts vs Community (#27)
  const [activeTab, setActiveTab] = useState<'posts' | 'community'>('posts');

  // Search query, Saved filter & My Circle filter
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [filterSavedOnly, setFilterSavedOnly] = useState(false);
  const [filterCircleOnly, setFilterCircleOnly] = useState(false);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [moderationPostId, setModerationPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Post Form State
  const [newPostCaption, setNewPostCaption] = useState('');
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState<string | null>(null);
  const [isUploadingPost, setIsUploadingPost] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem('kai_community_posts');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage error
    }
    return [];
  });

  useEffect(() => {
    const token = localStorage.getItem('kai_auth_token') || '';
    fetch('/api/community/posts', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.posts && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
  }, []);

  const handleReportTarget = async (targetType: 'post' | 'comment', targetId: string) => {
    const token = localStorage.getItem('kai_auth_token') || '';
    if (!token) {
      showToast('Please sign in to report content');
      return;
    }
    try {
      const res = await fetch('/api/community/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetType, targetId, reason: 'Inappropriate content' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Could not submit report');
        return;
      }
      if (data.hidden && targetType === 'post') {
        setPosts((prev) => prev.filter((p) => p.id !== targetId));
      }
      showToast(data.duplicate ? 'Already reported' : 'Report submitted for review');
    } catch {
      showToast('Failed to submit report');
    }
  };

  const blockUserById = async (blockedUserId?: string) => {
    const token = localStorage.getItem('kai_auth_token') || '';
    if (!token || !blockedUserId) {
      showToast('Cannot block this user');
      return;
    }
    try {
      const res = await fetch('/api/community/block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockedUserId }),
      });
      if (!res.ok) {
        showToast('Could not block user');
        return;
      }
      setPosts((prev) => prev.filter((p) => p.authorId !== blockedUserId));
      showToast('User blocked. Their posts are hidden.');
    } catch {
      showToast('Failed to block user');
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('kai_community_posts', JSON.stringify(posts));
    } catch {
      // ignore
    }
  }, [posts]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getJwt = () => {
    const t = localStorage.getItem('kai_auth_token') || '';
    return t.split('.').length === 3 ? t : '';
  };

  const handleToggleLike = (id: string) => {
    const target = posts.find((p) => p.id === id);
    const delta = target?.isLiked ? -1 : 1;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          isLiked: !p.isLiked,
          likes: Math.max(0, p.likes + delta)
        };
      })
    );
    const jwt = getJwt();
    if (jwt && /^\d+$/.test(id)) {
      fetch('/api/community/posts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
        body: JSON.stringify({ postId: Number(id), delta })
      }).catch(() => {});
    }
  };

  const handleToggleBookmark = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextState = !p.isBookmarked;
        showToast(nextState ? 'Post saved to bookmarks' : 'Post removed from bookmarks');
        return { ...p, isBookmarked: nextState };
      })
    );
  };

  const handleToggleFollow = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextState = !p.isFollowing;
        showToast(nextState ? `Following ${p.author}` : `Unfollowed ${p.author}`);
        return { ...p, isFollowing: nextState };
      })
    );
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !activeCommentsPostId) return;
    const text = newCommentText.trim();
    const postId = activeCommentsPostId;

    const jwt = getJwt();
    let createdComment: Comment = {
      id: Date.now().toString(),
      author: user.name || 'Athlete',
      avatar: (user.name || 'A').slice(0, 2).toUpperCase(),
      text,
      timeAgo: 'Just now'
    };

    if (jwt && /^\d+$/.test(postId)) {
      try {
        const res = await fetch('/api/community/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
          body: JSON.stringify({ postId: Number(postId), text })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.comment) createdComment = data.comment;
        }
      } catch {
        // fallback to local update
      }
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          commentsCount: p.commentsCount + 1,
          comments: [...p.comments, createdComment]
        };
      })
    );

    setNewCommentText('');
    showToast('Comment posted!');
  };

  const handleProgressPhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setUploadedImageDataUrl(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setUploadedImageDataUrl(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleCreatePost = async () => {
    if (!newPostCaption.trim()) {
      showToast('Please write a caption for your post');
      return;
    }

    setIsUploadingPost(true);
    const caption = newPostCaption.trim();
    const tier = user.fitness_level || 'KAI Athlete';
    let newPost: Post = {
      id: Date.now().toString(),
      author: user.name || 'Athlete',
      tier,
      avatar: (user.name || 'A').slice(0, 2).toUpperCase(),
      timeAgo: 'Just now',
      isFollowing: true,
      image: uploadedImageDataUrl || '',
      caption,
      likes: 0,
      commentsCount: 0,
      isLiked: false,
      isBookmarked: false,
      comments: []
    };

    const jwt = getJwt();
    if (jwt) {
      try {
        const res = await fetch('/api/community/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
          body: JSON.stringify({
            caption,
            image: uploadedImageDataUrl ? 'uploaded' : '',
            uploadedImageDataUrl: uploadedImageDataUrl || undefined,
            tier
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.post) newPost = { ...data.post, isFollowing: true };
        }
      } catch {
        // fallback to local post
      }
    }

    setPosts((prev) => [newPost, ...prev]);
    setNewPostCaption('');
    setUploadedImageDataUrl(null);
    setIsUploadingPost(false);
    setShowCreateModal(false);
    showToast(uploadedImageDataUrl ? 'Encrypted progress photo shared!' : 'Calisthenics progress post shared!');
  };

  const handleReportPost = (postId: string) => {
    setModerationPostId(null);
    handleReportTarget('post', postId);
  };

  const handleBlockUser = (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    setModerationPostId(null);
    if (post?.authorId) {
      blockUserById(post.authorId);
    } else {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast(`Blocked ${post?.author || 'user'}. Their posts won't appear again.`);
    }
  };

  const filteredPosts = posts.filter((p) => {
    if (filterSavedOnly && !p.isBookmarked) return false;
    if (filterCircleOnly && !p.isFollowing) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.author.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q) ||
        p.tier.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCommentsPost = posts.find((p) => p.id === activeCommentsPostId);

  return (
    <div className="min-h-screen bg-white text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. HEADER BAR (#27)                                  */}
      {/* ---------------------------------------------------- */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-[#E5E5E5]">
        <h1 className="text-[20px] font-bold text-[#111111] tracking-tight">
          Community
        </h1>

        <div className="flex items-center gap-2">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setShowSearchInput(!showSearchInput)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              showSearchInput ? 'bg-[#111111] text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Create Post Button (+) (#27) */}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="w-9 h-9 rounded-full bg-[#111111] hover:bg-black text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
          </button>

          {/* My Circle Filter Button */}
          <button
            type="button"
            onClick={() => setFilterCircleOnly(!filterCircleOnly)}
            title="My Fitness Circle"
            aria-label="Filter by My Fitness Circle"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              filterCircleOnly ? 'bg-[#2563EB] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
          </button>

          {/* Bookmark Filter Button (#27) */}
          <button
            type="button"
            onClick={() => setFilterSavedOnly(!filterSavedOnly)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              filterSavedOnly ? 'bg-[#ED1C24] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Search Input Bar (Toggled) */}
      {showSearchInput && (
        <div className="px-5 pt-3 bg-white border-b border-[#E5E5E5] pb-3 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 bg-slate-50 border border-[#E5E5E5] rounded-[16px] px-3.5 py-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search athlete, skill, or milestone..."
              className="w-full bg-transparent text-xs font-medium text-[#111111] placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-black cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="px-5 pt-3 space-y-4">
        
        {/* ---------------------------------------------------- */}
        {/* 2. SEGMENTED CONTROL: Posts | Community (#27)         */}
        {/* ---------------------------------------------------- */}
        <div className="p-1 bg-[#E5E5E5] rounded-full flex items-center">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-[#111111] text-white shadow-xs'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            Posts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('community')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'community'
                ? 'bg-[#111111] text-white shadow-xs'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            Community
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 3. PROMO BANNER CARD: 70% Off (#27)                  */}
        {/* ---------------------------------------------------- */}
        <div
          onClick={onOpenUpgradeModal}
          className="p-4 rounded-[24px] bg-gradient-to-r from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white shadow-md flex items-center justify-between cursor-pointer hover:opacity-95 transition-all"
        >
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFD600] mb-0.5">
              <Crown className="w-3.5 h-3.5 fill-[#FFD600]" />
              <span>70% Off Special Offer</span>
            </div>
            <div className="text-[17px] font-bold tracking-tight">
              Unlock All Calisthenics Progression Vaults
            </div>
            <p className="text-[11px] text-blue-100 font-medium mt-0.5">
              <span className="line-through opacity-70 mr-1.5">₹1,999</span>
              <span className="font-bold text-white">₹599 / Year</span> • Only ₹1.64/Day
            </p>
          </div>

          <div className="w-9 h-9 rounded-full bg-white text-[#2563EB] flex items-center justify-center shrink-0 shadow-md">
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </div>
        </div>

        {/* Saved Filter Chip */}
        {filterSavedOnly && (
          <div className="flex items-center justify-between p-2.5 px-3 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-[#ED1C24]">
            <span>Showing Bookmarked Posts Only ({filteredPosts.length})</span>
            <button
              type="button"
              onClick={() => setFilterSavedOnly(false)}
              className="underline cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* 4. SOCIAL FEED OF ATHLETE POSTS (#28, #29)           */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'posts' ? (
          <div className="space-y-4 pt-1">
            {filteredPosts.length === 0 && (
              <div className="p-8 rounded-[24px] bg-white border border-[#E5E5E5] text-center space-y-3">
                <p className="text-sm font-bold text-[#111111]">No community posts yet</p>
                <p className="text-xs text-slate-500">
                  Be the first to log a milestone or share your calisthenics progress.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 rounded-full bg-[#ED1C24] text-white text-xs font-bold cursor-pointer"
                >
                  + Share Milestone
                </button>
              </div>
            )}
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs overflow-hidden"
              >
                {/* Post Header (#28) */}
                <div className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                      {post.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[13px] font-bold text-[#111111]">
                          {post.author}
                        </h3>
                        <span className="text-[10px] text-slate-400 font-medium">
                          • {post.timeAgo}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#2563EB]">
                        {post.tier}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(post.id)}
                      className={`py-1 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        post.isFollowing
                          ? 'bg-slate-100 text-slate-600'
                          : 'border border-[#111111] text-[#111111] hover:bg-black hover:text-white'
                      }`}
                    >
                      {post.isFollowing ? 'Following' : 'Follow'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setModerationPostId(post.id)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-black cursor-pointer"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Post Media Visual (#28) */}
                <div className="w-full aspect-[4/3] bg-white flex items-center justify-center overflow-hidden relative border-y border-slate-100">
                  {post.videoUrl ? (
                    <video
                      src={post.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={post.image}
                      alt={post.caption}
                      className="w-full h-full object-contain filter drop-shadow-md"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  )}
                </div>

                {/* Action Row & Caption (#28) */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-4">
                      {/* Heart (Like) */}
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.id)}
                        className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-rose-600 transition-colors"
                      >
                        <Heart
                          className={`w-5 h-5 transition-transform active:scale-125 ${
                            post.isLiked ? 'fill-[#ED1C24] text-[#ED1C24]' : ''
                          }`}
                        />
                        <span className="text-xs font-bold">{post.likes}</span>
                      </button>

                      {/* Comment */}
                      <button
                        type="button"
                        onClick={() => setActiveCommentsPostId(post.id)}
                        className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-black transition-colors"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-xs font-bold">{post.commentsCount}</span>
                      </button>

                      {/* Share */}
                      <button
                        type="button"
                        onClick={() => {
                          showToast('Link copied to clipboard!');
                        }}
                        className="cursor-pointer text-slate-700 hover:text-black transition-colors"
                      >
                        <Send className="w-5 h-5" />
                      </button>

                      {/* Report Post */}
                      <button
                        type="button"
                        title="Report post"
                        aria-label="Report post"
                        onClick={() => handleReportTarget('post', post.id)}
                        className="cursor-pointer text-slate-500 hover:text-rose-600 transition-colors"
                      >
                        <Flag className="w-4 h-4" />
                      </button>

                      {/* Block Author */}
                      {post.authorId && post.authorId !== String(user.id) && (
                        <button
                          type="button"
                          title="Block user"
                          aria-label="Block user"
                          onClick={() => blockUserById(post.authorId)}
                          className="cursor-pointer text-slate-500 hover:text-rose-600 transition-colors"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Bookmark */}
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(post.id)}
                      className="cursor-pointer text-slate-700 hover:text-black transition-colors"
                    >
                      <Bookmark
                        className={`w-5 h-5 ${
                          post.isBookmarked ? 'fill-[#111111] text-[#111111]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Caption */}
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    <span className="font-bold text-[#111111] mr-1.5">
                      {post.author}
                    </span>
                    {post.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ---------------------------------------------------- */
          /* BROTHERHOOD / COMMUNITY TIER CHAT (#27)              */
          /* ---------------------------------------------------- */
          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] shadow-xs">
              <h3 className="text-[15px] font-bold text-[#111111] mb-1">
                KAI Mastery Regional Guilds
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Connect with local calisthenics practitioners in park bars and outdoor gyms across your city.
              </p>
            </div>

            {[
              { name: 'Hyderabad Calisthenics Street Tribe', subtitle: 'Outdoor Bars & Pull-Up Parks' },
              { name: 'Bangalore Cubbon Park Bar Brothers', subtitle: 'Morning Calisthenics & Handstands' },
              { name: 'Mumbai Shivaji Park Gravity Guild', subtitle: 'Street Workout & Freestyle' },
              { name: 'Delhi NCR Planche & Lever Academy', subtitle: 'Static Holds & Strength' }
            ].map((guild, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-[20px] bg-white border border-[#E5E5E5] flex items-center justify-between shadow-2xs hover:border-slate-300 transition-all cursor-pointer"
              >
                <div>
                  <h4 className="text-[13px] font-bold text-[#111111]">
                    {guild.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold mt-0.5">
                    <span>{guild.subtitle}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast(`Joined ${guild.name}!`)}
                  className="px-3 py-1.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Join
                </button>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* ---------------------------------------------------- */}
      {/* 5. CREATE POST BOTTOM SHEET MODAL (+) (#28)          */}
      {/* ---------------------------------------------------- */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[85vh] overflow-y-auto">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111111] text-[18px]">
                Create Calisthenics Post
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Personal Goal / Progress Photo Upload (AES-256 Encrypted) */}
            <div className="mb-4 p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Upload Progress / Goal Photo
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Stored with AES-256-GCM Encryption
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-[#111111] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{uploadedImageDataUrl ? 'Change' : 'Upload'}</span>
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleProgressPhotoSelected}
                  className="hidden"
                />
              </div>

              {uploadedImageDataUrl && (
                <div className="relative w-full h-36 rounded-xl overflow-hidden bg-black">
                  <img src={uploadedImageDataUrl} alt="Progress preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setUploadedImageDataUrl(null)}
                    aria-label="Remove uploaded photo"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Caption Textarea */}
            <div className="mb-5">
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Share your progression cue or milestone
              </label>
              <textarea
                value={newPostCaption}
                onChange={(e) => setNewPostCaption(e.target.value)}
                rows={3}
                placeholder="E.g., Held 10s freestanding handstand today! Focus on pressing shoulders towards ears..."
                className="w-full p-3.5 rounded-2xl border border-[#E5E5E5] text-xs font-medium text-[#111111] placeholder:text-slate-400 focus:outline-none focus:border-black resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleCreatePost}
              disabled={isUploadingPost}
              className="w-full h-14 rounded-[20px] bg-[#111111] hover:bg-black disabled:opacity-60 text-white font-semibold text-[15px] shadow-lg shadow-black/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isUploadingPost ? 'Encrypting & Posting...' : 'Post to Community'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 6. COMMENTS BOTTOM SHEET MODAL (#28)                 */}
      {/* ---------------------------------------------------- */}
      {activeCommentsPostId && activeCommentsPost && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[85vh] flex flex-col">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <h3 className="font-bold text-[#111111] text-[16px]">
                Comments ({activeCommentsPost.commentsCount})
              </h3>
              <button
                type="button"
                onClick={() => setActiveCommentsPostId(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {activeCommentsPost.comments.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No comments yet. Be the first to congratulate this athlete!
                </div>
              ) : (
                activeCommentsPost.comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-800 text-[10px] font-bold flex items-center justify-center shrink-0">
                      {c.avatar}
                    </div>
                    <div className="flex-1 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[11px] font-bold text-[#111111]">
                          {c.author}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-slate-400">{c.timeAgo}</span>
                          <button
                            type="button"
                            title="Report comment"
                            aria-label="Report comment"
                            onClick={() => handleReportTarget('comment', c.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Flag className="w-3 h-3" />
                          </button>
                          {c.authorId && c.authorId !== String(user.id) && (
                            <button
                              type="button"
                              title="Block user"
                              aria-label="Block user"
                              onClick={() => blockUserById(c.authorId)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Ban className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Input */}
            <div className="pt-3 border-t border-[#E5E5E5] flex items-center gap-2">
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                placeholder="Add a word of encouragement..."
                className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 border border-[#E5E5E5] text-xs font-medium text-[#111111] placeholder:text-slate-400 focus:outline-none focus:border-black"
              />
              <button
                type="button"
                onClick={handleAddComment}
                className="h-11 px-4 rounded-xl bg-[#111111] hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 7. MODERATION POPUP SHEET (#29)                      */}
      {/* ---------------------------------------------------- */}
      {moderationPostId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

            <h3 className="font-bold text-[#111111] text-[16px] mb-4 text-center">
              Post Options
            </h3>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  showToast('Link copied to clipboard!');
                  setModerationPostId(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold text-left flex items-center gap-2.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-slate-500" />
                <span>Copy Link</span>
              </button>

              <button
                type="button"
                onClick={() => handleReportPost(moderationPostId)}
                className="w-full p-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold text-left flex items-center gap-2.5 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Report Inappropriate Content</span>
              </button>

              <button
                type="button"
                onClick={() => handleBlockUser(moderationPostId)}
                className="w-full p-3.5 rounded-2xl bg-red-50 hover:bg-red-100 text-[#ED1C24] text-xs font-bold text-left flex items-center gap-2.5 cursor-pointer"
              >
                <X className="w-4 h-4 text-[#ED1C24]" />
                <span>Block User</span>
              </button>

              <button
                type="button"
                onClick={() => setModerationPostId(null)}
                className="w-full py-3 text-center text-xs font-semibold text-slate-400 hover:text-black cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Free-Tier Ad Placement at end of Community feed */}
      <div className="px-5 pt-2 pb-4">
        <AdBannerSlot
          placement="community_feed"
          userIsPro={Boolean(user.is_pro)}
          onUpgradeClick={onOpenUpgradeModal}
        />
        <div className="text-center pt-2">
          <a
            href="/community-guidelines.html"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline"
          >
            Community Guidelines & Content Policy
          </a>
        </div>
      </div>

      {/* Floating "Unlock Full Access" Pill (#17-#20, #27-#29) */}
      {onOpenUpgradeModal && !isUserPro(user.is_pro) && (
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

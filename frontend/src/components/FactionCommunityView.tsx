import React, { useState } from 'react';
import {
  Search,
  Plus,
  Bookmark,
  Heart,
  MessageCircle,
  Send,
  MoreVertical,
  Crown,
  ArrowRight
} from 'lucide-react';
import type { User } from '../types';

interface FactionCommunityViewProps {
  user: User;
  onOpenUpgradeModal: () => void;
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  timeAgo: string;
  isFollowing: boolean;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

export const FactionCommunityView: React.FC<FactionCommunityViewProps> = ({
  user,
  onOpenUpgradeModal,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'community'>('posts');
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      author: 'Bhavesh Navray',
      avatar: '🥋',
      timeAgo: '10 hours ago',
      isFollowing: false,
      image: '/poses/straddle_planche.png',
      caption: 'Strict Planche hold progression! 12s clean horizontal form. Tendons feeling fortified.',
      likes: 42,
      comments: 6,
      isLiked: false,
      isBookmarked: false,
    },
    {
      id: '2',
      author: 'Nand Suhagiya',
      avatar: '🥊',
      timeAgo: '2 days ago',
      isFollowing: true,
      image: '/poses/muscle_up.png',
      caption: 'Bless of hanuman 🙏 • 8 strict false-grip muscle-ups recorded on rings today.',
      likes: 89,
      comments: 14,
      isLiked: true,
      isBookmarked: false,
    },
    {
      id: '3',
      author: user.name || 'Snehith Barkam',
      avatar: '⚡',
      timeAgo: '3 hours ago',
      isFollowing: false,
      image: '/poses/handstand.png',
      caption: 'Kai Mastery calibration complete. Consistency beats motivation every single day.',
      likes: 128,
      comments: 21,
      isLiked: true,
      isBookmarked: true,
    }
  ]);

  const handleToggleLike = (id: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            isLiked: !p.isLiked,
            likes: p.isLiked ? p.likes - 1 : p.likes + 1
          };
        }
        return p;
      })
    );
  };

  const handleToggleBookmark = (id: string) => {
    setPosts(
      posts.map((p) => (p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p))
    );
  };

  const handleToggleFollow = (id: string) => {
    setPosts(
      posts.map((p) => (p.id === id ? { ...p, isFollowing: !p.isFollowing } : p))
    );
  };

  return (
    <div className="min-h-screen bg-white max-w-md mx-auto font-sans text-slate-900 select-none pb-28">
      
      {/* 1. Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-slate-100">
        <h1 className="text-xl font-black text-slate-900 tracking-tight">
          Community
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => alert('New Calisthenics progress post window opened!')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-5 pt-3 space-y-4">
        
        {/* 2. Segmented Pill Switcher */}
        <div className="p-1 bg-slate-100 rounded-full flex items-center border border-slate-200/60">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-2.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-black text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Posts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('community')}
            className={`flex-1 py-2.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              activeTab === 'community'
                ? 'bg-black text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Brotherhood
          </button>
        </div>

        {/* 3. Special Offer Banner */}
        <div 
          onClick={onOpenUpgradeModal}
          className="p-4 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-xl shadow-blue-600/20 flex items-center justify-between cursor-pointer hover:scale-101 transition-all"
        >
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider mb-1">
              <Crown className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>70% Off Special Offer</span>
            </div>
            <div className="text-lg font-black tracking-tight">
              ₹11.52 / Week <span className="text-xs font-semibold text-blue-200">• ₹599 / Year</span>
            </div>
            <p className="text-[11px] text-blue-100 font-medium line-clamp-1 mt-0.5">
              Unlock complete 17-skill ladders & biomechanics lab
            </p>
          </div>

          <div className="w-9 h-9 rounded-full bg-white text-blue-900 flex items-center justify-center shrink-0 shadow-md">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* 4. Social Posts Feed */}
        <div className="space-y-6 pt-1">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-xs overflow-hidden"
            >
              {/* Post Header */}
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center text-lg shadow-xs">
                    {post.avatar}
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900">
                      {post.author}
                    </h3>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {post.timeAgo}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFollow(post.id)}
                    className={`py-1 px-3.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                      post.isFollowing
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-black text-white hover:bg-slate-800'
                    }`}
                  >
                    {post.isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Post Image Visual */}
              <div className="w-full aspect-4/3 bg-slate-950 flex items-center justify-center overflow-hidden relative">
                <img
                  src={post.image}
                  alt={post.caption}
                  className="w-full h-full object-contain filter drop-shadow-lg"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              {/* Post Actions & Caption */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <Heart className={`w-5 h-5 transition-colors ${
                        post.isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-700'
                      }`} />
                      <span className="text-xs font-black text-slate-800">{post.likes}</span>
                    </button>

                    <button
                      type="button"
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-5 h-5 text-slate-700" />
                      <span className="text-xs font-black text-slate-800">{post.comments}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => alert('Link copied to share with your calisthenics crew!')}
                      className="cursor-pointer"
                    >
                      <Send className="w-5 h-5 text-slate-700" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(post.id)}
                    className="cursor-pointer"
                  >
                    <Bookmark className={`w-5 h-5 transition-colors ${
                      post.isBookmarked ? 'fill-slate-900 text-slate-900' : 'text-slate-700'
                    }`} />
                  </button>
                </div>

                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  <span className="font-extrabold text-slate-900 mr-1.5">{post.author}</span>
                  {post.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

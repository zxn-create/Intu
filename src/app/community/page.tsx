"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import type { Circle, FeedItem } from "@/lib/data";
import {
  Users, Plus, X, Globe, TrendingUp, MessageCircle, Hash, Crown, Star, Sparkles, 
  Heart, Share2, Bell, Search, Image, Video, Music, BookOpen, Coffee,
  MoreHorizontal, Pin, Eye, Flame, Award, Zap, Calendar, Link2, Send,
  Camera, Palette, Code, Mountain, Mic, Compass, Gamepad, Bike, Paintbrush,
  Dumbbell, Guitar, PenTool, Film, Laptop, Utensils, Palette as PaletteIcon,
  Bookmark, Loader2
} from "lucide-react";

// API 基础 URL
const API_BASE_URL = "http://localhost:8000";

// 分类配置
const CATEGORIES = ["全部", "创意", "生活", "科技", "户外", "文化", "艺术", "音乐"];

// 分类图标映射
const categoryIcons: Record<string, React.ReactNode> = {
  创意: <Palette className="w-4 h-4" />,
  生活: <Coffee className="w-4 h-4" />,
  科技: <Code className="w-4 h-4" />,
  户外: <Mountain className="w-4 h-4" />,
  文化: <BookOpen className="w-4 h-4" />,
  艺术: <Paintbrush className="w-4 h-4" />,
  音乐: <Mic className="w-4 h-4" />,
};

// 获取 token 的统一函数
const getToken = () => {
  let token = localStorage.getItem("access_token");
  if (!token) token = localStorage.getItem("intu-token");
  return token;
};

// 格式化时间函数
const formatTime = (dateString: string) => {
  if (!dateString) return "刚刚";
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}天前`;
  return date.toLocaleDateString("zh-CN");
};

// 评论类型定义
interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  createdAt: string;
}

// 帖子类型定义
interface LocalPost {
  id: string;
  title: string;
  body: string;
  author: string;
  avatar: string;
  time: string;
  likes: number;
  comments: Comment[];
  shares: number;
  views: number;
  isPinned?: boolean;
  isVerified?: boolean;
  circleId: string;
}

// ============ 粒子光点背景组件 ============
const ParticleBackground = () => {
  useEffect(() => {
    const canvas = document.getElementById('particle-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let particles: Array<{x: number; y: number; radius: number; alpha: number; speedX: number; speedY: number}> = [];
    let animationId: number;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };
    
    const initParticles = () => {
      particles = [];
      const particleCount = Math.min(60, Math.floor(window.innerWidth / 20));
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 2 + 1,
          alpha: Math.random() * 0.3,
          speedX: (Math.random() - 0.5) * 0.3,
          speedY: (Math.random() - 0.5) * 0.3,
        });
      }
    };
    
    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${p.alpha})`;
        ctx.fill();
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    window.addEventListener('resize', resize);
    resize();
    animate();
    
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);
  
  return (
    <canvas
      id="particle-canvas"
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
};

// ============ 骨架屏组件 ============
const SkeletonCard = () => (
  <div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-800/50 animate-pulse">
    <div className="h-36 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
      <div className="flex gap-2">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
      </div>
    </div>
  </div>
);

// ============ 空状态组件 ============
const EmptyState = ({ onCreate, category }: { onCreate: () => void; category?: string }) => (
  <div className="text-center py-20 animate-slide-up">
    <div className="relative inline-block">
      <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-2xl animate-pulse" />
      {category && categoryIcons[category] ? (
        <div className="w-20 h-20 mx-auto text-purple-300 dark:text-purple-600 relative z-10">
          {categoryIcons[category]}
        </div>
      ) : (
        <Globe className="w-20 h-20 mx-auto text-purple-300 dark:text-purple-600 relative z-10" />
      )}
    </div>
    <h3 className="mt-4 text-lg font-semibold text-muted-foreground">
      {category ? `暂无${category}类星球` : "暂无星球"}
    </h3>
    <p className="text-sm text-muted-foreground mt-2">
      {category ? `成为第一个创建${category}类兴趣星球的人吧` : "成为第一个创建兴趣星球的人吧"}
    </p>
    <button
      onClick={onCreate}
      className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105"
    >
      <Plus className="w-4 h-4 inline mr-1" /> 创建星球
    </button>
  </div>
);

// ============ 弹窗组件 ============
const Modal = ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
      <div 
        className="relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500" />
        {children}
      </div>
    </div>
  );
};

// ============ 评论弹窗组件 ============
const CommentsModal = ({ isOpen, onClose, post, onAddComment }: { 
  isOpen: boolean; 
  onClose: () => void; 
  post: LocalPost; 
  onAddComment: (postId: string, content: string) => void;
}) => {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;
    setIsSubmitting(true);
    try {
      onAddComment(post.id, newComment.trim());
      setNewComment("");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">评论</h3>
          <button onClick={onClose} className="p-2 hover:bg-purple-500/10 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mb-6">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-cover bg-center shrink-0" style={{ backgroundImage: `url(${post.avatar})` }} />
            <div className="flex-1">
              <div className="font-semibold">{post.author}</div>
              <div className="text-sm text-muted-foreground mt-1">{post.body}</div>
            </div>
          </div>
        </div>
        
        <div className="space-y-4 max-h-80 overflow-y-auto mb-6">
          {post.comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-cover bg-center shrink-0" style={{ backgroundImage: `url(${comment.avatar})` }} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{comment.author}</span>
                  <span className="text-xs text-muted-foreground">{formatTime(comment.createdAt)}</span>
                </div>
                <div className="text-sm mt-1">{comment.content}</div>
              </div>
            </div>
          ))}
          {post.comments.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              暂无评论，快来抢沙发吧~
            </div>
          )}
        </div>
        
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-lg">
            我
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
              placeholder="写下你的评论..."
              className="w-full bg-purple-50 dark:bg-gray-800 rounded-full px-4 py-2 text-sm border border-purple-100 dark:border-purple-800 focus:outline-none focus:border-purple-400 transition-colors"
            />
          </div>
          <button
            onClick={handleSubmitComment}
            disabled={!newComment.trim() || isSubmitting}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-full text-sm font-medium hover:scale-105 transition-all disabled:opacity-50"
          >
            发送
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ============ 分享弹窗组件 ============
const ShareModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">分享</h3>
          <button onClick={onClose} className="p-2 hover:bg-purple-500/10 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center justify-center py-8">
          <button
            onClick={handleCopyLink}
            className="flex flex-col items-center gap-3 p-6 rounded-xl hover:bg-purple-500/10 transition-all duration-200 hover:scale-105"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-3xl shadow-lg shadow-purple-500/20">
              🔗
            </div>
            <span className="text-sm font-medium">复制链接</span>
          </button>
        </div>
        
        {copied && (
          <div className="text-center text-emerald-500 text-sm animate-in fade-in duration-200">
            链接已复制到剪贴板！
          </div>
        )}
      </div>
    </Modal>
  );
};

// ============ 帖子卡片组件 ============
const PostCard = ({ post, isPinned = false, onLike, onAddComment }: { 
  post: LocalPost; 
  isPinned?: boolean;
  onLike: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  
  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    onLike(post.id);
  };
  
  return (
    <>
      <div className={`group bg-gradient-to-r from-purple-500/5 to-indigo-500/5 rounded-xl p-4 hover:from-purple-500/10 hover:to-indigo-500/10 transition-all duration-300 border ${isPinned ? 'border-amber-500/30 bg-amber-500/5' : 'border-purple-500/10'} hover:shadow-lg hover:shadow-purple-500/10`}>
        {isPinned && (
          <div className="flex items-center gap-1 mb-2 text-amber-500 text-xs">
            <Pin className="w-3 h-3" />
            <span>置顶</span>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-purple-500/30 group-hover:border-purple-500/60 transition-all" style={{ backgroundImage: `url(${post.avatar})` }} />
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white dark:border-gray-800"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold group-hover:text-purple-400 transition-colors">{post.author}</span>
                {post.isVerified && <Crown className="w-3.5 h-3.5 text-amber-500" />}
              </div>
              <div className="text-xs text-muted-foreground">{post.time}</div>
            </div>
          </div>
          <button className="text-muted-foreground hover:text-purple-400 transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
        
        <div className="mb-3">
          <h4 className="text-base font-semibold mb-2 group-hover:text-purple-400 transition-colors">{post.title}</h4>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{post.body}</p>
        </div>
        
        <div className="flex items-center gap-6 pt-3 border-t border-purple-500/10">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm transition-all duration-200 ${isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-red-400'}`}
          >
            <Heart className={`w-4 h-4 transition-all ${isLiked ? 'fill-red-500 scale-110' : ''}`} />
            <span>{likesCount}</span>
          </button>
          <button 
            onClick={() => setShowComments(true)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-purple-400 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.comments.length}</span>
          </button>
          <button 
            onClick={() => setShowShare(true)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-emerald-400 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{post.shares}</span>
          </button>
        </div>
      </div>
      
      <CommentsModal 
        isOpen={showComments} 
        onClose={() => setShowComments(false)} 
        post={post}
        onAddComment={onAddComment}
      />
      
      <ShareModal 
        isOpen={showShare} 
        onClose={() => setShowShare(false)} 
      />
    </>
  );
};

// ============ 创建帖子组件 ============
const CreatePostCard = ({ circleId, onPostCreated, currentUser }: { 
  circleId?: string; 
  onPostCreated?: (post: LocalPost) => void;
  currentUser: { name: string; avatar: string };
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  
  const handlePublish = async () => {
    if (!content.trim() || !circleId) return;
    setIsPublishing(true);
    
    const newPost: LocalPost = {
      id: `post_${Date.now()}`,
      title: title.trim() || "分享",
      body: content.trim(),
      author: currentUser.name,
      avatar: currentUser.avatar,
      time: "刚刚",
      likes: 0,
      comments: [],
      shares: 0,
      views: 0,
      circleId: circleId,
    };
    
    onPostCreated?.(newPost);
    setTitle("");
    setContent("");
    setIsExpanded(false);
    setIsPublishing(false);
  };
  
  return (
    <div className="bg-gradient-to-r from-purple-500/5 to-indigo-500/5 rounded-xl p-4 border border-purple-500/10 hover:border-purple-500/30 transition-all">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-purple-500/30" style={{ backgroundImage: `url(${currentUser.avatar})` }} />
        <div className="flex-1">
          {isExpanded && (
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="标题（可选）..."
              className="w-full bg-transparent outline-none text-sm font-medium mb-2 placeholder:text-muted-foreground"
            />
          )}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="分享你的想法..."
            rows={isExpanded ? 4 : 2}
            className="w-full bg-transparent resize-none outline-none text-sm placeholder:text-muted-foreground"
          />
          {isExpanded && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-purple-500/10 animate-in fade-in duration-200">
              <div className="flex gap-2">
                <button className="p-2 rounded-lg hover:bg-purple-500/10 transition-colors group">
                  <Image className="w-4 h-4 text-muted-foreground group-hover:text-purple-400 transition-colors" />
                </button>
                <button className="p-2 rounded-lg hover:bg-purple-500/10 transition-colors group">
                  <Video className="w-4 h-4 text-muted-foreground group-hover:text-purple-400 transition-colors" />
                </button>
                <button className="p-2 rounded-lg hover:bg-purple-500/10 transition-colors group">
                  <Music className="w-4 h-4 text-muted-foreground group-hover:text-purple-400 transition-colors" />
                </button>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setIsExpanded(false);
                    setTitle("");
                    setContent("");
                  }}
                  className="px-4 py-1.5 rounded-full bg-gray-200 dark:bg-gray-700 text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={handlePublish}
                  disabled={!content.trim() || isPublishing}
                  className="px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm font-medium disabled:opacity-50 hover:shadow-lg transition-all hover:scale-105"
                >
                  {isPublishing ? "发布中..." : "发布"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Info 图标组件
const InfoIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// ============ 圈子详情弹窗 ============
function CircleDetailModal({ circle, onClose, currentUser }: { 
  circle: Circle; 
  onClose: () => void;
  currentUser: { name: string; avatar: string };
}) {
  const [activeTab, setActiveTab] = useState<"posts" | "about" | "members">("posts");
  const [isJoining, setIsJoining] = useState(false);
  const [posts, setPosts] = useState<LocalPost[]>([]);
  
  // 初始化帖子数据
  useEffect(() => {
    const savedPosts = localStorage.getItem(`posts_${circle.id}`);
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      setPosts([
        {
          id: `welcome_${circle.id}`,
          title: `👋 欢迎来到「${circle.name}」！`,
          body: `感谢大家加入这个兴趣星球！\n\n在这里我们可以分享和讨论一切与${circle.tags?.join("、") || "兴趣"}相关的话题。\n\n希望大家都能找到志同道合的小伙伴，一起探索更多的可能性！`,
          author: "圈主大大",
          avatar: "https://picsum.photos/id/64/200/200",
          time: formatTime(new Date().toISOString()),
          likes: 1,
          comments: [],
          shares: 0,
          views: 10,
          isPinned: true,
          isVerified: true,
          circleId: circle.id,
        }
      ]);
    }
  }, [circle.id, circle.name, circle.tags]);
  
  // 保存帖子到 localStorage
  useEffect(() => {
    if (posts.length > 0) {
      localStorage.setItem(`posts_${circle.id}`, JSON.stringify(posts));
    }
  }, [posts, circle.id]);
  
  const handleJoinLeave = useCallback(async () => {
    setIsJoining(true);
    try {
      const token = getToken();
      const url = circle.joined ? `${API_BASE_URL}/api/circles/leave` : `${API_BASE_URL}/api/circles/join`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": token ? `Bearer ${token}` : "" },
        body: JSON.stringify({ circle_id: circle.id }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        window.location.reload();
      }
    } catch (error) {
      console.error("操作失败:", error);
    } finally {
      setIsJoining(false);
    }
  }, [circle.joined, circle.id]);
  
  const handleAddPost = (newPost: LocalPost) => {
    setPosts(prev => [newPost, ...prev]);
  };
  
  const handleLike = (postId: string) => {
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, likes: p.likes + 1 } : p
    ));
  };
  
  const handleAddComment = (postId: string, content: string) => {
    const newComment: Comment = {
      id: `comment_${Date.now()}`,
      author: currentUser.name,
      avatar: currentUser.avatar,
      content: content,
      createdAt: new Date().toISOString(),
    };
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    ));
  };
  
  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="flex flex-col h-full max-h-[90vh]">
        <div className="h-56 bg-cover bg-center relative shrink-0" style={{ backgroundImage: `url(${circle.cover})` }}>
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-black/40 to-transparent" />
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white hover:bg-black/60 hover:scale-110 transition-all z-10">
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white drop-shadow-lg">{circle.name}</h2>
              <p className="text-sm text-white/80 mt-1 line-clamp-1">{circle.description}</p>
            </div>
            <button onClick={handleJoinLeave} disabled={isJoining} className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${circle.joined ? "bg-white/20 text-white border border-white/30 hover:bg-white/30" : "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30 hover:scale-105 active:scale-95"} ${isJoining ? "opacity-50 cursor-not-allowed" : ""}`}>
              {isJoining ? "处理中..." : (circle.joined ? "✓ 已加入" : "+ 加入圈层")}
            </button>
          </div>
        </div>

        <div className="flex border-b border-purple-100 dark:border-purple-900/30 px-6 shrink-0">
          {[
            { id: "posts" as const, label: "精选内容", icon: Sparkles },
            { id: "about" as const, label: "关于圈子", icon: InfoIcon },
            { id: "members" as const, label: "成员", icon: Users }
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative ${activeTab === tab.id ? "text-purple-600 dark:text-purple-400" : "text-muted-foreground hover:text-purple-400"}`}>
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-indigo-600" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "posts" && (
            <div className="space-y-4">
              {circle.joined && <CreatePostCard circleId={circle.id} onPostCreated={handleAddPost} currentUser={currentUser} />}
              {posts.map((post, idx) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  isPinned={idx === 0 && post.isPinned}
                  onLike={handleLike}
                  onAddComment={handleAddComment}
                />
              ))}
            </div>
          )}

          {activeTab === "about" && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-xl p-3 hover:scale-105 transition-transform">
                  <Users className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                  <div className="font-bold text-lg">{circle.memberCount}</div>
                  <div className="text-[10px] text-muted-foreground">成员</div>
                </div>
                <div className="text-center bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl p-3 hover:scale-105 transition-transform">
                  <MessageCircle className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                  <div className="font-bold text-lg">{posts.length}</div>
                  <div className="text-[10px] text-muted-foreground">内容</div>
                </div>
                <div className="text-center bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-xl p-3 hover:scale-105 transition-transform">
                  <Flame className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <div className="font-bold text-lg">{circle.hot}</div>
                  <div className="text-[10px] text-muted-foreground">热度</div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><BookOpen className="w-4 h-4 text-purple-400" /> 圈子简介</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{circle.description}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Hash className="w-4 h-4 text-purple-400" /> 热门标签</h4>
                <div className="flex flex-wrap gap-2">
                  {(circle.tags || []).map((tag) => <span key={tag} className="px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-400 text-xs font-medium hover:bg-purple-500/20 hover:scale-105 transition-all cursor-pointer">#{tag}</span>)}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Coffee className="w-4 h-4 text-purple-400" /> 圈子规则</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">• 尊重每一位成员，友善交流</li>
                  <li className="flex items-start gap-2">• 分享有价值的内容</li>
                  <li className="flex items-start gap-2">• 禁止广告和恶意刷屏</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "members" && (
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><Crown className="w-4 h-4 text-amber-500" /> 管理员</h4>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 hover:scale-[1.02] transition-transform">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-lg">创</div>
                  <div><div className="font-medium text-sm">圈主大大</div><div className="text-xs text-muted-foreground">创建者 · 活跃于 1小时前</div></div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><Star className="w-4 h-4 text-purple-400" /> 活跃成员</h4>
                <div className="space-y-2">
                  {Array.from({ length: Math.min(8, circle.memberCount) }, (_, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-purple-500/5 transition-all group">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shadow-md">{String.fromCharCode(65 + i)}</div>
                      <div className="flex-1"><div className="text-sm font-medium group-hover:text-purple-400 transition-colors">成员{i + 1}</div><div className="text-xs text-muted-foreground">发布了 {Math.floor(Math.random() * 50) + 1} 个帖子</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

// ============ 创建圈子弹窗 ============
function CreateCircleModal({ onClose, onSuccess }: { onClose: () => void; onSuccess?: (circleId: string) => void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdCircle, setCreatedCircle] = useState<any>(null);

  const PREDEFINED_TAGS = ["创意", "生活", "科技", "户外", "文化", "艺术", "音乐", "美食", "旅行", "摄影", "数码", "时尚", "读书", "健身", "宠物"];

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim()) && tags.length < 5) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag));

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("请填写圈子名称");
      return;
    }
    
    setIsCreating(true);
    setError(null);
    
    let token = getToken();
    if (!token) {
      setError('请先登录！');
      setIsCreating(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/circles/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: desc.trim(),
          tags: tags,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setCreatedCircle(data.circle);
        setSuccess(true);
        setTimeout(() => {
          onSuccess?.(data.circle.id);
          onClose();
          window.location.reload();
        }, 1500);
      } else {
        setError(data.detail || data.message || "创建失败，请重试");
      }
    } catch (error) {
      console.error("创建失败:", error);
      setError("网络错误，请检查网络后重试");
    } finally {
      setIsCreating(false);
    }
  };

  if (success && createdCircle) {
    return (
      <Modal isOpen={true} onClose={onClose}>
        <div className="p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center animate-in zoom-in duration-300">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-2">星球创建成功！</h3>
          <p className="text-muted-foreground text-sm mb-4">
            欢迎来到「{createdCircle.name}」
          </p>
          <p className="text-xs text-muted-foreground animate-pulse">
            正在跳转...
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-2xl bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">创建兴趣星球</h3>
            <p className="text-xs text-muted-foreground mt-1">创建一个属于你的兴趣社区</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center transition-all hover:rotate-90">
            <X className="w-4 h-4" />
          </button>
        </div>
        
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in shake">
            {error}
          </div>
        )}
        
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium mb-2 block">星球名称</label>
            <input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="给你的兴趣星球起个名字" 
              maxLength={30} 
              className="w-full bg-secondary/50 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-500/30 transition-all" 
            />
            <div className="text-right text-xs text-muted-foreground mt-1">{name.length}/30</div>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">简介</label>
            <textarea 
              value={desc} 
              onChange={(e) => setDesc(e.target.value)} 
              placeholder="描述一下你的星球..." 
              rows={3} 
              maxLength={150} 
              className="w-full bg-secondary/50 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-500/30 resize-none" 
            />
            <div className="text-right text-xs text-muted-foreground mt-1">{desc.length}/150</div>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">
              兴趣标签 <span className="text-xs text-muted-foreground">(最多5个)</span>
            </label>
            <div className="flex gap-2">
              <input 
                value={tagInput} 
                onChange={(e) => setTagInput(e.target.value)} 
                onKeyDown={(e) => e.key === "Enter" && addTag()} 
                placeholder="添加标签后回车" 
                className="flex-1 bg-secondary/50 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-500/30" 
              />
              <button 
                onClick={addTag} 
                disabled={tags.length >= 5} 
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500/15 to-indigo-500/15 text-purple-400 text-sm hover:from-purple-500/25 hover:to-indigo-500/25 transition-all disabled:opacity-50"
              >
                添加
              </button>
            </div>
            
            <div className="mt-3">
              <div className="text-xs text-muted-foreground mb-2">快速添加标签：</div>
              <div className="flex flex-wrap gap-2">
                {PREDEFINED_TAGS.filter(t => !tags.includes(t)).map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      if (tags.length < 5) {
                        setTags([...tags, tag]);
                      }
                    }}
                    className="px-2 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs hover:bg-purple-500/20 transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
            
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((t) => (
                  <span 
                    key={t} 
                    className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/15 to-indigo-500/15 text-purple-400 text-sm flex items-center gap-2 animate-in fade-in duration-200"
                  >
                    #{t} 
                    <button onClick={() => removeTag(t)} className="hover:text-red-400 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          
          <button 
            onClick={handleSubmit} 
            disabled={!name.trim() || isCreating} 
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            {isCreating ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                ✨ 创建中...
              </span>
            ) : "✨ 创建星球"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ============ 圈子数据 ============
const getCirclesData = (): Circle[] => {
  return [
    { id: "circ_1", name: "桌面美学", description: "极简、灯效与生产力", cover: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&h=300&fit=crop", memberCount: 3420, hot: 9200, joined: false, tags: ["创意", "桌搭", "数码好物"], contentCount: 890, avatar: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=100&h=100&fit=crop", hotTopics: ["显示器增高架", "磁吸理线", "RGB灯效"], level: 4, weeklyActive: 892 },
    { id: "circ_2", name: "复古手账", description: "Midori、火漆与拼贴", cover: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=300&fit=crop", memberCount: 1280, hot: 3400, joined: false, tags: ["创意", "复古手账", "文具"], contentCount: 560, avatar: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=100&h=100&fit=crop", hotTopics: ["火漆印章", "TN手账", "钢笔推荐"], level: 3, weeklyActive: 456 },
    { id: "circ_3", name: "数码好物", description: "键盘·耳机·桌搭外设", cover: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=300&fit=crop", memberCount: 6720, hot: 18900, joined: false, tags: ["科技", "数码好物", "耳机发烧"], contentCount: 2340, avatar: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&h=100&fit=crop", hotTopics: ["矮轴键盘", "降噪耳机", "Type-C拓展"], level: 5, weeklyActive: 1560 },
    { id: "circ_4", name: "汉服日常", description: "宋制明制穿搭", cover: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&h=300&fit=crop", memberCount: 4530, hot: 12800, joined: false, tags: ["文化", "汉服", "穿搭"], contentCount: 1890, avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop", hotTopics: ["宋制褙子", "明制马面裙", "汉服妆造"], level: 4, weeklyActive: 1020 },
    { id: "circ_5", name: "咖啡基因库", description: "手冲、器具、咖啡文化", cover: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&h=300&fit=crop", memberCount: 1890, hot: 5600, joined: false, tags: ["生活", "咖啡", "手冲"], contentCount: 670, avatar: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=100&h=100&fit=crop", hotTopics: ["手冲进阶", "咖啡豆推荐", "拉花教程"], level: 3, weeklyActive: 534 },
    { id: "circ_6", name: "灵感摄影局", description: "摄影、后期、氛围感", cover: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&h=300&fit=crop", memberCount: 3420, hot: 8900, joined: false, tags: ["艺术", "摄影", "氛围感"], contentCount: 1200, avatar: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=100&h=100&fit=crop", hotTopics: ["胶片模拟", "街拍构图", "Lightroom预设"], level: 4, weeklyActive: 780 },
    { id: "circ_7", name: "露营户外", description: "帐篷、野炊、山野", cover: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=300&fit=crop", memberCount: 2340, hot: 7200, joined: false, tags: ["户外", "露营", "野炊"], contentCount: 890, avatar: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop", hotTopics: ["单人露营", "轻量化装备", "野炊食谱"], level: 3, weeklyActive: 645 },
    { id: "circ_8", name: "时尚实验室", description: "穿搭、潮流、美学", cover: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=300&fit=crop", memberCount: 5600, hot: 15600, joined: false, tags: ["生活", "穿搭", "时尚"], contentCount: 2100, avatar: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=100&h=100&fit=crop", hotTopics: ["极简穿搭", "配色法则", "一衣多穿"], level: 5, weeklyActive: 1320 },
    { id: "circ_9", name: "阅读空间", description: "好书推荐、读书笔记", cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&h=300&fit=crop", memberCount: 2100, hot: 4100, joined: false, tags: ["文化", "阅读", "读书"], contentCount: 780, avatar: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=100&h=100&fit=crop", hotTopics: ["年度书单", "读书方法", "Kindle vs 纸书"], level: 3, weeklyActive: 432 },
    { id: "circ_10", name: "健身打卡", description: "增肌减脂、自律生活", cover: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&h=300&fit=crop", memberCount: 4800, hot: 11200, joined: false, tags: ["生活", "健身", "运动"], contentCount: 1680, avatar: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=100&h=100&fit=crop", hotTopics: ["居家训练", "蛋白粉推荐", "跑步计划"], level: 4, weeklyActive: 1100 },
    { id: "circ_11", name: "音乐共鸣社", description: "分享好音乐，发现音乐同好", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=300&fit=crop", memberCount: 7340, hot: 19870, joined: false, tags: ["音乐", "乐队", "乐评"], contentCount: 489, avatar: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100&h=100&fit=crop", hotTopics: ["独立音乐", "摇滚", "华语流行"], level: 4, weeklyActive: 5120 },
    { id: "circ_12", name: "科技前沿", description: "AI、编程、科技资讯", cover: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=600&h=300&fit=crop", memberCount: 8230, hot: 25600, joined: false, tags: ["科技", "AI", "编程"], contentCount: 2340, avatar: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=100&h=100&fit=crop", hotTopics: ["ChatGPT", "AI绘画", "前端技术"], level: 5, weeklyActive: 2340 },
    { id: "circ_13", name: "绘画艺术圈", description: "绘画、插画、艺术创作交流", cover: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=300&fit=crop", memberCount: 5670, hot: 14560, joined: false, tags: ["艺术", "绘画", "插画"], contentCount: 345, avatar: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=100&h=100&fit=crop", hotTopics: ["水彩", "数字绘画", "素描基础"], level: 4, weeklyActive: 3780 },
    { id: "circ_14", name: "极客实验室", description: "编程、硬件、开源，极客的聚集地", cover: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=300&fit=crop", memberCount: 6840, hot: 18760, joined: false, tags: ["科技", "编程", "开源"], contentCount: 456, avatar: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=100&h=100&fit=crop", hotTopics: ["Python", "树莓派", "AI开发"], level: 4, weeklyActive: 4560 },
  ];
};

// ============ 主页面组件 ============
export default function CommunityPage() {
  const searchParams = useSearchParams();
  const circleIdFromUrl = searchParams.get('circle');
  
  const [category, setCategory] = useState("全部");
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [circles, setCircles] = useState<Circle[]>([]);
  
  // 当前用户信息
  const currentUser = {
    name: "当前用户",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=currentuser",
  };
  
  const initialCircles = useMemo(() => getCirclesData(), []);
  
  // 从 localStorage 加载用户的加入状态
  useEffect(() => {
    const savedJoins = localStorage.getItem("user_joined_circles");
    if (savedJoins) {
      const joinedIds = JSON.parse(savedJoins);
      setCircles(initialCircles.map(c => ({
        ...c,
        joined: joinedIds.includes(c.id)
      })));
    } else {
      setCircles(initialCircles);
    }
    setIsLoading(false);
  }, [initialCircles]);
  
  // 保存用户的加入状态
  useEffect(() => {
    if (circles.length > 0) {
      const joinedIds = circles.filter(c => c.joined).map(c => c.id);
      localStorage.setItem("user_joined_circles", JSON.stringify(joinedIds));
    }
  }, [circles]);
  
  // 处理 URL 参数中的圈子 ID
  useEffect(() => {
    if (circleIdFromUrl && circles.length > 0) {
      const targetCircle = circles.find(c => c.id === circleIdFromUrl);
      if (targetCircle) {
        setSelectedCircle(targetCircle);
      }
    }
  }, [circleIdFromUrl, circles]);

  const filtered = useMemo(() => {
    let result = circles;
    if (searchQuery) {
      result = result.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.description.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (category !== "全部") {
      result = result.filter((c) => c.tags?.some(t => t.includes(category) || category.includes(t)));
    }
    return result;
  }, [circles, category, searchQuery]);

  const joinedCount = useMemo(() => circles.filter(c => c.joined).length, [circles]);
  const totalMembers = useMemo(() => circles.filter(c => c.joined).reduce((s, c) => s + (c.memberCount || 0), 0), [circles]);

  const handleJoinLeave = useCallback(async (e: React.MouseEvent, circle: Circle) => {
    e.stopPropagation();
    
    // 更新本地状态
    setCircles(prev => prev.map(c => 
      c.id === circle.id ? { ...c, joined: !c.joined } : c
    ));
    
    // 尝试调用后端 API（不等待结果）
    let token = getToken();
    if (token) {
      try {
        const url = circle.joined ? `${API_BASE_URL}/api/circles/leave` : `${API_BASE_URL}/api/circles/join`;
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({ circle_id: circle.id }),
        }).catch(() => {});
      } catch (error) {}
    }
    
    alert(circle.joined ? '已退出圈子' : '已加入圈子');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-indigo-950">
      <ParticleBackground />
      
      <div className="relative max-w-6xl mx-auto px-4 md:px-6 py-8 z-10">
        <div className="mb-12 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-indigo-500/10 backdrop-blur-sm mb-4 animate-in slide-in-from-top-4 duration-500">
            <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
            <span className="text-xs font-medium bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">发现你的兴趣星球</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-3 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">同频岛</h1>
              <p className="text-muted-foreground text-sm md:text-base max-w-md">找到你的兴趣星球，连接志同道合的人</p>
            </div>
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜索星球..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-purple-100 dark:border-purple-900/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all text-sm" />
            </div>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-none mb-8 pb-2">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`relative px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${category === cat ? "text-white" : "text-muted-foreground hover:text-purple-400"}`}>
              {category === cat && <span className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30 animate-in zoom-in duration-200" />}
              <span className="relative z-10 flex items-center gap-1">{categoryIcons[cat]}{cat}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="w-4 h-4 text-purple-400" /><span>已加入 <b className="text-foreground">{joinedCount}</b> 个星球</span></div>
            <div className="w-px h-4 bg-purple-200 dark:bg-purple-800" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Star className="w-4 h-4 text-amber-400" /><span>结识 <b className="text-foreground">{totalMembers}</b> 位同好</span></div>
            <div className="w-px h-4 bg-purple-200 dark:bg-purple-800" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Flame className="w-4 h-4 text-orange-400" /><span>总热度 <b className="text-foreground">{circles.reduce((s, c) => s + (c.hot || 0), 0)}</b></span></div>
          </div>
          <button onClick={() => setShowCreate(true)} className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105 active:scale-95"><Plus className="w-4 h-4" /> 创建星球</button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState onCreate={() => setShowCreate(true)} category={category !== "全部" ? category : undefined} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((circle, index) => (
              <div key={circle.id} className="group relative rounded-2xl overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 hover:border-purple-500/50 transition-all duration-500 cursor-pointer hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-2 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 0.05}s` }} onClick={() => setSelectedCircle(circle)}>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
                <div className="h-36 relative overflow-hidden">
                  <div className="h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${circle.cover})` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-black/50 backdrop-blur-sm text-white text-xs flex items-center gap-1"><Flame className="w-3 h-3 text-emerald-400" /><span>{circle.hot}</span></div>
                  {circle.joined && <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1"><Crown className="w-3 h-3" /> 已加入</div>}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1 group-hover:text-purple-500 transition-colors line-clamp-1">{circle.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">{circle.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">{(circle.tags || []).slice(0, 3).map((tag) => <span key={tag} className="px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-500/10 to-indigo-500/10 text-purple-400 text-[10px] font-medium hover:scale-105 transition-transform">#{tag}</span>)}{(circle.tags || []).length > 3 && <span className="px-2 py-1 text-[10px] text-muted-foreground">+{(circle.tags || []).length - 3}</span>}</div>
                  <div className="flex items-center justify-between pt-2 border-t border-purple-500/10">
                    <div className="flex items-center gap-3"><div className="flex -space-x-1">{Array.from({ length: Math.min(3, circle.memberCount) }).map((_, i) => (<div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800 bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white text-[8px] font-bold shadow-sm">{String.fromCharCode(65 + i)}</div>))}</div><span className="text-xs text-muted-foreground">{circle.memberCount} 成员</span></div>
                    <button onClick={(e) => handleJoinLeave(e, circle)} className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 overflow-hidden ${circle.joined ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" : "bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:shadow-lg hover:shadow-purple-500/30"}`}><span className="relative z-10">{circle.joined ? "退出星球" : "加入星球"}</span></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCircle && <CircleDetailModal circle={selectedCircle} onClose={() => setSelectedCircle(null)} currentUser={currentUser} />}
      {showCreate && <CreateCircleModal onClose={() => setShowCreate(false)} onSuccess={(circleId) => { const newCircle = circles.find(c => c.id === circleId); if (newCircle) setSelectedCircle(newCircle); }} />}
    </div>
  );
}
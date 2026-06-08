// lib/store.tsx
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import React, { ReactNode, useEffect, useMemo, useCallback, useState } from 'react';
import {
  UserProfile,
  FeedItem,
  DEFAULT_USER,
  FEED_DB,
  CIRCLES_DB,
  PRODUCTS_DB,
  Message,
  MESSAGES_DB,
  Comment,
  Circle,
} from '@/lib/data';
import { refreshFeedScores, updateProfileFromInteraction, computeDiversityScore } from '@/lib/recommendation';

// ==================== API 配置 ====================
const API_BASE = 'http://localhost:8000/api';

// ==================== 类型定义 ====================
export interface User {
  id: string;
  email: string;
  username: string;
  avatar: string;
  bio: string;
  profile: Record<string, number>;
  interestHistory: Array<any>;
  checkinStreak: number;
  totalCheckins: number;
  totalInteractions: number;
  achievements: Array<any>;
  settings: any;
  diversityScore: number;
  checkedToday?: boolean;
  interests: string[];
  stats: {
    posts: number;
    likes: number;
    followers: number;
    following: number;
  };
}

export interface SearchResult {
  id: string;
  title: string;
  cover: string;
  author: string;
  authorAvatar: string;
  tags: string[];
  type: 'feed' | 'product' | 'circle';
  recommendationScore: number;
  excerpt?: string;
  price?: number;
  memberCount?: number;
}

// ==================== Zustand Store (认证 + API交互) ====================
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  searchHistory: string[];
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  searchContent: (query: string) => SearchResult[];
  login: (username: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  recordInteraction: (tag: string, action: string, delta: number) => Promise<void>;
  checkIn: () => Promise<void>;
  fetchUserData: () => Promise<void>;
}

// 获取 token 的辅助函数
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem('intu-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.state?.token) {
        return parsed.state.token;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
};

// 创建 axios 实例
const axiosInstance = axios.create({ baseURL: API_BASE });

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('intu-storage');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// 导入本地数据用于搜索
let localFeedData: any[] = [];
let localProductsData: any[] = [];
let localCirclesData: any[] = [];

try {
  const data = require('./data');
  localFeedData = data.FEED_DB || [];
  localProductsData = data.PRODUCTS_DB || [];
  localCirclesData = data.CIRCLES_DB || [];
} catch (error) {
  console.error('加载本地数据失败:', error);
  localFeedData = [];
  localProductsData = [];
  localCirclesData = [];
}

// 初始消息数据
const initialMessages: Message[] = [
  { id: "1", title: "欢迎来到 IntU", content: "欢迎加入灵感共振社区！", time: "刚刚", read: false, type: "system", icon: "🎉" },
  { id: "2", title: "新粉丝", content: "灵感探险家 关注了你", time: "5分钟前", read: false, type: "social", icon: "👤" },
  { id: "3", title: "种草提醒", content: "你收藏的商品降价了", time: "1小时前", read: false, type: "commerce", icon: "💰" },
];

// 创建 Zustand Store
export const useAppStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      searchHistory: [],

      addToSearchHistory: (query: string) => {
        if (!query.trim()) return;
        set((state) => ({
          searchHistory: [query, ...state.searchHistory.filter(h => h !== query)].slice(0, 10)
        }));
      },

      clearSearchHistory: () => {
        set({ searchHistory: [] });
      },

      searchContent: (query: string): SearchResult[] => {
        if (!query || !query.trim()) return [];
        
        const lowerQuery = query.toLowerCase().trim();
        const results: SearchResult[] = [];

        if (localFeedData && Array.isArray(localFeedData)) {
          localFeedData.forEach((item: any) => {
            const titleMatch = item.title?.toLowerCase().includes(lowerQuery);
            const authorMatch = item.author?.toLowerCase().includes(lowerQuery);
            const bodyMatch = item.body?.toLowerCase().includes(lowerQuery);
            const tagMatch = item.tags?.some((tag: string) => tag.toLowerCase().includes(lowerQuery));
            
            if (titleMatch || authorMatch || bodyMatch || tagMatch) {
              results.push({
                id: item.id,
                title: item.title,
                cover: item.cover,
                author: item.author,
                authorAvatar: item.avatar,
                tags: item.tags || [],
                type: 'feed',
                recommendationScore: item.recommendationScore || 0.5,
                excerpt: item.body?.slice(0, 100) + '...',
              });
            }
          });
        }

        if (localProductsData && Array.isArray(localProductsData)) {
          localProductsData.forEach((product: any) => {
            const nameMatch = product.name?.toLowerCase().includes(lowerQuery);
            const brandMatch = product.brand?.toLowerCase().includes(lowerQuery);
            const tagMatch = product.tags?.some((tag: string) => tag.toLowerCase().includes(lowerQuery));
            const categoryMatch = product.category?.toLowerCase().includes(lowerQuery);
            
            if (nameMatch || brandMatch || tagMatch || categoryMatch) {
              results.push({
                id: product.id,
                title: product.name,
                cover: product.image,
                author: product.brand,
                authorAvatar: '',
                tags: product.tags || [],
                type: 'product',
                recommendationScore: product.recommendationScore || product.hot / 25000,
                excerpt: product.description?.slice(0, 80) + '...',
                price: product.price,
              });
            }
          });
        }

        if (localCirclesData && Array.isArray(localCirclesData)) {
          localCirclesData.forEach((circle: any) => {
            const nameMatch = circle.name?.toLowerCase().includes(lowerQuery);
            const descMatch = circle.description?.toLowerCase().includes(lowerQuery);
            const tagMatch = circle.tags?.some((tag: string) => tag.toLowerCase().includes(lowerQuery));
            
            if (nameMatch || descMatch || tagMatch) {
              results.push({
                id: circle.id,
                title: circle.name,
                cover: circle.avatar,
                author: circle.description,
                authorAvatar: '',
                tags: circle.tags || [],
                type: 'circle',
                recommendationScore: circle.hot / 20000,
                excerpt: `${circle.memberCount}位成员 · ${circle.contentCount}篇内容`,
                memberCount: circle.memberCount,
              });
            }
          });
        }

        return results.sort((a, b) => b.recommendationScore - a.recommendationScore);
      },

      login: async (username: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await axiosInstance.post('/auth/login', { username, password });
          const { access_token, user } = response.data;
          
          set({ 
            user: {
              ...user,
              interestHistory: user.interestHistory || [],
              achievements: user.achievements || [],
              interests: user.interests || [],
              stats: user.stats || { posts: 0, likes: 0, followers: 0, following: 0 }
            }, 
            token: access_token, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.detail || '登录失败');
        }
      },

      register: async (email: string, username: string, password: string, confirmPassword: string) => {
        set({ isLoading: true });
        try {
          const response = await axiosInstance.post('/auth/register', {
            email, username, password, confirm_password: confirmPassword,
          });
          const { access_token, user } = response.data;
          
          set({ 
            user: {
              ...user,
              interestHistory: user.interestHistory || [],
              achievements: user.achievements || [],
              interests: user.interests || [],
              stats: user.stats || { posts: 0, likes: 0, followers: 0, following: 0 }
            }, 
            token: access_token, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.detail || '注册失败');
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      updateProfile: async (data: Partial<User>) => {
        const token = getToken();
        if (!token) throw new Error('未登录');
        
        try {
          const response = await axiosInstance.post('/user/profile', data, {
            headers: { Authorization: `Bearer ${token}` }
          });
          set((state) => ({
            user: state.user ? { ...state.user, ...response.data.user } : null,
          }));
        } catch (error: any) {
          throw new Error(error.response?.data?.detail || '更新失败');
        }
      },

      uploadAvatar: async (file: File) => {
        const token = getToken();
        if (!token) throw new Error('未登录');
        
        const formData = new FormData();
        formData.append('file', file);
        
        try {
          const response = await fetch(`${API_BASE}/user/avatar`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error(`上传失败: ${response.status}`);
          }
          
          const data = await response.json();
          
          if (data.success && data.avatar) {
            set((state) => ({
              user: state.user ? { ...state.user, avatar: data.avatar } : null,
            }));
            
            const stored = localStorage.getItem('intu-storage');
            if (stored) {
              try {
                const parsed = JSON.parse(stored);
                if (parsed.state?.user) {
                  parsed.state.user.avatar = data.avatar;
                  localStorage.setItem('intu-storage', JSON.stringify(parsed));
                }
              } catch (e) {}
            }
          }
          return data;
        } catch (error: any) {
          throw new Error(error.message || '上传失败');
        }
      },

      changePassword: async (oldPassword: string, newPassword: string) => {
        const token = getToken();
        if (!token) throw new Error('未登录');
        
        try {
          await axiosInstance.post('/user/change-password', 
            { old_password: oldPassword, new_password: newPassword },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (error: any) {
          throw new Error(error.response?.data?.detail || '修改失败');
        }
      },

      recordInteraction: async (tag: string, action: string, delta: number) => {
        const token = getToken();
        if (!token) return;
        
        try {
          const response = await axiosInstance.post('/interaction', { tag, action, delta }, {
            headers: { Authorization: `Bearer ${token}` }
          });
          set((state) => ({
            user: state.user ? { 
              ...state.user, 
              profile: response.data.profile,
              diversityScore: response.data.diversityScore
            } : null,
          }));
        } catch (error) {
          console.error('记录互动失败:', error);
        }
      },

      checkIn: async () => {
        const token = getToken();
        if (!token) {
          console.error('未登录，无法签到');
          return;
        }
        
        try {
          const response = await axiosInstance.post('/checkin', {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
          set((state) => ({
            user: state.user ? {
              ...state.user,
              checkinStreak: response.data.streak,
              totalCheckins: response.data.total,
              profile: response.data.profile,
              checkedToday: true,
            } : null,
          }));
        } catch (error: any) {
          if (error.response?.status === 400) {
            set((state) => ({
              user: state.user ? { ...state.user, checkedToday: true } : null,
            }));
          }
        }
      },

      fetchUserData: async () => {
        const token = getToken();
        if (!token) return;
        
        try {
          const response = await axiosInstance.get('/auth/me');
          const userData = response.data;
          set({ 
            user: {
              ...userData,
              interestHistory: userData.interestHistory || [],
              achievements: userData.achievements || [],
              interests: userData.interests || [],
              stats: userData.stats || { posts: 0, likes: 0, followers: 0, following: 0 }
            }, 
            isAuthenticated: true,
            token: token
          });
        } catch (error) {
          console.error('fetchUserData 失败:', error);
        }
      },
    }),
    {
      name: 'intu-storage',
      partialize: (state) => ({ 
        token: state.token, 
        user: state.user, 
        isAuthenticated: state.isAuthenticated,
        searchHistory: state.searchHistory 
      }),
    }
  )
);

// ==================== Context Provider (本地数据管理) ====================
interface LocalAppState {
  user: UserProfile;
  feed: FeedItem[];
  circles: Circle[];
  products: typeof PRODUCTS_DB;
  messages: Message[];
  unreadCount: number;
  cartCount: number;
  interestHistory: Array<{ timestamp: string; tag: string; action: string; delta: number; profile: Record<string, number> }>;
  isLoadingCircles: boolean;
  isLoadingPosts: boolean;
}

interface LocalAppContextType extends LocalAppState {
  diversityScore: number;
  toggleLike: (itemId: string) => void;
  toggleSave: (itemId: string) => void;
  toggleWant: (itemId: string) => void;
  addComment: (itemId: string, author: string, content: string) => void;
  joinCircle: (circleId: string) => void;
  leaveCircle: (circleId: string) => void;
  createCircle: (name: string, desc: string, tags: string[]) => void;
  checkInLocal: () => void;
  markMessagesRead: () => void;
  updateInterests: (interests: string[]) => void;
  publishPost: (title: string, body: string, circleId: string, tags?: string[], cover?: string) => void;
  addToCart: (productId: string) => void;
  searchContentLocal: (query: string) => FeedItem[];
}

const LocalAppContext = React.createContext<LocalAppContextType | null>(null);

export function useLocalStore(): LocalAppContextType {
  const ctx = React.useContext(LocalAppContext);
  if (!ctx) throw new Error("useLocalStore must be used within AppProvider");
  return ctx;
}

function loadState(): Partial<LocalAppState> | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem("intu_local_state");
    if (saved) return JSON.parse(saved);
  } catch {}
  return null;
}

function saveState(state: LocalAppState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("intu_local_state", JSON.stringify(state));
  } catch {}
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalAppState>(() => {
    const initialFeed = refreshFeedScores(FEED_DB, DEFAULT_USER);
    return {
      user: DEFAULT_USER,
      feed: initialFeed,
      circles: CIRCLES_DB,
      products: PRODUCTS_DB,
      messages: MESSAGES_DB,
      unreadCount: MESSAGES_DB.filter((m) => !m.read).length,
      cartCount: 0,
      interestHistory: [],
      isLoadingCircles: false,
      isLoadingPosts: false,
    };
  });

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      setState((prev) => ({
        ...prev,
        ...saved,
        messages: MESSAGES_DB,
        unreadCount: MESSAGES_DB.filter((m) => !m.read).length,
        cartCount: (saved.products || PRODUCTS_DB).filter((p: any) => p.inCart).length,
      }));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const diversityScore = useMemo(() => computeDiversityScore(state.user.profile), [state.user.profile]);

  const toggleLike = useCallback((itemId: string) => {
    setState((prev) => {
      const newFeed = prev.feed.map((item) => {
        if (item.id !== itemId) return item;
        const liked = !item.viewer.liked;
        return {
          ...item,
          viewer: { ...item.viewer, liked },
          stats: { ...item.stats, likes: item.stats.likes + (liked ? 1 : -1) },
        };
      });
      const likedItem = newFeed.find((i) => i.id === itemId);
      let newUser = prev.user;
      let newHistory = prev.interestHistory;
      if (likedItem?.viewer.liked) {
        newUser = updateProfileFromInteraction(prev.user, likedItem.tags, "like");
        newHistory = [...prev.interestHistory.slice(-49), { 
          timestamp: new Date().toISOString(), 
          tag: likedItem.tags[0] || "未知", 
          action: "like", 
          delta: 0.07, 
          profile: { ...newUser.profile } 
        }];
      }
      const scoredFeed = refreshFeedScores(newFeed, newUser);
      return { ...prev, feed: scoredFeed, user: newUser, interestHistory: newHistory };
    });
  }, []);

  const toggleSave = useCallback((itemId: string) => {
    setState((prev) => {
      const newFeed = prev.feed.map((item) => {
        if (item.id !== itemId) return item;
        const saved = !item.viewer.saved;
        return {
          ...item,
          viewer: { ...item.viewer, saved },
          stats: { ...item.stats, saves: item.stats.saves + (saved ? 1 : -1) },
        };
      });
      const savedItem = newFeed.find((i) => i.id === itemId);
      let newUser = prev.user;
      let newHistory = prev.interestHistory;
      if (savedItem?.viewer.saved) {
        newUser = updateProfileFromInteraction(prev.user, savedItem.tags, "save");
        newHistory = [...prev.interestHistory.slice(-49), { 
          timestamp: new Date().toISOString(), 
          tag: savedItem.tags[0] || "未知", 
          action: "save", 
          delta: 0.07, 
          profile: { ...newUser.profile } 
        }];
      }
      const scoredFeed = refreshFeedScores(newFeed, newUser);
      return { ...prev, feed: scoredFeed, user: newUser, interestHistory: newHistory };
    });
  }, []);

  const toggleWant = useCallback((itemId: string) => {
    setState((prev) => {
      const newFeed = prev.feed.map((item) => {
        if (item.id !== itemId) return item;
        const wanted = !item.viewer.wanted;
        return { ...item, viewer: { ...item.viewer, wanted } };
      });
      const wantedItem = newFeed.find((i) => i.id === itemId);
      let newUser = prev.user;
      let newHistory = prev.interestHistory;
      if (wantedItem?.viewer.wanted) {
        newUser = updateProfileFromInteraction(prev.user, wantedItem.tags, "purchase");
        newHistory = [...prev.interestHistory.slice(-49), { 
          timestamp: new Date().toISOString(), 
          tag: wantedItem.tags[0] || "未知", 
          action: "want", 
          delta: 0.07, 
          profile: { ...newUser.profile } 
        }];
      }
      const scoredFeed = refreshFeedScores(newFeed, newUser);
      return { ...prev, feed: scoredFeed, user: newUser, interestHistory: newHistory };
    });
  }, []);

  const addComment = useCallback((itemId: string, _author: string, content: string) => {
    if (!content.trim()) return;
    setState((prev) => {
      const newComment: Comment = {
        id: `c_${Date.now()}`,
        postId: itemId,
        author: prev.user.name,
        avatar: prev.user.avatar,
        content: content.trim(),
        createdAt: new Date().toISOString(),
        likes: 0,
        replies: [],
      };
      return {
        ...prev,
        feed: prev.feed.map((item) =>
          item.id === itemId
            ? { ...item, stats: { ...item.stats, comments: item.stats.comments + 1 }, comments: [...item.comments, newComment] }
            : item
        ),
      };
    });
  }, []);

  const joinCircle = useCallback((circleId: string) => {
    setState((prev) => ({
      ...prev,
      circles: prev.circles.map((c) =>
        c.id === circleId ? { ...c, joined: true, memberCount: c.memberCount + 1 } : c
      ),
    }));
  }, []);

  const leaveCircle = useCallback((circleId: string) => {
    setState((prev) => ({
      ...prev,
      circles: prev.circles.map((c) =>
        c.id === circleId ? { ...c, joined: false, memberCount: Math.max(0, c.memberCount - 1) } : c
      ),
    }));
  }, []);

  const createCircle = useCallback((name: string, desc: string, tags: string[]) => {
    const newCircle: Circle = {
      id: `circ_${Date.now()}`,
      name,
      description: desc,
      memberCount: 1,
      contentCount: 0,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      cover: `https://picsum.photos/seed/${Date.now()}/600/300`,
      tags,
      joined: true,
      hotTopics: tags,
      level: 1,
      weeklyActive: 1,
      hot: 100,
    };
    
    const welcomePost: FeedItem = {
      id: `post_${Date.now()}`,
      author: state.user.name,
      avatar: state.user.avatar,
      title: `👋 欢迎来到「${name}」！`,
      body: `感谢大家加入这个兴趣星球！\n\n在这里我们可以分享和讨论一切与${tags.join("、")}相关的话题。\n\n希望大家都能找到志同道合的小伙伴！`,
      cover: newCircle.cover,
      createdAt: new Date().toISOString(),
      circle: { id: newCircle.id, name: newCircle.name },
      tags: tags,
      stats: { likes: 1, saves: 0, comments: 0, views: 10 },
      viewer: { liked: false, saved: false, wanted: false },
      products: [],
      recommendationScore: 0.8,
      recommendReason: "圈主发布的欢迎帖",
      scoreBreakdown: { interestMatch: 0.8, engagement: 0, freshness: 0.2, collaborative: 0 },
      comments: [],
      isUserGenerated: true,
    };
    
    setState((prev) => ({
      ...prev,
      circles: [newCircle, ...prev.circles],
      feed: [welcomePost, ...prev.feed],
    }));
  }, [state.user]);

  const checkInLocal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        checkedToday: true,
        lastCheckin: new Date().toISOString(),
        checkinStreak: prev.user.checkinStreak + 1,
        totalCheckins: prev.user.totalCheckins + 1,
        stats: { ...prev.user.stats, likes: prev.user.stats.likes + 5 },
        interestHistory: [
          ...prev.user.interestHistory.slice(-19),
          { timestamp: new Date().toISOString(), profile: { ...prev.user.profile }, trigger: "checkin" },
        ],
      },
    }));
  }, []);

  const markMessagesRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => ({ ...m, read: true })),
      unreadCount: 0,
    }));
  }, []);

  const updateInterests = useCallback((interests: string[]) => {
    setState((prev) => {
      const newProfile: Record<string, number> = { ...prev.user.profile };
      interests.forEach((tag) => {
        if (!newProfile[tag]) newProfile[tag] = 0.7;
      });
      const newUser = {
        ...prev.user,
        interests,
        profile: newProfile,
        interestHistory: [
          ...prev.user.interestHistory.slice(-19),
          { timestamp: new Date().toISOString(), profile: { ...newProfile }, trigger: "onboarding" },
        ],
      };
      const scoredFeed = refreshFeedScores(prev.feed, newUser);
      return { ...prev, user: newUser, feed: scoredFeed };
    });
  }, []);

  const publishPost = useCallback((title: string, body: string, circleId: string, tags?: string[], cover?: string) => {
    const circle = state.circles.find(c => c.id === circleId) || state.circles[0];
    const newPost: FeedItem = {
      id: `post_${Date.now()}`,
      author: state.user.name,
      avatar: state.user.avatar,
      title,
      body,
      cover: cover || `https://picsum.photos/id/${Math.floor(Math.random() * 50) + 1}/600/400`,
      createdAt: new Date().toISOString(),
      circle: { id: circle.id, name: circle.name },
      tags: tags || [...state.user.interests.slice(0, 2), "分享"],
      stats: { likes: 0, saves: 0, comments: 0, views: 0 },
      viewer: { liked: false, saved: false, wanted: false },
      products: [],
      recommendationScore: 0.7,
      recommendReason: "你的发布",
      scoreBreakdown: { interestMatch: 0.7, engagement: 0, freshness: 0.3, collaborative: 0 },
      comments: [],
      isUserGenerated: true,
    };
    const newFeed = [newPost, ...state.feed];
    const scoredFeed = refreshFeedScores(newFeed, state.user);
    setState((prev) => ({
      ...prev,
      feed: scoredFeed,
      user: { ...prev.user, stats: { ...prev.user.stats, posts: prev.user.stats.posts + 1 } },
    }));
  }, [state.user, state.feed, state.circles]);

  const addToCart = useCallback((productId: string) => {
    setState((prev) => {
      const newProducts = prev.products.map((p) =>
        p.id === productId ? { ...p, inCart: true } : p
      );
      return { ...prev, products: newProducts, cartCount: newProducts.filter((p) => p.inCart).length };
    });
  }, []);

  const searchContentLocal = useCallback((query: string): FeedItem[] => {
    if (!query.trim()) return [];
    const lower = query.toLowerCase();
    return state.feed.filter(
      (item) =>
        item.title.toLowerCase().includes(lower) ||
        item.body.toLowerCase().includes(lower) ||
        item.tags.some((t) => t.toLowerCase().includes(lower)) ||
        item.author.toLowerCase().includes(lower)
    );
  }, [state.feed]);

  const contextValue: LocalAppContextType = {
    ...state,
    diversityScore,
    toggleLike,
    toggleSave,
    toggleWant,
    addComment,
    joinCircle,
    leaveCircle,
    createCircle,
    checkInLocal,
    markMessagesRead,
    updateInterests,
    publishPost,
    addToCart,
    searchContentLocal,
  };

  return (
    <LocalAppContext.Provider value={contextValue}>
      {children}
    </LocalAppContext.Provider>
  );
}

// 合并导出
export { useAppStore as useAuthStore };
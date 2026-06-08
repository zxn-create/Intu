// lib/store.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { ReactNode } from 'react';

// 修改这里：去掉 /api，因为后端路由已经包含 /api 前缀
const API_BASE = 'http://localhost:8000';

// ========== 创建 axios 实例，统一添加 token ==========
const axiosInstance = axios.create({ baseURL: API_BASE });

// 请求拦截器：自动从 localStorage 或 store 读取 token 并添加到请求头
axiosInstance.interceptors.request.use((config) => {
  // 优先从 localStorage 直接读取 intu-token
  let token = localStorage.getItem('intu-token');
  
  // 如果没有，尝试从 store 的持久化数据中读取
  if (!token) {
    const stored = localStorage.getItem('intu-storage');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.state?.token) {
          token = parsed.state.token;
        }
      } catch (e) {}
    }
  }
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：401 时自动清除登录状态并跳转
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // 清除所有本地存储的认证信息
      localStorage.removeItem('intu-token');
      localStorage.removeItem('intu-storage');
      // 触发 store 登出（通过事件，因为 store 可能还未加载）
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:logout'));
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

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
  stats: { posts: number; likes: number; followers: number; following: number; };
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

export interface Message {
  id: string;
  title: string;
  content: string;
  time: string;
  read: boolean;
  type: 'social' | 'commerce' | 'system' | 'insight' | 'like' | 'comment' | 'reward' | 'achievement' | 'tag' | 'event';
  link?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  searchHistory: string[];
  messages: Message[];
  unreadCount: number;
  cartCount: number;
  feed: any[];
  products: any[];
  circles: any[];
  isLoadingPosts: boolean;
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  searchContent: (query: string) => SearchResult[];
  markMessagesRead: () => void;
  markMessageRead: (id: string) => void;
  deleteMessage: (id: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'read' | 'time'>) => void;
  markAllMessagesRead: () => void;
  clearAllMessages: () => void;
  login: (username: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  recordInteraction: (tag: string, action: string, delta: number) => Promise<void>;
  checkIn: () => Promise<void>;
  fetchUserData: () => Promise<void>;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  toggleWant: (id: string) => void;
  addComment: (id: string, author: string, content: string) => void;
  addToCart: (id: string) => void;
  joinCircle: (circleId: string) => Promise<{ success: boolean; error?: string }>;
  leaveCircle: (circleId: string) => Promise<{ success: boolean; error?: string }>;
  createCircle: (name: string, description: string, tags: string[]) => Promise<{ success: boolean; data?: any; error?: string }>;
  fetchCircles: () => Promise<void>;
  publishPost: (title: string, content: string, circleId: string, tags?: string[]) => Promise<void>;
  fetchPosts: (circleId?: string) => Promise<void>;
  addPostComment: (postId: string, content: string, authorName?: string, authorAvatar?: string) => Promise<void>;
  togglePostLike: (postId: string) => Promise<void>;
  togglePostSave: (postId: string) => Promise<void>;
  // 新增：手动刷新 token 状态的方法
  refreshAuthState: () => void;
}

let localFeedData: any[] = [];
let localProductsData: any[] = [];
let localCirclesData: any[] = [];

try {
  const data = require('./data');
  localFeedData = data.FEED_DB || [];
  localProductsData = data.PRODUCTS_DB || [];
  localCirclesData = data.CIRCLES_DB || [];
} catch (error) {}

const initialMessages: Message[] = [];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      searchHistory: [],
      messages: initialMessages,
      unreadCount: 0,
      cartCount: 0,
      feed: localFeedData,
      products: localProductsData,
      circles: localCirclesData,
      isLoadingPosts: false,

      // 刷新认证状态：从 localStorage 恢复 token 并验证用户
      refreshAuthState: async () => {
        const token = localStorage.getItem('intu-token');
        if (token) {
          try {
            // ✅ 已改为 /api/auth/current
            const response = await axiosInstance.get('/api/auth/current');
            set({ user: response.data, token, isAuthenticated: true });
            return true;
          } catch (error) {
            // token 无效，清除
            localStorage.removeItem('intu-token');
            set({ user: null, token: null, isAuthenticated: false });
            return false;
          }
        }
        return false;
      },

      addToSearchHistory: (query) => {
        if (!query.trim()) return;
        set((state) => ({
          searchHistory: [query, ...state.searchHistory.filter(h => h !== query)].slice(0, 10)
        }));
      },

      clearSearchHistory: () => set({ searchHistory: [] }),

      markMessagesRead: () => {
        set((state) => ({
          messages: state.messages.map(msg => ({ ...msg, read: true })),
          unreadCount: 0
        }));
      },

      markAllMessagesRead: () => {
        set((state) => ({
          messages: state.messages.map(msg => ({ ...msg, read: true })),
          unreadCount: 0
        }));
      },

      markMessageRead: (id: string) => {
        set((state) => {
          const updatedMessages = state.messages.map((msg) =>
            msg.id === id ? { ...msg, read: true } : msg
          );
          const newUnreadCount = updatedMessages.filter((msg) => !msg.read).length;
          return { messages: updatedMessages, unreadCount: newUnreadCount };
        });
      },

      deleteMessage: (id: string) => {
        set((state) => {
          const updatedMessages = state.messages.filter((msg) => msg.id !== id);
          const newUnreadCount = updatedMessages.filter((msg) => !msg.read).length;
          return { messages: updatedMessages, unreadCount: newUnreadCount };
        });
      },

      clearAllMessages: () => {
        set({ messages: [], unreadCount: 0 });
      },

      addMessage: (message) => {
        set((state) => {
          const newMessage: Message = {
            ...message,
            read: false,
            time: '刚刚',
            id: Date.now().toString(),
          };
          const updatedMessages = [newMessage, ...state.messages];
          const newUnreadCount = updatedMessages.filter((msg) => !msg.read).length;
          return { messages: updatedMessages, unreadCount: newUnreadCount };
        });
      },

      searchContent: (query) => {
        const state = get();
        const results: SearchResult[] = [];
        
        state.feed.forEach((item: any) => {
          if (item.title?.toLowerCase().includes(query.toLowerCase()) ||
              item.tags?.some((tag: string) => tag.toLowerCase().includes(query.toLowerCase()))) {
            results.push({
              id: item.id,
              title: item.title,
              cover: item.cover || item.image || 'https://picsum.photos/200/150',
              author: item.author || '匿名',
              authorAvatar: item.authorAvatar || '',
              tags: item.tags || [],
              type: 'feed',
              recommendationScore: item.recommendationScore || 0.8,
              excerpt: item.excerpt || item.content?.slice(0, 100),
            });
          }
        });
        
        state.products.forEach((item: any) => {
          if (item.name?.toLowerCase().includes(query.toLowerCase()) ||
              item.tags?.some((tag: string) => tag.toLowerCase().includes(query.toLowerCase()))) {
            results.push({
              id: item.id,
              title: item.name,
              cover: item.image || 'https://picsum.photos/200/150',
              author: item.shop || '官方',
              authorAvatar: '',
              tags: item.tags || [],
              type: 'product',
              recommendationScore: item.score || 0.7,
              price: item.price,
            });
          }
        });
        
        return results.slice(0, 10);
      },
      
      login: async (username, password) => {
        set({ isLoading: true });
        try {
          const response = await axiosInstance.post('/api/auth/login', { username, password });
          const { access_token, user } = response.data;
          
          // 存储 token 到 localStorage（独立存储，便于拦截器读取）
          localStorage.setItem('intu-token', access_token);
          
          set({ user, token: access_token, isAuthenticated: true, isLoading: false });
          
          get().addMessage({
            title: "👋 欢迎回来",
            content: `${user.username}，很高兴再次见到你！`,
            type: "system",
            link: "/feed"
          });
          
          return;
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.detail || '登录失败');
        }
      },

      register: async (email, username, password, confirmPassword) => {
        set({ isLoading: true });
        try {
          const response = await axiosInstance.post('/api/auth/register', {
            email, username, password, confirm_password: confirmPassword,
          });
          const { access_token, user } = response.data;
          
          localStorage.setItem('intu-token', access_token);
          
          set({ user, token: access_token, isAuthenticated: true, isLoading: false });
          
          get().addMessage({
            title: "🎉 注册成功",
            content: `欢迎加入 IntU，${user.username}！开启你的灵感共振之旅。`,
            type: "system",
            link: "/feed"
          });
          
          return;
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.detail || '注册失败');
        }
      },

      logout: () => {
        localStorage.removeItem('intu-token');
        set({ user: null, token: null, isAuthenticated: false, circles: localCirclesData });
      },

      updateProfile: async (data) => {
        const { token } = get();
        if (!token) throw new Error('未登录');
        try {
          const response = await axiosInstance.post('/api/user/profile', data, {
            headers: { Authorization: `Bearer ${token}` }
          });
          set((state) => ({ user: state.user ? { ...state.user, ...response.data.user } : null }));
          
          get().addMessage({
            title: "✅ 资料更新成功",
            content: "你的个人资料已成功更新",
            type: "system",
            link: "/profile"
          });
        } catch (error: any) {
          throw new Error(error.response?.data?.detail || '更新失败');
        }
      },

      uploadAvatar: async (file) => {
        const { token } = get();
        if (!token) throw new Error('未登录');
        const formData = new FormData();
        formData.append('file', file);
        try {
          const response = await axiosInstance.post('/api/user/avatar', formData, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
          });
          set((state) => ({ user: state.user ? { ...state.user, avatar: response.data.avatar } : null }));
          
          get().addMessage({
            title: "🖼️ 头像更新",
            content: "你的头像已成功更换",
            type: "system",
            link: "/profile"
          });
        } catch (error: any) {
          throw new Error(error.response?.data?.detail || '上传失败');
        }
      },

      changePassword: async (oldPassword, newPassword) => {
        const { token } = get();
        if (!token) throw new Error('未登录');
        try {
          await axiosInstance.post('/api/user/change-password', 
            { old_password: oldPassword, new_password: newPassword },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          get().addMessage({
            title: "🔒 密码已更新",
            content: "你的密码已成功修改，请牢记新密码",
            type: "system",
            link: "/profile"
          });
        } catch (error: any) {
          throw new Error(error.response?.data?.detail || '修改失败');
        }
      },

      // ✅ 修复 recordInteraction：增加 token 检查和错误处理
      recordInteraction: async (tag, action, delta) => {
        const { token } = get();
        if (!token) {
          console.warn('未登录，跳过记录交互');
          return;
        }
        try {
          await axiosInstance.post('/api/interaction', { tag, action, delta }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (error) {
          console.error('记录交互失败:', error);
        }
      },

      checkIn: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const response = await axiosInstance.post('/api/checkin', {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
          set((state) => ({
            user: state.user ? { ...state.user, checkinStreak: response.data.streak, totalCheckins: response.data.total, checkedToday: true } : null,
          }));
          
          const streak = response.data.streak;
          get().addMessage({
            title: "📅 签到成功",
            content: streak >= 7 ? `连续签到 ${streak} 天！太厉害了！` : `连续签到 ${streak} 天，继续加油！`,
            type: "system",
            link: "/profile"
          });
        } catch (error) {}
      },

      // ✅ 已修改：fetchUserData 中的 /api/auth/me 改为 /api/auth/current
      fetchUserData: async () => {
        // 优先从 localStorage 获取 token
        let token = localStorage.getItem('intu-token');
        
        if (!token) {
          const stored = localStorage.getItem('intu-storage');
          if (stored) {
            try {
              const parsed = JSON.parse(stored);
              if (parsed.state?.token) {
                token = parsed.state.token;
              }
            } catch (e) {}
          }
        }
        
        // 同时更新 store 中的 token
        const currentToken = get().token;
        const finalToken = token || currentToken;
        
        if (!finalToken) return;
        
        try {
          const response = await axiosInstance.get('/api/auth/current', {
            headers: { Authorization: `Bearer ${finalToken}` }
          });
          set({ user: response.data, isAuthenticated: true, token: finalToken });
          // 确保 localStorage 中有 token
          if (!localStorage.getItem('intu-token')) {
            localStorage.setItem('intu-token', finalToken);
          }
        } catch (error) {
          // token 无效，清除状态
          console.error('fetchUserData failed:', error);
          localStorage.removeItem('intu-token');
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      // ========== 圈子方法 ==========
      fetchCircles: async () => {
        try {
          const response = await axiosInstance.get('/api/circles');
          if (response.data.success) set({ circles: response.data.circles });
        } catch (error) {}
      },

      // ✅ 修复 joinCircle：统一使用 circle_id 字段名
      joinCircle: async (circleId: string) => {
        const token = get().token;
        if (!token) return { success: false, error: '请先登录' };
        try {
          const response = await axiosInstance.post('/api/circles/join', { circle_id: circleId });
          if (response.data.success) {
            set((state) => ({
              circles: state.circles.map(c => 
                c.id === circleId ? { ...c, joined: true, memberCount: (c.memberCount || 0) + 1 } : c
              ),
            }));
            
            const circle = get().circles.find(c => c.id === circleId);
            get().addMessage({
              title: "🌟 加入圈子",
              content: `你已成功加入「${circle?.name || '圈子'}」，开始你的灵感之旅吧！`,
              type: "social",
              link: `/community/${circleId}`
            });
            
            return { success: true };
          }
          return { success: false, error: response.data.message };
        } catch (error: any) {
          return { success: false, error: error.response?.data?.detail || '网络错误' };
        }
      },

      // ✅ 修复 leaveCircle：统一使用 circle_id 字段名
      leaveCircle: async (circleId: string) => {
        const token = get().token;
        if (!token) return { success: false, error: '请先登录' };
        try {
          const response = await axiosInstance.post('/api/circles/leave', { circle_id: circleId });
          if (response.data.success) {
            set((state) => ({
              circles: state.circles.map(c => 
                c.id === circleId ? { ...c, joined: false, memberCount: Math.max(0, (c.memberCount || 0) - 1) } : c
              ),
            }));
            return { success: true };
          }
          return { success: false, error: response.data.message };
        } catch (error: any) {
          return { success: false, error: error.response?.data?.detail || '网络错误' };
        }
      },

      createCircle: async (name, description, tags) => {
        const token = get().token;
        if (!token) return { success: false, error: '请先登录' };
        try {
          const response = await axiosInstance.post('/api/circles/create', { name, description, tags });
          if (response.data.success) {
            set((state) => ({ circles: [response.data.circle, ...state.circles] }));
            
            get().addMessage({
              title: "✨ 创建圈子成功",
              content: `「${name}」圈子已创建，邀请更多同频者加入吧！`,
              type: "social",
              link: `/community/${response.data.circle.id}`
            });
            
            return { success: true, data: response.data.circle };
          }
          return { success: false, error: response.data.detail };
        } catch (error: any) {
          return { success: false, error: error.response?.data?.detail || '网络错误' };
        }
      },

      // ========== 帖子方法 ==========
      fetchPosts: async (circleId?: string) => {
        set({ isLoadingPosts: true });
        try {
          let url = '/api/posts';
          if (circleId) {
            url = `/api/circles/${circleId}/posts`;
          }
          
          const response = await axiosInstance.get(url);
          if (response.data.success) {
            set({ feed: response.data.posts || response.data.feed || [] });
          }
        } catch (error) {
          console.error('获取帖子失败:', error);
        } finally {
          set({ isLoadingPosts: false });
        }
      },

      publishPost: async (title, content, circleId, tags) => {
        try {
          const token = get().token;
          if (!token) throw new Error('未登录');
          
          const response = await axiosInstance.post('/api/posts/advanced', {
            title,
            content,
            tags: tags || [],
            category: '其他'
          });
          
          if (response.data.success) {
            const { fetchPosts } = get();
            await fetchPosts(circleId);
            
            get().addMessage({
              title: "📝 发布成功",
              content: `「${title}」已成功发布，快去看看吧！`,
              type: "social",
              link: `/feed/${response.data.post?.id}`
            });
          }
        } catch (error) {
          console.error('发布帖子失败:', error);
        }
      },

      addPostComment: async (postId, content, authorName, authorAvatar) => {
        try {
          const token = get().token;
          if (!token) throw new Error('未登录');
          
          const response = await axiosInstance.post(`/api/posts/${postId}/comments`, {
            content,
            user_name: authorName || get().user?.username || '用户'
          });
          
          if (response.data.success) {
            const { fetchPosts } = get();
            await fetchPosts();
          }
        } catch (error) {
          console.error('添加评论失败:', error);
        }
      },

      togglePostLike: async (postId) => {
        try {
          const token = get().token;
          if (!token) return;
          
          set((state) => ({
            feed: state.feed.map((post: any) =>
              post.id === postId
                ? { ...post, stats: { ...post.stats, likes: (post.stats?.likes || 0) + 1 } }
                : post
            )
          }));
          
          await axiosInstance.post(`/api/posts/${postId}/like`);
        } catch (error) {
          console.error('点赞失败:', error);
        }
      },

      togglePostSave: async (postId) => {
        try {
          const token = get().token;
          if (!token) return;
          
          set((state) => ({
            feed: state.feed.map((post: any) =>
              post.id === postId
                ? { ...post, stats: { ...post.stats, saves: (post.stats?.saves || 0) + 1 } }
                : post
            )
          }));
          
          await axiosInstance.post(`/api/posts/${postId}/save`);
        } catch (error) {
          console.error('收藏失败:', error);
        }
      },

      toggleLike: () => {},
      toggleSave: () => {},
      toggleWant: () => {},
      addComment: () => {},
      addToCart: () => {
        set((state) => ({ cartCount: state.cartCount + 1 }));
        get().addMessage({
          title: "🛒 加入购物车",
          content: "商品已添加到购物车",
          type: "commerce",
          link: "/shop/cart"
        });
      },
    }),
    {
      name: 'intu-storage',
      // 只持久化这些字段
      partialize: (state) => ({ 
        token: state.token, 
        user: state.user, 
        isAuthenticated: state.isAuthenticated,
        searchHistory: state.searchHistory, 
        messages: state.messages,
        unreadCount: state.unreadCount, 
        cartCount: state.cartCount
      }),
    }
  )
);

// 监听全局登出事件
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    const store = useAppStore.getState();
    if (store.isAuthenticated) {
      store.logout();
    }
  });
}

export function AppProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
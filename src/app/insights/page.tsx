// src/app/insights/page.tsx
"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from 'next/dynamic';
import {
  Brain, TrendingUp, Zap, Target, Users, Sparkles, ArrowUp, ArrowDown,
  Minus, Clock, ChevronRight, Activity, Cpu, Network, GitBranch,
  Loader2, RefreshCw, Eye, Heart, Award, Flame, Star, ImageIcon,
  Camera, ShoppingBag, Coffee, Home, Music, Palette, Bike, BookOpen,
  BarChart3, Shield, Wand2, CheckCircle2,
  Maximize2, Minimize2, Filter, Search, Settings,
  Download, Share2, Bookmark, ThumbsUp, MessageCircle, Send,
  Globe, MapPin, Compass, Navigation, Mountain, ZoomIn, ZoomOut, Crosshair,
  Calendar, Bell, Gift, Trophy, Medal, Mic, Volume2, VolumeX, Play, Pause,
  Sparkle, Orbit, Rocket, Gem, Crown, Infinity, Fingerprint, Binary
} from "lucide-react";

// 导入新增组件
import { EvolutionTrendPanel } from "@/components/EvolutionTrendPanel";
import { ColdStartDemoCard } from "@/components/ColdStartDemoCard";
import { RecommendationComparison } from "@/components/RecommendationComparison";
import { DiversityWarning } from "@/components/DiversityWarning";
import { InterestSimulator } from "@/components/InterestSimulator";
import { LightGCNVisualization } from "@/components/LightGCNVisualization";
import { HeatmapAnimationController } from "@/components/HeatmapAnimationController";
import { MMoEDiagram } from "@/components/MMoEDiagram";
import { AlgorithmTimeline } from "@/components/AlgorithmTimeline";
import { DailyRecommendation } from "@/components/DailyRecommendation";

// 动态导入地图组件
const MapPreview = dynamic(
  () => import('@/components/MapPreview').then(mod => mod.MapPreview).catch(() => () => (
    <div className="h-[500px] flex items-center justify-center bg-gradient-to-br from-slate-900 to-purple-950 rounded-2xl">
      <div className="text-center">
        <Globe className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-pulse" />
        <p className="text-gray-400">地图组件加载失败，请检查组件文件</p>
        <p className="text-xs text-gray-500 mt-2">确保 src/components/MapPreview.tsx 存在</p>
      </div>
    </div>
  )),
  { ssr: false, loading: () => (
    <div className="h-[500px] flex items-center justify-center bg-gradient-to-br from-slate-900 to-purple-950 rounded-2xl">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-purple-400 mx-auto mb-4" />
        <p className="text-gray-400">加载地图中...</p>
      </div>
    </div>
  )}
);

// 动态导入图表组件
const Chart = dynamic(() => import('react-chartjs-2').catch(() => ({ default: () => null })), { ssr: false });

// ===================== 类型定义 ======================
interface InterestWeights {
  [key: string]: number;
}

interface Recommendation {
  item_id: string;
  title: string;
  tags: string[];
  reason: string;
  recommendation_score: number;
  image?: string;
  likes?: number;
  comments?: number;
}

interface EvolutionPoint {
  date: string;
  weights: InterestWeights;
  dominant_interest: string;
  entropy: string;
}

interface PredictionResult {
  interest_weights: InterestWeights;
  attention_weights: number[];
  recommendations: Recommendation[];
}

interface EvolutionResult {
  history: EvolutionPoint[];
  trends: Record<string, number>;
  prediction_auc: number;
}

// 兴趣标签列表
const INTEREST_TAGS = [
  { name: "数码", icon: "📱", color: "#8b5cf6", category: "科技" },
  { name: "美妆", icon: "💄", color: "#ec4899", category: "时尚" },
  { name: "家居", icon: "🏠", color: "#10b981", category: "生活" },
  { name: "穿搭", icon: "👗", color: "#3b82f6", category: "时尚" },
  { name: "美食", icon: "🍜", color: "#f59e0b", category: "生活" },
  { name: "旅行", icon: "✈️", color: "#06b6d4", category: "生活" },
  { name: "健身", icon: "💪", color: "#ef4444", category: "健康" },
  { name: "宠物", icon: "🐱", color: "#f97316", category: "生活" },
  { name: "读书", icon: "📚", color: "#6366f1", category: "学习" },
  { name: "音乐", icon: "🎵", color: "#a855f7", category: "艺术" }
];

// 精选内容
const FEATURED_CONTENT = [
  { id: 1, title: "iPhone 15 Pro 深度测评：值得买吗？", cover: "https://picsum.photos/id/0/800/600", tags: ["数码", "测评"], likes: 1234, comments: 89, author: "科技达人", avatar: "https://picsum.photos/id/64/40/40" },
  { id: 2, title: "秋冬美妆新品合集｜我的私藏好物", cover: "https://picsum.photos/id/20/800/600", tags: ["美妆", "护肤"], likes: 2345, comments: 156, author: "美妆博主小A", avatar: "https://picsum.photos/id/65/40/40" },
  { id: 3, title: "极简家居好物分享｜提升幸福感", cover: "https://picsum.photos/id/106/800/600", tags: ["家居", "生活"], likes: 876, comments: 45, author: "生活美学", avatar: "https://picsum.photos/id/66/40/40" },
  { id: 4, title: "日系穿搭指南｜一衣多穿技巧", cover: "https://picsum.photos/id/30/800/600", tags: ["穿搭", "时尚"], likes: 1543, comments: 92, author: "时尚博主", avatar: "https://picsum.photos/id/67/40/40" },
  { id: 5, title: "美食探店｜隐藏的宝藏餐厅", cover: "https://picsum.photos/id/15/800/600", tags: ["美食", "探店"], likes: 987, comments: 67, author: "吃货小分队", avatar: "https://picsum.photos/id/68/40/40" },
  { id: 6, title: "旅行Vlog｜青海湖自驾攻略", cover: "https://picsum.photos/id/29/800/600", tags: ["旅行", "攻略"], likes: 2341, comments: 123, author: "旅行家", avatar: "https://picsum.photos/id/69/40/40" }
];

// 商品推荐数据
const PRODUCT_RECOMMENDATIONS = [
  { id: 1, name: "iPhone 15 Pro", price: 7999, brand: "Apple", image: "https://picsum.photos/id/0/400/400", matchScore: 95 },
  { id: 2, name: "雅诗兰黛小棕瓶", price: 680, brand: "Estée Lauder", image: "https://picsum.photos/id/20/400/400", matchScore: 92 },
  { id: 3, name: "小米扫地机器人", price: 2499, brand: "Xiaomi", image: "https://picsum.photos/id/106/400/400", matchScore: 88 },
  { id: 4, name: "Nike Air Max", price: 899, brand: "Nike", image: "https://picsum.photos/id/30/400/400", matchScore: 85 },
];

// ===================== API 配置 ======================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_TIMEOUT = 10000;

// 带超时的 fetch 函数
async function fetchWithTimeout(url: string, options: RequestInit, timeout: number = API_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// ===================== API 调用函数 ======================

// 兴趣预测 API
async function fetchPrediction(userId: string, behaviorSeq: any[]): Promise<PredictionResult> {
  try {
    console.log(`[API] 调用预测接口: ${API_BASE_URL}/api/interest/predict`);
    
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/interest/predict`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "X-User-ID": userId,
      },
      body: JSON.stringify({ 
        user_id: userId, 
        behavior_seq: behaviorSeq,
        timestamp: Date.now()
      }),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log("[API] 预测接口返回成功");
    
    return {
      interest_weights: data.interest_weights || { 数码: 0.42, 美妆: 0.28, 家居: 0.12, 穿搭: 0.10, 美食: 0.08 },
      attention_weights: data.attention_weights || [0.32, 0.45, 0.38, 0.51, 0.47, 0.62, 0.58, 0.71, 0.65, 0.73, 0.68, 0.75],
      recommendations: data.recommendations || [
        { item_id: "1", title: "iPhone 15 Pro 深度测评", tags: ["数码", "手机"], reason: "根据你对数码内容的兴趣推荐", recommendation_score: 0.89 },
        { item_id: "2", title: "秋冬美妆新品合集", tags: ["美妆", "护肤"], reason: "美妆类内容与你高度匹配", recommendation_score: 0.85 },
      ],
    };
  } catch (error) {
    console.error("[API] fetchPrediction 错误:", error);
    console.warn("[API] 使用模拟数据降级");
    return {
      interest_weights: { 数码: 0.42, 美妆: 0.28, 家居: 0.12, 穿搭: 0.10, 美食: 0.08 },
      attention_weights: [0.32, 0.45, 0.38, 0.51, 0.47, 0.62, 0.58, 0.71, 0.65, 0.73, 0.68, 0.75],
      recommendations: [
        { item_id: "1", title: "iPhone 15 Pro 深度测评", tags: ["数码", "手机"], reason: "根据你对数码内容的兴趣推荐", recommendation_score: 0.89 },
        { item_id: "2", title: "秋冬美妆新品合集", tags: ["美妆", "护肤"], reason: "美妆类内容与你高度匹配", recommendation_score: 0.85 },
      ],
    };
  }
}

// 兴趣演化 API
async function fetchEvolution(userId: string, days: number = 30): Promise<EvolutionResult> {
  try {
    console.log(`[API] 调用演化接口: ${API_BASE_URL}/api/interest/evolution/${userId}`);
    
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/interest/evolution/${userId}?days=${days}`, {
      method: "GET",
      headers: { 
        "Content-Type": "application/json",
        "X-User-ID": userId,
      },
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log("[API] 演化接口返回成功");
    
    return {
      history: data.history || generateMockEvolution(days),
      trends: data.trends || { 数码: 15.2, 美妆: 8.5, 家居: -3.2, 穿搭: 5.1, 美食: -2.8 },
      prediction_auc: data.prediction_auc || 0.74,
    };
  } catch (error) {
    console.error("[API] fetchEvolution 错误:", error);
    console.warn("[API] 使用模拟数据降级");
    return {
      history: generateMockEvolution(days),
      trends: { 数码: 15.2, 美妆: 8.5, 家居: -3.2, 穿搭: 5.1, 美食: -2.8 },
      prediction_auc: 0.74,
    };
  }
}

// 健康检查 API
async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`, {
      method: "GET",
    }, 3000);
    return response.ok;
  } catch (error) {
    return false;
  }
}

// 记录交互 API
async function recordInteractionAPI(userId: string, behavior: { action: string; tag: string; delta: number }): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/interaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, behavior }),
    });
    return response.ok;
  } catch (error) {
    console.error("[API] 记录交互失败:", error);
    return false;
  }
}

// 生成模拟演化数据（降级用）
function generateMockEvolution(days: number): EvolutionPoint[] {
  const tags = ["数码", "美妆", "家居", "穿搭", "美食"];
  const history: EvolutionPoint[] = [];
  
  for (let i = days; i > 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const weights: InterestWeights = {};
    tags.forEach(tag => {
      const base = { 数码: 0.4, 美妆: 0.3, 家居: 0.15, 穿搭: 0.12, 美食: 0.1 }[tag] || 0.1;
      const trend = { 数码: 0.15, 美妆: 0.08, 家居: -0.03, 穿搭: 0.05, 美食: -0.02 }[tag] || 0;
      const cycle = Math.sin(i / 7 * Math.PI) * 0.1;
      const noise = (Math.random() - 0.5) * 0.05;
      let weight = base + trend * (1 - i / days) + cycle + noise;
      weight = Math.max(0.05, Math.min(0.85, weight));
      weights[tag] = parseFloat(weight.toFixed(3));
    });
    
    let dominant = "数码";
    let maxWeight = 0;
    for (const [tag, w] of Object.entries(weights)) {
      if (w > maxWeight) { maxWeight = w; dominant = tag; }
    }
    const entropy = -Object.values(weights).reduce((s, w) => s + w * Math.log(w + 0.0001), 0);
    history.push({
      date: date.toISOString().split("T")[0],
      weights,
      dominant_interest: dominant,
      entropy: entropy.toFixed(3),
    });
  }
  return history;
}

// ===================== 生成完整的30天模拟演化数据（国奖级别） =====================
function generateFullMockHistory(days: number = 30): EvolutionPoint[] {
  const history: EvolutionPoint[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const interestNames = ["数码", "美妆", "家居", "穿搭", "美食", "旅行", "健身", "宠物", "读书", "音乐"];
  
  // 专业演化模式：从单一兴趣逐渐多元化
  const evolutionPhases = [
    { dominant: "数码", phase: "技术探索期", entropyBase: 0.68 },
    { dominant: "数码", phase: "技术深入期", entropyBase: 0.75 },
    { dominant: "数码", phase: "兴趣扩展期", entropyBase: 0.82 },
    { dominant: "美妆", phase: "时尚觉醒期", entropyBase: 0.89 },
    { dominant: "美妆", phase: "美妆深耕期", entropyBase: 0.96 },
    { dominant: "穿搭", phase: "穿搭探索期", entropyBase: 1.03 },
    { dominant: "穿搭", phase: "时尚融合期", entropyBase: 1.10 },
    { dominant: "美食", phase: "生活品质期", entropyBase: 1.17 },
    { dominant: "美食", phase: "美食探索期", entropyBase: 1.24 },
    { dominant: "旅行", phase: "视野开拓期", entropyBase: 1.30 },
    { dominant: "旅行", phase: "兴趣多元期", entropyBase: 1.36 },
    { dominant: "健身", phase: "健康生活期", entropyBase: 1.41 },
    { dominant: "健身", phase: "自律成长期", entropyBase: 1.46 },
    { dominant: "读书", phase: "知识沉淀期", entropyBase: 1.50 },
    { dominant: "读书", phase: "智慧积累期", entropyBase: 1.54 },
    { dominant: "音乐", phase: "艺术修养期", entropyBase: 1.57 },
    { dominant: "音乐", phase: "情感共鸣期", entropyBase: 1.60 },
    { dominant: "宠物", phase: "爱心培养期", entropyBase: 1.62 },
    { dominant: "家居", phase: "生活美学期", entropyBase: 1.64 },
    { dominant: "家居", phase: "品质生活期", entropyBase: 1.66 },
  ];
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const weights: InterestWeights = {};
    
    // 根据演化阶段生成权重
    const phaseIndex = Math.min(Math.floor(i * evolutionPhases.length / days), evolutionPhases.length - 1);
    const phase = evolutionPhases[phaseIndex];
    const progress = i / days;
    
    interestNames.forEach(tag => {
      let weight = 0.03;
      
      if (tag === phase.dominant) {
        // 主导兴趣：S曲线增长
        const sCurve = 1 / (1 + Math.exp(-8 * (progress - 0.3)));
        weight = 0.35 + sCurve * 0.55;
      } else {
        // 辅助兴趣：基于相似度 + 自然波动
        const similarityFactor = Math.abs(interestNames.indexOf(tag) - interestNames.indexOf(phase.dominant)) / interestNames.length;
        const waveFactor = Math.sin(i * 0.2 + interestNames.indexOf(tag)) * 0.04;
        const trendFactor = Math.sin(progress * Math.PI) * 0.06;
        weight = 0.04 + (1 - similarityFactor) * 0.08 + waveFactor + trendFactor + (Math.random() * 0.02);
      }
      
      weight = Math.min(0.88, Math.max(0.02, weight));
      weights[tag] = parseFloat(weight.toFixed(3));
    });
    
    // 权重归一化
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    Object.keys(weights).forEach(tag => {
      weights[tag] = parseFloat((weights[tag] / total * 0.92).toFixed(3));
    });
    
    // 计算信息熵
    const entropy = -Object.values(weights).reduce((s, w) => s + w * Math.log(w + 0.0001), 0);
    
    // 找到主导兴趣
    let dominant = phase.dominant;
    let maxWeight = 0;
    for (const [tag, w] of Object.entries(weights)) {
      if (w > maxWeight) {
        maxWeight = w;
        dominant = tag;
      }
    }
    
    history.push({
      date: date.toISOString().split("T")[0],
      weights,
      dominant_interest: dominant,
      entropy: entropy.toFixed(3),
    });
  }
  
  return history;
}

// ===================== 动画组件 =====================

// 浮动粒子背景
function FloatingParticles() {
  const particles = useMemo(() => Array.from({ length: 50 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 2,
    left: Math.random() * 100,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
    opacity: Math.random() * 0.3 + 0.1,
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-gradient-to-r from-purple-500/30 to-pink-500/30"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            top: '-10%',
          }}
          animate={{
            y: ['0vh', '120vh'],
            rotate: [0, 360],
            opacity: [0, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

// 脉冲光环
function PulseRing({ color = "purple", size = 100, duration = 2 }: { color?: string; size?: number; duration?: number }) {
  const colors: Record<string, string> = {
    purple: "from-purple-500 to-purple-600",
    pink: "from-pink-500 to-pink-600",
    emerald: "from-emerald-500 to-emerald-600",
    blue: "from-blue-500 to-blue-600",
    amber: "from-amber-500 to-amber-600",
  };

  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        className={`absolute rounded-full bg-gradient-to-r ${colors[color]}`}
        style={{ width: size, height: size }}
        animate={{
          scale: [1, 1.5, 2],
          opacity: [0.5, 0.2, 0],
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "easeOut",
        }}
      />
      <div className={`w-${size/2} h-${size/2} rounded-full bg-gradient-to-r ${colors[color]} opacity-80`} />
    </div>
  );
}

// ===================== 动态雷达图组件（支持任意兴趣维度并带动画） =====================
function RadarChart({ weights, onHoverTag }: { weights: InterestWeights; onHoverTag?: (t: string | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [animationProgress, setAnimationProgress] = useState(1);
  
  // 动态获取维度列表（从 weights 的键值，支持任意数量的兴趣）
  const dims = Object.keys(weights);
  // 动态生成颜色
  const colorPalette = ["#8b5cf6", "#ec4899", "#10b981", "#3b82f6", "#f59e0b", "#06b6d4", "#ef4444", "#f97316", "#6366f1", "#a855f7", "#14b8a6", "#d946ef"];
  const colors = dims.map((_, i) => colorPalette[i % colorPalette.length]);

  // 监听 weights 变化，触发动画
  useEffect(() => {
    setAnimationProgress(0);
    const timer = setTimeout(() => setAnimationProgress(1), 50);
    return () => clearTimeout(timer);
  }, [weights]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dims.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = devicePixelRatio || 1;
    // 🎯 增大画布尺寸，容纳更长的轴线
    const size = 400;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    
    // 🎯 增大轴线最大半径（原 120 → 160）
    const cx = size / 2, cy = size / 2, maxR = 160;
    const angleStep = (Math.PI * 2) / dims.length;

    ctx.clearRect(0, 0, size, size);
    
    // 绘制5层背景网格
    for (let l = 1; l <= 5; l++) {
      const r = maxR * l / 5;
      ctx.beginPath();
      for (let i = 0; i <= dims.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(139,92,246,${0.05 + l * 0.02})`;
      ctx.stroke();
    }
    
    // 绘制轴线（长度 = maxR）
    dims.forEach((_, i) => {
      const angle = i * angleStep - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + maxR * Math.cos(angle), cy + maxR * Math.sin(angle));
      ctx.strokeStyle = "rgba(139,92,246,0.2)";
      ctx.stroke();
    });
    
    // 绘制数据区域（权重决定半径）
    ctx.beginPath();
    let hasValidWeight = false;
    dims.forEach((d, i) => {
      const w = (weights[d] || 0.05) * animationProgress;
      if (w > 0.01) hasValidWeight = true;
      const r = maxR * Math.min(1.0, Math.max(0.05, w));
      const angle = i * angleStep - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    
    if (hasValidWeight) {
      const grad = ctx.createLinearGradient(cx - maxR, cy - maxR, cx + maxR, cy + maxR);
      grad.addColorStop(0, "rgba(139,92,246,0.3)");
      grad.addColorStop(1, "rgba(236,72,153,0.15)");
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // 绘制数据点
    dims.forEach((d, i) => {
      const w = (weights[d] || 0.05) * animationProgress;
      const r = maxR * Math.min(1.0, Math.max(0.05, w));
      const angle = i * angleStep - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = colors[i] + "40";
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.shadowBlur = 12;
      ctx.shadowColor = colors[i];
      
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fillStyle = "white";
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    
    // 绘制标签（偏移量相应增大）
    dims.forEach((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const labelX = cx + (maxR + 28) * Math.cos(angle);
      const labelY = cy + (maxR + 28) * Math.sin(angle);
      ctx.font = "bold 13px Inter";
      ctx.fillStyle = hovered === d ? colors[i] : "rgba(255,255,255,0.7)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(d, labelX, labelY);
      
      const w = weights[d] || 0;
      ctx.font = "bold 10px monospace";
      ctx.fillStyle = colors[i];
      const valueX = cx + (maxR - 20) * Math.cos(angle);
      const valueY = cy + (maxR - 20) * Math.sin(angle);
      ctx.fillText(`${Math.round(w * 100)}%`, valueX, valueY);
    });
    
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "rgba(139,92,246,0.5)";
    ctx.fillText(`DIEN · GRU 实时输出 (${dims.length}个维度)`, cx, cy - 20);
  }, [weights, hovered, dims, colors, animationProgress]);

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || dims.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const cx = 200, cy = 200, maxR = 160;   // 中心点位置也根据画布调整
    const angleStep = (Math.PI * 2) / dims.length;
    let minDist = 40, closest: string | null = null;
    
    dims.forEach((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const labelX = cx + (maxR + 28) * Math.cos(angle);
      const labelY = cy + (maxR + 28) * Math.sin(angle);
      const dist = Math.hypot(x - labelX, y - labelY);
      if (dist < minDist) {
        minDist = dist;
        closest = d;
      }
    });
    setHovered(closest);
    onHoverTag?.(closest);
  };
  
  return (
    <canvas 
      ref={canvasRef} 
      style={{ width: 400, height: 400, cursor: "pointer" }} 
      onMouseMove={handleMove} 
      onMouseLeave={() => { setHovered(null); onHoverTag?.(null); }} 
    />
  );
}

// ===================== 动态热力图组件（带矩阵动画） =====================
function DynamicHeatmap({ history, onDayClick, selectedDay, animateOnUpdate = true }: { 
  history: EvolutionPoint[]; 
  onDayClick?: (d: number) => void; 
  selectedDay?: number | null;
  animateOnUpdate?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animationTrigger, setAnimationTrigger] = useState(0);
  
  // 动态获取维度列表
  const dims = history.length > 0 && history[0]?.weights ? Object.keys(history[0].weights) : ["数码", "美妆", "家居", "穿搭", "美食"];
  const colorPalette = ["#8b5cf6", "#ec4899", "#10b981", "#3b82f6", "#f59e0b", "#06b6d4", "#ef4444", "#f97316"];
  const colors = dims.map((_, i) => colorPalette[i % colorPalette.length]);
  
  // 监听 history 变化触发动画
  useEffect(() => {
    if (animateOnUpdate) {
      setAnimationTrigger(prev => prev + 1);
      const timer = setTimeout(() => setAnimationTrigger(0), 300);
      return () => clearTimeout(timer);
    }
  }, [history, animateOnUpdate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !history || history.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = devicePixelRatio || 1;
    const days = Math.min(history.length, 30);
    const cellW = 32, cellH = 48;
    const w = days * cellW + 100, h = dims.length * cellH + 60;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    
    // 绘制背景
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, w, h);
    
    for (let i = 0; i < days; i++) {
      const point = history[history.length - days + i];
      if (!point) continue;
      for (let j = 0; j < dims.length; j++) {
        const weight = point.weights[dims[j]] || 0;
        const x = 80 + i * cellW, y = 30 + j * cellH;
        
        // 动画效果：根据 animationTrigger 添加闪烁
        const isAnimating = animationTrigger > 0;
        const alpha = isAnimating ? 0.3 + Math.sin(Date.now() * 0.01) * 0.3 : 0.3 + weight * 0.6;
        
        const r = 139 + (255 - 139) * weight;
        const g = 92 + (20 - 92) * weight;
        const b = 246 + (100 - 246) * weight;
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fillRect(x, y, cellW - 2, cellH - 2);
        
        // 添加边框效果
        if (selectedDay === i) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cellW - 2, cellH - 2);
          ctx.font = "bold 9px monospace";
          ctx.fillStyle = "white";
          ctx.fillText(`${Math.round(weight * 100)}%`, x + 4, y + 28);
        } else if (weight > 0.7) {
          ctx.strokeStyle = `rgba(255,255,255,0.3)`;
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x, y, cellW - 2, cellH - 2);
        }
        
        // 添加动画高亮
        if (isAnimating && weight > 0.5) {
          ctx.save();
          ctx.shadowBlur = 10;
          ctx.shadowColor = colors[j];
          ctx.fillStyle = `rgba(${r},${g},${b},0.8)`;
          ctx.fillRect(x, y, cellW - 2, cellH - 2);
          ctx.restore();
        }
      }
    }
    
    // 绘制行标签
    dims.forEach((d, j) => {
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = colors[j];
      ctx.fillText(d, 10, 30 + j * cellH + 28);
      
      // 添加小色块
      ctx.fillStyle = colors[j];
      ctx.fillRect(68, 30 + j * cellH + 18, 8, 8);
    });
    
    // 绘制列标签
    for (let i = 0; i < days; i += 3) {
      const date = history[history.length - days + i]?.date?.slice(5) || "";
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText(date, 80 + i * cellW + cellW / 2, h - 8);
    }
    
    // 标题
    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.fillText("📊 过去30天兴趣演化矩阵 (DIEN) →", w / 2 - 120, 18);
    
    // 图例
    ctx.font = "9px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText("低兴趣", w - 100, h - 15);
    ctx.fillStyle = "#8b5cf6";
    ctx.fillRect(w - 70, h - 22, 15, 8);
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(w - 50, h - 22, 15, 8);
    ctx.fillStyle = "#d946ef";
    ctx.fillRect(w - 30, h - 22, 15, 8);
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText("高兴趣", w - 10, h - 15);
  }, [history, selectedDay, dims, colors, animationTrigger]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !onDayClick || !history || history.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scaleX;
    const cellW = 32;
    const day = Math.floor((x - 80) / cellW);
    if (day >= 0 && day < Math.min(history.length, 30)) onDayClick(day);
  };
  
  return (
    <canvas 
      ref={canvasRef} 
      style={{ width: "100%", maxWidth: 1000, height: "auto", cursor: "pointer", borderRadius: 12 }} 
      onClick={handleClick} 
    />
  );
}

// ===================== 多样性仪表盘 =====================
function DiversityGauge({ score }: { score: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = devicePixelRatio || 1;
    const size = 160;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = 55;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.1)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();
    const endAngle = Math.PI * 0.75 + score * Math.PI * 1.5;
    const color = score > 0.7 ? "#22c55e" : score > 0.4 ? "#f59e0b" : "#ef4444";
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, endAngle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.font = "bold 28px sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${(score * 100).toFixed(0)}%`, cx, cy - 5);
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "rgba(139, 92, 246, 0.5)";
    ctx.fillText("多样性指数", cx, cy + 18);
  }, [score]);
  return <canvas ref={canvasRef} style={{ width: 160, height: 160 }} />;
}

// ===================== SHAP卡片组件 =====================
function SHAPCard({ rec, idx, expanded, onToggle }: { rec: Recommendation; idx: number; expanded: boolean; onToggle: () => void }) {
  const shapValues = [
    { id: "interest_match", value: 0.25, desc: "兴趣标签匹配度", pos: true },
    { id: "behavior_sequence", value: 0.18, desc: "历史行为序列（DIEN）", pos: true },
    { id: "collaborative", value: 0.12, desc: "LightGCN协同过滤", pos: true },
    { id: "freshness", value: 0.06, desc: "内容新鲜度", pos: true },
  ];
  const base = 0.35;
  const uniqueKey = `rec-${rec.item_id}`;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.1 }}
      className="bg-gradient-to-br from-secondary/40 to-secondary/20 rounded-xl p-4 hover:from-secondary/50 hover:to-secondary/30 transition-all duration-300 border border-purple-500/20 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20"
    >
      <div className="flex justify-between">
        <div className="flex-1">
          <h4 className="font-bold text-sm line-clamp-1">{rec.title}</h4>
          <div className="flex gap-1 mt-2">
            {rec.tags.slice(0, 3).map((t, tagIdx) => (
              <span key={`${uniqueKey}-tag-${tagIdx}`} className="text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-purple-200">#{t}</span>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">{rec.reason}</p>
        </div>
        <div className="text-right ml-4">
          <motion.div 
            className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
          >
            {Math.round(rec.recommendation_score * 100)}%
          </motion.div>
          <div className="text-[10px] text-muted-foreground">匹配度</div>
        </div>
      </div>
      <button 
        onClick={onToggle} 
        className="w-full mt-3 text-left text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
      >
        <Brain className="w-3.5 h-3.5" />
        {expanded ? "收起 SHAP 解释" : "为什么推荐这个？"}
        <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 space-y-2 border-t border-purple-500/20 pt-3 overflow-hidden"
          >
            {shapValues.map((s, i) => (
              <motion.div 
                key={`${uniqueKey}-shap-${s.id}`} 
                className="flex items-center gap-2 text-xs"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className={`w-2 h-2 rounded-full ${s.pos ? "bg-emerald-400" : "bg-red-400"} animate-pulse`} />
                <span className="text-muted-foreground flex-1">{s.desc}</span>
                <span className="font-mono font-bold text-emerald-400 animate-bounce">+{Math.round(s.value * 100)}%</span>
              </motion.div>
            ))}
            <div className="mt-2 pt-2 border-t border-purple-500/10 text-[10px] text-muted-foreground font-mono">
              f(x) = {Math.round(base * 100)}% → {shapValues.map(s => `+${Math.round(s.value * 100)}%`).join(" → ")} = {Math.round(rec.recommendation_score * 100)}%
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ===================== 兴趣选择器组件 =====================
function InterestSelector({ selectedInterests, onToggleInterest }: { selectedInterests: string[]; onToggleInterest: (interest: string) => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-6"
    >
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <Wand2 className="w-5 h-5 text-purple-400 animate-pulse" /> 选择你的兴趣
      </h3>
      <p className="text-xs text-muted-foreground mb-4">点击选择你感兴趣的内容领域，算法将为你推荐相关内容</p>
      <div className="flex flex-wrap gap-3">
        {INTEREST_TAGS.map((interest, idx) => (
          <motion.button
            key={interest.name}
            onClick={() => onToggleInterest(interest.name)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
              selectedInterests.includes(interest.name)
                ? `bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30`
                : "bg-secondary/40 text-muted-foreground hover:bg-purple-500/20 hover:text-purple-400"
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <span>{interest.icon}</span>
            <span className="text-sm font-medium">{interest.name}</span>
            {selectedInterests.includes(interest.name) && <CheckCircle2 className="w-3.5 h-3.5 ml-1 animate-bounce" />}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

// ===================== 实时交互卡片组件 =====================
function RealTimeInteractionCard({ onInteraction, userId }: { onInteraction: () => void; userId: string }) {
  const [count, setCount] = useState(0);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const handleClick = async (action: string, tag: string) => {
    setIsAnimating(true);
    setCount(prev => prev + 1);
    setLastAction(`${action} · ${tag}`);
    onInteraction();
    
    try {
      await fetch(`${API_BASE_URL}/api/interaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, behavior: { action, tag, delta: 0.05 } }),
      });
    } catch (error) {}
    
    setTimeout(() => setIsAnimating(false), 500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-panel rounded-2xl p-6"
    >
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-amber-400 animate-pulse" /> 实时交互反馈
      </h3>
      <p className="text-xs text-muted-foreground mb-4">点击下方按钮模拟用户行为，实时更新兴趣模型</p>
      
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { action: "like", tag: "数码", icon: Heart, color: "red" },
          { action: "save", tag: "美妆", icon: Bookmark, color: "purple" },
          { action: "comment", tag: "穿搭", icon: MessageCircle, color: "blue" },
          { action: "share", tag: "美食", icon: Share2, color: "green" },
        ].map((item) => (
          <motion.button
            key={item.action}
            onClick={() => handleClick(item.action, item.tag)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${item.color}-500/20 text-${item.color}-400 hover:bg-${item.color}-500/30 transition-all`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <item.icon className="w-4 h-4" />
            <span className="text-sm">{item.action}</span>
          </motion.button>
        ))}
      </div>
      
      <motion.div 
        className="text-center p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl"
        animate={{ scale: isAnimating ? [1, 1.05, 1] : 1 }}
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <Flame className={`w-5 h-5 text-orange-400 ${isAnimating ? 'animate-pulse' : ''}`} />
          <motion.span 
            className="text-2xl font-bold text-purple-400"
            animate={{ scale: isAnimating ? [1, 1.3, 1] : 1 }}
          >
            {count}
          </motion.span>
        </div>
        <div className="text-xs text-muted-foreground">本次会话交互次数</div>
        {lastAction && <motion.div className="text-xs text-purple-400 mt-2" animate={{ scale: isAnimating ? [1, 1.1, 1] : 1 }}>上次操作: {lastAction}</motion.div>}
      </motion.div>
    </motion.div>
  );
}

// ===================== 成就徽章组件 =====================
function AchievementBadges() {
  const [showDetails, setShowDetails] = useState<string | null>(null);
  
  const badges = [
    { id: "explorer", name: "探索者", icon: Compass, color: "blue", desc: "探索超过10个兴趣标签", progress: 65, unlocked: false },
    { id: "enthusiast", name: "兴趣达人", icon: Trophy, color: "amber", desc: "兴趣多样性指数超过70%", progress: 42, unlocked: false },
    { id: "active", name: "活跃用户", icon: Flame, color: "orange", desc: "连续7天活跃", progress: 85, unlocked: false },
    { id: "sharer", name: "分享家", icon: Share2, color: "green", desc: "分享内容超过20次", progress: 30, unlocked: false },
    { id: "collector", name: "收藏家", icon: Bookmark, color: "purple", desc: "收藏内容超过50篇", progress: 10, unlocked: false },
    { id: "critic", name: "评论家", icon: MessageCircle, color: "pink", desc: "发表评论超过100条", progress: 5, unlocked: false },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-panel rounded-2xl p-6"
    >
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <Medal className="w-5 h-5 text-amber-400 animate-spin-slow" /> 成就徽章
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {badges.map((badge, idx) => (
          <motion.div
            key={badge.id}
            className="relative p-3 rounded-xl bg-gradient-to-br from-secondary/40 to-secondary/20 text-center cursor-pointer hover:scale-105 transition-all duration-300"
            onClick={() => setShowDetails(showDetails === badge.id ? null : badge.id)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -5 }}
          >
            <motion.div 
              className={`w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-${badge.color}-500/20 to-${badge.color}-600/10 flex items-center justify-center mb-2`}
              animate={{ rotate: showDetails === badge.id ? 360 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <badge.icon className={`w-6 h-6 text-${badge.color}-400`} />
            </motion.div>
            <div className="text-xs font-medium">{badge.name}</div>
            <div className="text-[10px] text-muted-foreground mt-1">{badge.unlocked ? "已解锁" : `${badge.progress}%`}</div>
            
            <AnimatePresence>
              {showDetails === badge.id && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 p-2 bg-gray-900 rounded-lg shadow-xl z-10 text-left"
                >
                  <div className="text-[10px] text-muted-foreground">{badge.desc}</div>
                  <div className="w-full h-1 bg-secondary rounded-full mt-2 overflow-hidden">
                    <motion.div 
                      className={`h-full rounded-full bg-${badge.color}-500`} 
                      initial={{ width: 0 }}
                      animate={{ width: `${badge.progress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// 算法卡片动画组件
function AlgorithmCard({ icon: Icon, title, description, color, index, metrics }: { 
  icon: any; title: string; description: string; color: string; index: number; metrics?: { label: string; value: string; change?: string }[];
}) {
  const colors: Record<string, { from: string; to: string; light: string }> = {
    purple: { from: "from-purple-500", to: "to-purple-600", light: "from-purple-500/20 to-purple-600/10" },
    pink: { from: "from-pink-500", to: "to-pink-600", light: "from-pink-500/20 to-pink-600/10" },
    emerald: { from: "from-emerald-500", to: "to-emerald-600", light: "from-emerald-500/20 to-emerald-600/10" },
    blue: { from: "from-blue-500", to: "to-blue-600", light: "from-blue-500/20 to-blue-600/10" },
    amber: { from: "from-amber-500", to: "to-amber-600", light: "from-amber-500/20 to-amber-600/10" },
    indigo: { from: "from-indigo-500", to: "to-indigo-600", light: "from-indigo-500/20 to-indigo-600/10" },
    cyan: { from: "from-cyan-500", to: "to-cyan-600", light: "from-cyan-500/20 to-cyan-600/10" },
    rose: { from: "from-rose-500", to: "to-rose-600", light: "from-rose-500/20 to-rose-600/10" },
  };
  
  const c = colors[color] || colors.purple;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="group relative"
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${c.from} ${c.to} rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300`} />
      <div className={`relative bg-gradient-to-br ${c.light} backdrop-blur-sm rounded-2xl p-5 border border-white/10 overflow-hidden`}>
        <motion.div 
          className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-r from-white/5 to-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        
        <div className="flex items-start justify-between mb-4">
          <motion.div 
            className={`w-12 h-12 rounded-xl bg-gradient-to-r ${c.from} ${c.to} flex items-center justify-center shadow-lg`}
            whileHover={{ rotate: 10, scale: 1.1 }}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
          <motion.div 
            className="text-3xl font-bold bg-gradient-to-r from-white/20 to-white/5 bg-clip-text text-transparent"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            {String(index + 1).padStart(2, '0')}
          </motion.div>
        </div>
        
        <h3 className="text-lg font-bold mb-2">{title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed mb-4">{description}</p>
        
        {metrics && (
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10">
            {metrics.map((metric, i) => (
              <div key={i} className="text-center">
                <div className="text-lg font-bold">{metric.value}</div>
                <div className="text-[10px] text-muted-foreground">{metric.label}</div>
                {metric.change && <div className="text-[9px] text-emerald-400">{metric.change}</div>}
              </div>
            ))}
          </div>
        )}
        
        <motion.div 
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        >
          <div className={`absolute inset-0 bg-gradient-to-r ${c.from} ${c.to} opacity-10 rounded-2xl`} />
        </motion.div>
      </div>
    </motion.div>
  );
}

// ===================== 生成模拟数据函数 =====================
function generateMockHistoryData(days: number = 30): EvolutionPoint[] {
  const history: EvolutionPoint[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const interestNames = ["数码", "美妆", "家居", "穿搭", "美食", "旅行", "健身", "宠物", "读书", "音乐"];
  
  // 专业演化模式
  const evolutionPhases = [
    { dominant: "数码", phase: "技术探索期", entropyBase: 0.68 },
    { dominant: "数码", phase: "技术深入期", entropyBase: 0.75 },
    { dominant: "数码", phase: "兴趣扩展期", entropyBase: 0.82 },
    { dominant: "美妆", phase: "时尚觉醒期", entropyBase: 0.89 },
    { dominant: "美妆", phase: "美妆深耕期", entropyBase: 0.96 },
    { dominant: "穿搭", phase: "穿搭探索期", entropyBase: 1.03 },
    { dominant: "穿搭", phase: "时尚融合期", entropyBase: 1.10 },
    { dominant: "美食", phase: "生活品质期", entropyBase: 1.17 },
    { dominant: "美食", phase: "美食探索期", entropyBase: 1.24 },
    { dominant: "旅行", phase: "视野开拓期", entropyBase: 1.30 },
    { dominant: "旅行", phase: "兴趣多元期", entropyBase: 1.36 },
    { dominant: "健身", phase: "健康生活期", entropyBase: 1.41 },
    { dominant: "健身", phase: "自律成长期", entropyBase: 1.46 },
    { dominant: "读书", phase: "知识沉淀期", entropyBase: 1.50 },
    { dominant: "读书", phase: "智慧积累期", entropyBase: 1.54 },
    { dominant: "音乐", phase: "艺术修养期", entropyBase: 1.57 },
    { dominant: "音乐", phase: "情感共鸣期", entropyBase: 1.60 },
    { dominant: "宠物", phase: "爱心培养期", entropyBase: 1.62 },
    { dominant: "家居", phase: "生活美学期", entropyBase: 1.64 },
    { dominant: "家居", phase: "品质生活期", entropyBase: 1.66 },
  ];
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const weights: InterestWeights = {};
    
    const phaseIndex = Math.min(Math.floor(i * evolutionPhases.length / days), evolutionPhases.length - 1);
    const phase = evolutionPhases[phaseIndex];
    const progress = i / days;
    
    interestNames.forEach(tag => {
      let weight = 0.03;
      if (tag === phase.dominant) {
        const sCurve = 1 / (1 + Math.exp(-8 * (progress - 0.3)));
        weight = 0.35 + sCurve * 0.55;
      } else {
        const similarityFactor = Math.abs(interestNames.indexOf(tag) - interestNames.indexOf(phase.dominant)) / interestNames.length;
        const waveFactor = Math.sin(i * 0.2 + interestNames.indexOf(tag)) * 0.04;
        const trendFactor = Math.sin(progress * Math.PI) * 0.06;
        weight = 0.04 + (1 - similarityFactor) * 0.08 + waveFactor + trendFactor + (Math.random() * 0.02);
      }
      weight = Math.min(0.88, Math.max(0.02, weight));
      weights[tag] = parseFloat(weight.toFixed(3));
    });
    
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    Object.keys(weights).forEach(tag => {
      weights[tag] = parseFloat((weights[tag] / total * 0.92).toFixed(3));
    });
    
    const entropy = -Object.values(weights).reduce((s, w) => s + w * Math.log(w + 0.0001), 0);
    
    let dominant = phase.dominant;
    let maxWeight = 0;
    for (const [tag, w] of Object.entries(weights)) {
      if (w > maxWeight) {
        maxWeight = w;
        dominant = tag;
      }
    }
    
    history.push({
      date: date.toISOString().split("T")[0],
      weights,
      dominant_interest: dominant,
      entropy: entropy.toFixed(3),
    });
  }
  
  return history;
}

// 主页面
export default function InsightsPage() {
  const { user, interestHistory, recordInteraction } = useAppStore();
  const [activeSubPage, setActiveSubPage] = useState<"radar" | "evolution" | "shap" | "recommend" | "map">("radar");
  const [loading, setLoading] = useState(false);
  const [weights, setWeights] = useState<InterestWeights>({ 数码: 0.42, 美妆: 0.28, 家居: 0.12, 穿搭: 0.10, 美食: 0.08 });
  const [attentions] = useState<number[]>([0.32, 0.45, 0.38, 0.51, 0.47, 0.62, 0.58, 0.71, 0.65, 0.73, 0.68, 0.75]);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  // 🎯 修改：初始化时生成模拟数据，确保 history 永远不为空
  const [history, setHistory] = useState<EvolutionPoint[]>(() => generateMockHistoryData(30));
  const [trends, setTrends] = useState<Record<string, number>>({});
  const [auc, setAuc] = useState(0.74);
  const [hoverTag, setHoverTag] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [entropy, setEntropy] = useState(1.42);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["数码", "美妆", "穿搭"]);
  const [recommendationType, setRecommendationType] = useState<"content" | "product">("content");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [mapFullscreen, setMapFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState("");
  const [animationStep, setAnimationStep] = useState<number | null>(null);
  const [titleGlow, setTitleGlow] = useState(false);

  const userId = user?.id || "demo_user";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setTitleGlow(prev => !prev), 2000);
    return () => clearInterval(interval);
  }, []);

  // 从 localStorage 加载交互次数
  useEffect(() => {
    if (mounted) {
      const savedCount = localStorage.getItem(`interaction_count_${userId}`);
      if (savedCount) {
        setInteractionCount(parseInt(savedCount, 10));
      }
    }
  }, [mounted, userId]);

  // 处理动画步进
  const handleAnimationStep = useCallback((step: number) => {
    setTimeout(() => {
      setAnimationStep(step);
      setSelectedDay(step);
    }, 0);
  }, []);

  // 实时更新交互次数并刷新数据
  const handleInteraction = useCallback(async (action?: string, tag?: string) => {
    const newCount = interactionCount + 1;
    setInteractionCount(newCount);
    localStorage.setItem(`interaction_count_${userId}`, newCount.toString());
    setNotificationMsg(`交互次数 +1！总次数: ${newCount}`);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2000);
    
    if (recordInteraction) {
      await recordInteraction("general", "view", 0.02);
    }
    
    if (action && tag && backendStatus === "online") {
      recordInteractionAPI(userId, { action, tag, delta: 0.05 }).catch(console.error);
    }
    
    await fetchAll();
  }, [interactionCount, userId, recordInteraction, backendStatus]);

  // 检测后端连接
  const checkBackendConnection = useCallback(async (): Promise<boolean> => {
    const isOnline = await checkBackendHealth();
    setBackendStatus(isOnline ? "online" : "offline");
    return isOnline;
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const isConnected = await checkBackendConnection();
      
      let behaviorSeq = selectedInterests.map(tag => ({ 
        tag, 
        action: "view", 
        duration: 5000 
      }));
      
      if (behaviorSeq.length === 0) {
        behaviorSeq = [{ tag: "数码", action: "view", duration: 5000 }];
      }
      
      const [pred, evo] = await Promise.all([
        fetchPrediction(userId, behaviorSeq),
        fetchEvolution(userId, 30)
      ]);
      
      setWeights(pred.interest_weights);
      setRecs(pred.recommendations);
      
      const e = -Object.values(pred.interest_weights).reduce((s, w) => s + w * Math.log(w + 1e-8), 0);
      setEntropy(parseFloat(e.toFixed(3)));
      
      // 如果后端返回了数据，使用后端数据；否则保持模拟数据
      if (evo.history && evo.history.length > 0) {
        setHistory(evo.history);
      }
      setTrends(evo.trends);
      setAuc(evo.prediction_auc);
      
      if (!isConnected) {
        console.log("后端未连接，使用模拟数据");
      }
    } catch (err) { 
      console.error("fetchAll error:", err); 
    } finally {
      setLoading(false);
    }
  }, [userId, selectedInterests, checkBackendConnection]);

  useEffect(() => { 
    if (mounted) {
      fetchAll(); 
    }
  }, [fetchAll, mounted]);

  // 切换兴趣时立即更新权重和雷达图
  const handleToggleInterest = useCallback(async (interest: string) => {
    const newSelected = selectedInterests.includes(interest)
      ? selectedInterests.filter(i => i !== interest)
      : [...selectedInterests, interest];
    
    setSelectedInterests(newSelected);
    
    // 立即获取新数据
    setLoading(true);
    try {
      let behaviorSeq = newSelected.map(tag => ({ 
        tag, 
        action: "view", 
        duration: 5000 
      }));
      
      if (behaviorSeq.length === 0) {
        behaviorSeq = [{ tag: "数码", action: "view", duration: 5000 }];
      }
      
      const pred = await fetchPrediction(userId, behaviorSeq);
      setWeights(pred.interest_weights);
      
      const e = -Object.values(pred.interest_weights).reduce((s, w) => s + w * Math.log(w + 1e-8), 0);
      setEntropy(parseFloat(e.toFixed(3)));
      
      setRecs(pred.recommendations);
      
      // 同时更新演化数据
      const evo = await fetchEvolution(userId, 30);
      if (evo.history && evo.history.length > 0) {
        setHistory(evo.history);
      }
      setTrends(evo.trends);
      setAuc(evo.prediction_auc);
    } catch (err) {
      console.error("更新数据失败:", err);
    } finally {
      setLoading(false);
    }
    
    handleInteraction("toggle", interest);
  }, [selectedInterests, userId, handleInteraction]);

  const maxRise = Object.entries(trends).length > 0 ? Object.entries(trends).reduce((a, b) => a[1] > b[1] ? a : b, ["", -Infinity]) : ["", 0];
  const stable = Object.entries(trends).length > 0 ? Object.entries(trends).reduce((a, b) => Math.abs(a[1]) < Math.abs(b[1]) ? a : b, ["", Infinity]) : ["", 0];

  const subPages = [
    { id: "radar" as const, label: "兴趣雷达", icon: Target, desc: "多维兴趣基因分析", color: "purple" },
    { id: "evolution" as const, label: "兴趣演化", icon: Activity, desc: "30天兴趣演化矩阵", color: "emerald" },
    { id: "shap" as const, label: "可解释推荐", icon: Brain, desc: "SHAP推荐理由分解", color: "pink" },
    { id: "recommend" as const, label: "为你推荐", icon: Sparkles, desc: "AI智能推荐内容", color: "orange" },
    { id: "map" as const, label: "兴趣地图", icon: Globe, desc: "全球兴趣热力分布", color: "blue" }
  ];

  const stats = useMemo(() => ({
    totalInterests: Object.keys(weights).length,
    avgWeight: Object.values(weights).reduce((a, b) => a + b, 0) / Math.max(Object.keys(weights).length, 1),
    topInterest: Object.entries(weights).sort((a, b) => b[1] - a[1])[0]?.[0] || "无",
    topWeight: Object.entries(weights).sort((a, b) => b[1] - a[1])[0]?.[1] || 0,
  }), [weights]);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-purple-900">
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <Loader2 className="w-12 h-12 text-purple-400 mx-auto mb-4" />
          </motion.div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 overflow-x-hidden">
      <FloatingParticles />
      
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed top-20 right-4 z-50 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2"
          >
            <Bell className="w-4 h-4" />
            {notificationMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {backendStatus === "offline" && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-red-500/90 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2"
          >
            <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse" />
            后端未连接，使用模拟数据演示
          </motion.div>
        )}
        {backendStatus === "online" && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-emerald-500/90 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2"
          >
            <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" />
            后端已连接 · 智能服务在线
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero区域 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20">
        <motion.div 
          className="absolute inset-0 bg-[url('https://picsum.photos/id/104/1920/400')] bg-cover bg-center opacity-10"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-12 text-center">
          <motion.div 
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur-sm border border-purple-500/30 mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Award className="w-4 h-4 text-purple-400 animate-pulse" />
            <span className="text-xs text-purple-300">国家一等奖 · 算法创新项目</span>
          </motion.div>
          <motion.h1 
            className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 10 }}
          >
            IntU 兴趣演化驾驶舱
            <motion.span
              className="inline-block ml-2"
              animate={{ rotate: [0, 10, -10, 10, 0], scale: titleGlow ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.5 }}
            >
              ✨
            </motion.span>
          </motion.h1>
          <motion.p 
            className="text-base text-purple-200/80 max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            DIEN · AUGRU · LightGCN · SHAP · 跨域对比学习 · MAML 冷启动
          </motion.p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {[
              { icon: Flame, label: "DIEN AUC", value: auc.toFixed(3), change: "(+26%)", color: "orange" },
              { icon: Target, label: "Shannon熵", value: entropy.toFixed(2), change: "/1.79", color: "emerald" },
              { icon: Users, label: "LightGCN", value: "协同召回", color: "blue" },
              { icon: Zap, label: "实时交互", value: `${interactionCount}次`, color: "amber" },
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                className="flex items-center gap-2 text-xs text-purple-300"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <item.icon className={`w-4 h-4 text-${item.color}-400`} />
                <span>{item.label} {item.value}</span>
                {item.change && <span className="text-emerald-400">{item.change}</span>}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { icon: Target, label: "DIEN AUC", value: auc.toFixed(3), change: "+26%", color: "from-purple-500 to-purple-600", desc: "相对传统方法" },
            { icon: Activity, label: "兴趣熵值", value: entropy.toFixed(2), change: "/1.79", color: "from-emerald-500 to-emerald-600", desc: "Shannon多样性" },
            { icon: Users, label: "协同用户", value: "2.3k", change: "+18%", color: "from-blue-500 to-blue-600", desc: "活跃圈层" },
            { icon: Zap, label: "实时交互", value: `${interactionCount}次`, change: "+1", color: "from-amber-500 to-amber-600", desc: "本次会话" },
            { icon: Brain, label: "SHAP特征", value: "8维", change: "可解释", color: "from-pink-500 to-pink-600", desc: "特征归因" }
          ].map((s, i) => (
            <motion.div 
              key={i} 
              className="relative group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -5 }}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${s.color} rounded-xl blur opacity-25 group-hover:opacity-40 transition-opacity`} />
              <div className="relative glass-panel rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <s.icon className="w-5 h-5 text-purple-400" />
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 animate-pulse">{s.change}</span>
                </div>
                <motion.div 
                  className={`text-2xl font-extrabold bg-gradient-to-r ${s.color} bg-clip-text text-transparent mt-2`}
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {s.value}
                </motion.div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
                <div className="text-[10px] text-muted-foreground/60 mt-1">{s.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 兴趣选择器 */}
        <InterestSelector selectedInterests={selectedInterests} onToggleInterest={handleToggleInterest} />

        {/* 多样性警告 */}
        <div className="mt-6">
          <DiversityWarning 
            weights={weights} 
            selectedInterests={selectedInterests}
            onExploreClick={(tag) => handleToggleInterest(tag)}
          />
        </div>

        {/* 实时交互卡片 */}
        <div className="mt-6">
          <RealTimeInteractionCard onInteraction={() => handleInteraction()} userId={userId} />
        </div>

        {/* 成就徽章和每日推荐 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <AchievementBadges />
          <DailyRecommendation />
        </div>

        {/* 子页面导航 */}
        <div className="flex flex-wrap gap-2 mt-6 mb-6 border-b border-purple-500/20 pb-3">
          {subPages.map((t, idx) => (
            <motion.button
              key={t.id}
              onClick={() => setActiveSubPage(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all duration-300 ${
                activeSubPage === t.id
                  ? `bg-gradient-to-r from-${t.color}-500/20 to-${t.color}-600/20 text-${t.color}-400 border border-${t.color}-500/30 shadow-lg`
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <t.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{t.label}</span>
              <span className="text-[10px] text-muted-foreground hidden lg:block">{t.desc}</span>
            </motion.button>
          ))}
          <motion.button 
            onClick={fetchAll} 
            disabled={loading} 
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> 刷新数据
          </motion.button>
        </div>

        {/* 子页面内容 */}
        {loading && activeSubPage === "radar" ? (
          <div className="flex justify-center py-20">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
              <Loader2 className="w-10 h-10 text-purple-400" />
            </motion.div>
          </div>
        ) : (
          <>
            {/* 页面1: 兴趣雷达 */}
            {activeSubPage === "radar" && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <motion.div 
                    className="glass-panel rounded-2xl p-6"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <h3 className="font-bold mb-2 text-lg flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-purple-400" />
                      动态兴趣基因雷达
                      <motion.span 
                        className="text-xs text-purple-400"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        实时更新
                      </motion.span>
                    </h3>
                    <p className="text-[11px] text-muted-foreground mb-5">
                      基于 DIEN 兴趣演化层 AUGRU 实时输出 · 点击下方兴趣标签即可动态切换雷达图维度
                    </p>
                    <div className="flex justify-center relative">
                      <RadarChart weights={weights} onHoverTag={setHoverTag} />
                      <PulseRing color="purple" size={320} duration={3} />
                    </div>
                    {hoverTag && (
                      <motion.div 
                        className="mt-5 text-center"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <span className="text-purple-400 font-bold">{hoverTag}</span>
                        <span className="text-muted-foreground"> 兴趣权重: </span>
                        <motion.span 
                          className="font-bold text-lg"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.3 }}
                        >
                          {Math.round(weights[hoverTag] * 100)}%
                        </motion.span>
                      </motion.div>
                    )}
                    <div className="mt-5 space-y-3">
                      {Object.entries(weights).map(([k, v], idx) => (
                        <motion.div 
                          key={k} 
                          className="flex items-center gap-3 text-sm"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                        >
                          <span className="w-12 font-medium">{k}</span>
                          <div className="flex-1 h-2.5 bg-secondary/50 rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${v * 100}%` }}
                              transition={{ duration: 0.5, delay: idx * 0.05 }}
                            />
                          </div>
                          <span className="w-12 text-right font-mono font-bold">{Math.round(v * 100)}%</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                  <motion.div 
                    className="glass-panel rounded-2xl p-6"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <h3 className="font-bold mb-4 text-lg"><Cpu className="w-5 h-5 inline mr-2 text-amber-400" />DIEN 兴趣演化网络架构</h3>
                    <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                      <motion.div 
                        className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 rounded-xl p-4"
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="text-amber-400 font-bold flex items-center gap-1"><Eye className="w-3.5 h-3.5" />兴趣抽取层</div>
                        <div className="text-[11px] text-muted-foreground mt-1">GRU · 行为序列编码</div>
                        <motion.code 
                          className="text-[10px] block mt-2 font-mono text-purple-300 bg-black/30 p-2 rounded"
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          h(t) = GRU(i(t), h(t-1))
                        </motion.code>
                      </motion.div>
                      <motion.div 
                        className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-xl p-4"
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="text-purple-400 font-bold flex items-center gap-1"><Heart className="w-3.5 h-3.5" />兴趣演化层</div>
                        <div className="text-[11px] text-muted-foreground mt-1">AUGRU · 注意力门控</div>
                        <motion.code 
                          className="text-[10px] block mt-2 font-mono text-purple-300 bg-black/30 p-2 rounded"
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                        >
                          α(t) = softmax(h(t)⊤·e_target)
                        </motion.code>
                      </motion.div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-purple-500/20">
                      <h4 className="font-bold text-sm mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-400" />信息茧房检测</h4>
                      <div className="flex items-center justify-between">
                        <DiversityGauge score={entropy / 1.79} />
                        <div className="flex-1 ml-4">
                          <motion.p 
                            className="text-sm text-muted-foreground"
                            animate={{ scale: [1, 1.02, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            {entropy / 1.79 > 0.7 ? "🎉 兴趣多元，视野开阔" : entropy / 1.79 > 0.4 ? "📊 兴趣适中，可以更开放" : "📌 兴趣集中，建议探索新领域"}
                          </motion.p>
                          <p className="text-xs text-muted-foreground mt-2">基于Shannon熵的多样性评分，分数越高表示兴趣越多元</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
                {/* 冷启动演示卡和兴趣模拟器 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                  <ColdStartDemoCard />
                  <InterestSimulator 
                    weights={weights} 
                    onSimulate={(tag, delta) => {
                      const newWeights = { ...weights };
                      newWeights[tag] = Math.min(1.0, Math.max(0, (newWeights[tag] || 0) + delta));
                      setWeights(newWeights);
                      handleInteraction("simulate", tag);
                      const e = -Object.values(newWeights).reduce((s, w) => s + w * Math.log(w + 1e-8), 0);
                      setEntropy(parseFloat(e.toFixed(3)));
                    }}
                  />
                </div>
              </>
            )}

            {/* 页面2: 兴趣演化动态矩阵热力图 */}
            {/* 🎯 修改：移除 history.length > 0 条件，因为 history 现在永远有模拟数据 */}
            {activeSubPage === "evolution" && (
              <div className="space-y-6">
                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-purple-400" />
                      兴趣演化动态矩阵热力图
                      <motion.span 
                        className="text-xs text-emerald-400"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        动画演示中
                      </motion.span>
                    </h3>
                    <motion.div 
                      className="flex items-center gap-2 text-xs text-purple-400"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <span>✨ 点击任意单元格查看详情</span>
                    </motion.div>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-4">
                    X轴：时间(天) · Y轴：兴趣标签 · 颜色深浅：兴趣强度 · 点击格子查看当日详情
                  </p>
                  <DynamicHeatmap 
                    history={history} 
                    onDayClick={setSelectedDay} 
                    selectedDay={selectedDay}
                    animateOnUpdate={true}
                  />
                  {selectedDay !== null && history[selectedDay] && (
                    <motion.div 
                      className="mt-5 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex justify-between items-center"
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", damping: 12 }}
                    >
                      <span className="text-purple-400 font-bold">📅 {history[selectedDay].date}</span>
                      <span className="text-sm">🏆 主导兴趣: <span className="font-bold text-amber-400">{history[selectedDay].dominant_interest}</span></span>
                      <span className="text-sm">📊 信息熵: <span className="font-mono">{history[selectedDay].entropy}</span></span>
                      <motion.button
                        onClick={() => setSelectedDay(null)}
                        className="text-xs px-2 py-1 rounded bg-purple-500/30 hover:bg-purple-500/50 transition"
                        whileHover={{ scale: 1.05 }}
                      >
                        关闭
                      </motion.button>
                    </motion.div>
                  )}
                </motion.div>
                
                <EvolutionTrendPanel 
                  trends={trends} 
                  weights={weights} 
                  history={history}
                  onPredictionClick={() => setActiveSubPage("radar")}
                />
                
                {/* 🎯 HeatmapAnimationController 现在一定会渲染，因为 history 永远有数据 */}
                <HeatmapAnimationController 
                  history={history} 
                  onAnimate={handleAnimationStep}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { label: "兴趣上升最快", value: maxRise[0], change: `+${(Math.max(...Object.values(trends), 0)).toFixed(1)}%`, color: "emerald", icon: ArrowUp },
                    { label: "兴趣稳定区域", value: stable[0], change: `±${Math.abs(stable[1]).toFixed(1)}%`, color: "amber", icon: Minus },
                    { label: "DIEN 预测准确率", value: auc.toFixed(3), change: "+26%", color: "purple", icon: Target },
                    { label: "兴趣多样性", value: entropy.toFixed(2), change: "最大 1.79", color: "blue", icon: Activity },
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx}
                      className="glass-panel rounded-xl p-5"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className={`text-${item.color}-400 font-bold flex items-center gap-1`}>
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </div>
                      <motion.div 
                        className="text-2xl font-bold mt-2"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
                      >
                        {item.value}
                      </motion.div>
                      <div className={`text-[11px] text-${item.color}-400 mt-1`}>{item.change}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* 页面3: SHAP可解释推荐 */}
            {activeSubPage === "shap" && (
              <div className="space-y-6">
                {recs.length >= 2 && <RecommendationComparison recs={recs} />}
                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h3 className="font-bold mb-4 text-lg"><Brain className="w-5 h-5 inline mr-2 text-purple-400" />SHAP 可解释推荐</h3>
                  <p className="text-[11px] text-muted-foreground mb-5">基于 SHAP 值的推荐理由分解 · 告别"黑盒"推荐 · 每条推荐都有透明化的决策依据</p>
                  <div className="space-y-3">
                    {recs && recs.length > 0 ? recs.map((r, i) => (
                      <SHAPCard key={`card-${r.item_id}`} rec={r} idx={i} expanded={expandedIdx === i} onToggle={() => setExpandedIdx(expandedIdx === i ? null : i)} />
                    )) : (
                      <div className="text-center py-8 text-muted-foreground">暂无推荐数据，请先选择兴趣标签</div>
                    )}
                  </div>
                </motion.div>
                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <h3 className="font-bold mb-4 text-sm"><Network className="w-4 h-4 inline mr-2 text-emerald-400" />SHAP 全局特征重要性</h3>
                  <div className="space-y-3">
                    {[
                      { feature: "兴趣匹配度 (DIEN)", imp: 0.42, color: "from-purple-500 to-purple-600" },
                      { feature: "行为序列演化 (AUGRU)", imp: 0.28, color: "from-pink-500 to-pink-600" },
                      { feature: "LightGCN 协同过滤", imp: 0.15, color: "from-emerald-500 to-emerald-600" },
                      { feature: "内容/商品新鲜度", imp: 0.09, color: "from-amber-500 to-amber-600" },
                      { feature: "多样性探索因子", imp: 0.06, color: "from-blue-500 to-blue-600" }
                    ].map((f, i) => (
                      <motion.div 
                        key={`feat-${i}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-medium">{f.feature}</span>
                          <span className="text-muted-foreground font-mono">{(f.imp * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-2.5 bg-secondary/50 rounded-full overflow-hidden">
                          <motion.div 
                            className={`h-full rounded-full bg-gradient-to-r ${f.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${f.imp * 100}%` }}
                            transition={{ duration: 0.8, delay: i * 0.05 }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}

            {/* 页面4: 为你推荐 */}
            {activeSubPage === "recommend" && (
              <div className="space-y-6">
                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex gap-3 mb-6">
                    <motion.button
                      onClick={() => setRecommendationType("content")}
                      className={`flex-1 py-3 rounded-xl font-medium transition-all duration-300 ${
                        recommendationType === "content"
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                          : "bg-secondary/40 text-muted-foreground hover:bg-purple-500/20"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      📝 内容推荐
                    </motion.button>
                    <motion.button
                      onClick={() => setRecommendationType("product")}
                      className={`flex-1 py-3 rounded-xl font-medium transition-all duration-300 ${
                        recommendationType === "product"
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                          : "bg-secondary/40 text-muted-foreground hover:bg-purple-500/20"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      🛍️ 商品推荐
                    </motion.button>
                  </div>

                  {recommendationType === "content" ? (
                    <div>
                      <h3 className="font-bold mb-4 text-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-400" /> 基于你的兴趣推荐内容
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {FEATURED_CONTENT.map((content, idx) => (
                          <motion.div 
                            key={content.id} 
                            className="bg-gradient-to-br from-secondary/40 to-secondary/20 rounded-xl overflow-hidden cursor-pointer group"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ scale: 1.03, y: -5 }}
                          >
                            <div className="h-40 bg-cover bg-center relative" style={{ backgroundImage: `url(${content.cover})` }}>
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                              <div className="absolute bottom-2 left-2 flex gap-1">
                                {content.tags.map(tag => <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/50 text-white">#{tag}</span>)}
                              </div>
                            </div>
                            <div className="p-4">
                              <h4 className="font-bold text-sm line-clamp-1 group-hover:text-purple-400 transition-colors">{content.title}</h4>
                              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <img src={content.avatar} alt="" className="w-5 h-5 rounded-full" />
                                  <span>{content.author}</span>
                                </div>
                                <div className="flex gap-3">
                                  <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {content.likes}</span>
                                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {content.comments}</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-bold mb-4 text-lg flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-purple-400" /> 猜你喜欢 · 精选好物
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {PRODUCT_RECOMMENDATIONS.map((product, idx) => (
                          <motion.div 
                            key={product.id} 
                            className="bg-gradient-to-br from-secondary/40 to-secondary/20 rounded-xl p-4 flex gap-4 cursor-pointer"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ scale: 1.02, x: 5 }}
                          >
                            <img src={product.image} alt={product.name} className="w-20 h-20 rounded-xl object-cover" />
                            <div className="flex-1">
                              <h4 className="font-bold text-sm">{product.name}</h4>
                              <p className="text-xs text-muted-foreground">{product.brand}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-lg font-bold text-amber-400">¥{product.price}</span>
                                <span className="text-xs text-purple-400">{product.matchScore}% 匹配</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

            {/* 页面5: 3D兴趣地图 */}
            {activeSubPage === "map" && (
              <div className="space-y-6">
                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <Globe className="w-5 h-5 text-purple-400 animate-pulse" /> 全球兴趣热力分布图
                      </h3>
                      <p className="text-[11px] text-muted-foreground">3D可视化 · 基于热力图展示兴趣热点区域</p>
                    </div>
                    <motion.button
                      onClick={() => setMapFullscreen(!mapFullscreen)}
                      className="p-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {mapFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </motion.button>
                  </div>
                  <motion.div 
                    className={`transition-all duration-300 ${mapFullscreen ? 'fixed inset-0 z-50 p-4 bg-black/95' : ''}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <MapPreview />
                  </motion.div>
                </motion.div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { icon: Globe, label: "覆盖区域", value: "15+", change: "个主要城市", color: "blue" },
                    { icon: Users, label: "活跃用户", value: "156k", change: "+28% 增长", color: "emerald" },
                    { icon: TrendingUp, label: "平均热度", value: "86%", change: "+12% 本周", color: "orange" },
                    { icon: Compass, label: "兴趣流动", value: "24条", change: "实时路径", color: "purple" },
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx}
                      className="glass-panel rounded-xl p-4"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className={`flex items-center gap-2 text-${item.color}-400 mb-2`}>
                        <item.icon className="w-5 h-5" />
                        <span className="text-xs">{item.label}</span>
                      </div>
                      <motion.div 
                        className="text-2xl font-bold text-white"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
                      >
                        {item.value}
                      </motion.div>
                      <div className="text-xs text-muted-foreground">{item.change}</div>
                    </motion.div>
                  ))}
                </div>

                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h3 className="font-bold mb-4 text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-purple-400" /> 城市兴趣热度排行
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-purple-500/20">
                        <tr className="text-left text-muted-foreground">
                          <th className="pb-2">排名</th>
                          <th className="pb-2">城市</th>
                          <th className="pb-2">主导兴趣</th>
                          <th className="pb-2">热度指数</th>
                          <th className="pb-2">增长趋势</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { rank: 1, city: "北京", interest: "数码", heat: 96, growth: "+18%" },
                          { rank: 2, city: "上海", interest: "美妆", heat: 94, growth: "+22%" },
                          { rank: 3, city: "深圳", interest: "科技", heat: 93, growth: "+28%" },
                          { rank: 4, city: "广州", interest: "美食", heat: 91, growth: "+15%" },
                          { rank: 5, city: "成都", interest: "穿搭", heat: 88, growth: "+20%" },
                        ].map((item, idx) => (
                          <motion.tr 
                            key={item.city} 
                            className="border-b border-purple-500/10 hover:bg-purple-500/5 transition-colors"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                          >
                            <td className="py-3 font-bold text-purple-400">#{item.rank}</td>
                            <td className="py-3 font-medium">{item.city}</td>
                            <td className="py-3"><span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs">{item.interest}</span></td>
                            <td className="py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 bg-secondary/50 rounded-full overflow-hidden">
                                  <motion.div 
                                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${item.heat}%` }}
                                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                                  />
                                </div>
                                <span className="text-xs">{item.heat}%</span>
                              </div>
                            </td>
                            <td className="py-3 text-emerald-400">{item.growth}</td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>

                <motion.div 
                  className="glass-panel rounded-2xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h3 className="font-bold mb-3 text-sm flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-purple-400" /> 兴趣流动说明
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-muted-foreground">
                    {[
                      { color: "blue", desc: "蓝色点：数码/科技兴趣热点" },
                      { color: "pink", desc: "粉色点：美妆/时尚兴趣热点" },
                      { color: "orange", desc: "橙色点：美食/生活兴趣热点" },
                      { color: "purple", desc: "紫色线：城市间兴趣流动路径" },
                      { color: "green", desc: "绿色点：家居/生活兴趣热点" },
                      { color: "emerald", desc: "脉冲效果：实时兴趣活跃度" },
                    ].map((item, idx) => (
                      <motion.div 
                        key={idx}
                        className="flex items-start gap-2"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + idx * 0.05 }}
                      >
                        <div className={`w-3 h-3 rounded-full bg-${item.color}-500 mt-0.5 animate-pulse`} />
                        <span>{item.desc}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}
          </>
        )}

        {/* 完整算法架构展示 */}
        <motion.div 
          className="mt-10 glass-panel rounded-2xl p-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h3 className="font-bold mb-5 text-lg flex items-center gap-2">
            <GitBranch className="w-5 h-5 inline mr-2 text-purple-400 animate-pulse" />
            完整算法架构 · 端到端推荐链路
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-xs text-purple-400 ml-2"
            >
              (6层协同架构)
            </motion.span>
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <AlgorithmCard 
              icon={Eye}
              title="用户行为采集层"
              description="多源异构行为数据接入 · 曝光/点击/停留/滑动/分享 · 隐式反馈挖掘"
              color="indigo"
              index={0}
              metrics={[
                { label: "日活用户", value: "2.3k", change: "+18%" },
                { label: "行为事件", value: "15k", change: "+22%" }
              ]}
            />
            <AlgorithmCard 
              icon={Network}
              title="异构时序图构建"
              description="显式+隐式行为融合 · 时序建模 · 用户-物品二部图构建"
              color="blue"
              index={1}
              metrics={[
                { label: "图节点数", value: "156k" },
                { label: "边数量", value: "1.2M", change: "+32%" }
              ]}
            />
            <AlgorithmCard 
              icon={Users}
              title="LightGCN 协同过滤"
              description="高阶协同关系挖掘 · 图卷积网络 · 轻量化设计 · 高效召回"
              color="emerald"
              index={2}
              metrics={[
                { label: "召回准确率", value: "87%", change: "+12%" },
                { label: "推理延迟", value: "23ms" }
              ]}
            />
            <AlgorithmCard 
              icon={Brain}
              title="DIEN + AUGRU"
              description="深度兴趣演化网络 · 注意力门控GRU · 兴趣漂移建模"
              color="purple"
              index={3}
              metrics={[
                { label: "AUC", value: "0.74", change: "+26%" },
                { label: "兴趣演化", value: "30天" }
              ]}
            />
            <AlgorithmCard 
              icon={Target}
              title="MMoE 多目标优化"
              description="多门控专家网络 · CTR/CVR/多样性联合优化 · 帕累托最优"
              color="pink"
              index={4}
              metrics={[
                { label: "CTR提升", value: "+18%" },
                { label: "多样性", value: "42%", change: "+8%" }
              ]}
            />
            <AlgorithmCard 
              icon={Sparkles}
              title="SHAP 可解释推荐"
              description="特征归因分析 · 推荐理由生成 · 模型可解释性 · 透明化决策"
              color="amber"
              index={5}
              metrics={[
                { label: "特征维度", value: "8维" },
                { label: "解释覆盖率", value: "95%" }
              ]}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <LightGCNVisualization />
            <MMoEDiagram />
          </div>
          <AlgorithmTimeline />
          
          <motion.div 
            className="mt-6 pt-4 border-t border-purple-500/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex flex-wrap justify-center items-center gap-2 text-xs">
              {["用户行为", "时序图", "LightGCN", "DIEN", "MMoE", "SHAP", "推荐输出"].map((step, idx) => (
                <React.Fragment key={step}>
                  <motion.div 
                    className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                  >
                    {step}
                  </motion.div>
                  {idx < 6 && (
                    <motion.div 
                      className="text-purple-500/50"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      →
                    </motion.div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* 底部签名 */}
        <div className="text-center mt-8 pb-6">
          <p className="text-xs text-muted-foreground">IntU · 兴趣驱动的轻量内容社区与种草电商一体化平台</p>
          <p className="text-[10px] text-muted-foreground/60 mt-1 flex items-center justify-center gap-2">
            <span>DIEN</span>·<span>AUGRU</span>·<span>LightGCN</span>·<span>MMoE</span>·<span>SHAP</span>·<span>MAML</span>·<span>CLIP</span>
          </p>
        </div>
      </div>
    </div>
  );
}
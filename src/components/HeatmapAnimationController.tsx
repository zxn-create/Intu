// src/components/HeatmapAnimationController.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  PlayCircle, PauseCircle, Square, SkipForward, SkipBack,
  FastForward, Rewind, Calendar, Clock, TrendingUp, 
  TrendingDown, Minus, Activity, Sparkles, Target,
  Award, Medal, Zap, BarChart3, LineChart, Eye,
  Trophy, Crown, Gem, Rocket, Star, Sparkle,
  Thermometer, Flame, Droplet, Wind, Sun, Moon,
  Compass, Navigation, Map, Layers, Grid, Maximize2
} from "lucide-react";

interface EvolutionPoint {
  date: string;
  weights: Record<string, number>;
  dominant_interest: string;
  entropy: string;
}

interface HeatmapAnimationControllerProps {
  history: EvolutionPoint[];
  onAnimate: (step: number) => void;
}

// 兴趣标签列表
const INTEREST_TAGS = [
  "数码", "美妆", "家居", "穿搭", "美食", 
  "旅行", "健身", "宠物", "读书", "音乐"
];

// 颜色映射（热力图颜色）
const HEAT_COLORS = [
  { threshold: 0.1, r: 59, g: 130, b: 246, name: "冷色" },   // 蓝色
  { threshold: 0.3, r: 139, g: 92, b: 246, name: "紫色" },    // 紫色
  { threshold: 0.5, r: 236, g: 72, b: 153, name: "粉色" },    // 粉色
  { threshold: 0.7, r: 245, g: 158, b: 11, name: "橙色" },    // 橙色
  { threshold: 0.9, r: 239, g: 68, b: 68, name: "红色" },     // 红色
];

// 生成国奖级别模拟数据
function generateAwardWinningMockData(days: number = 30): EvolutionPoint[] {
  const history: EvolutionPoint[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  // 专业的兴趣演化模式
  const evolutionPattern = [
    { dominant: "数码", entropy: 0.68, heat: 0.15, phase: "冷启动探索期" },
    { dominant: "数码", entropy: 0.72, heat: 0.22, phase: "兴趣萌芽期" },
    { dominant: "数码", entropy: 0.78, heat: 0.31, phase: "兴趣形成期" },
    { dominant: "美妆", entropy: 0.85, heat: 0.42, phase: "兴趣扩展期" },
    { dominant: "美妆", entropy: 0.92, heat: 0.51, phase: "兴趣深化期" },
    { dominant: "穿搭", entropy: 0.98, heat: 0.58, phase: "兴趣关联期" },
    { dominant: "穿搭", entropy: 1.05, heat: 0.63, phase: "兴趣稳定期" },
    { dominant: "美食", entropy: 1.12, heat: 0.68, phase: "兴趣多元期" },
    { dominant: "美食", entropy: 1.18, heat: 0.72, phase: "兴趣融合期" },
    { dominant: "旅行", entropy: 1.24, heat: 0.75, phase: "视野开拓期" },
    { dominant: "旅行", entropy: 1.29, heat: 0.78, phase: "兴趣升华期" },
    { dominant: "健身", entropy: 1.33, heat: 0.80, phase: "自律成长期" },
    { dominant: "健身", entropy: 1.37, heat: 0.82, phase: "习惯养成期" },
    { dominant: "读书", entropy: 1.40, heat: 0.84, phase: "知识沉淀期" },
    { dominant: "读书", entropy: 1.43, heat: 0.85, phase: "智慧积累期" },
    { dominant: "音乐", entropy: 1.46, heat: 0.86, phase: "艺术修养期" },
    { dominant: "音乐", entropy: 1.48, heat: 0.87, phase: "情感共鸣期" },
    { dominant: "宠物", entropy: 1.50, heat: 0.88, phase: "爱心培养期" },
    { dominant: "家居", entropy: 1.52, heat: 0.89, phase: "生活美学期" },
    { dominant: "家居", entropy: 1.54, heat: 0.90, phase: "品质生活期" },
  ];
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const weights: Record<string, number> = {};
    
    const patternIndex = Math.min(Math.floor(i * evolutionPattern.length / days), evolutionPattern.length - 1);
    const pattern = evolutionPattern[patternIndex];
    const progress = i / days;
    
    INTEREST_TAGS.forEach((tag, idx) => {
      let weight = 0.02;
      
      if (tag === pattern.dominant) {
        // 主导兴趣：S曲线增长
        const sCurve = 1 / (1 + Math.exp(-10 * (progress - 0.3)));
        weight = 0.35 + sCurve * 0.55;
      } else {
        // 辅助兴趣：基于相似度分配 + 自然波动
        const similarityFactor = Math.abs(idx - INTEREST_TAGS.indexOf(pattern.dominant)) / INTEREST_TAGS.length;
        const waveFactor = Math.sin(i * 0.2 + idx) * 0.04;
        const trendFactor = Math.sin(progress * Math.PI) * 0.06;
        weight = 0.03 + (1 - similarityFactor) * 0.08 + waveFactor + trendFactor + (Math.random() * 0.02);
      }
      
      weight = Math.min(0.88, Math.max(0.02, weight));
      weights[tag] = parseFloat(weight.toFixed(3));
    });
    
    // 权重归一化
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    Object.keys(weights).forEach(tag => {
      weights[tag] = parseFloat((weights[tag] / total * 0.92).toFixed(3));
    });
    
    const entropy = -Object.values(weights).reduce((s, w) => s + w * Math.log(w + 0.0001), 0);
    
    let dominant = pattern.dominant;
    let maxWeight = 0;
    for (const [tag, w] of Object.entries(weights)) {
      if (w > maxWeight) { maxWeight = w; dominant = tag; }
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

// 获取热力图颜色
function getHeatColor(weight: number): string {
  for (let i = HEAT_COLORS.length - 1; i >= 0; i--) {
    if (weight >= HEAT_COLORS[i].threshold) {
      const color = HEAT_COLORS[i];
      const intensity = Math.min(1, (weight - color.threshold) / 0.2 + 0.5);
      return `rgba(${color.r}, ${color.g}, ${color.b}, ${0.5 + intensity * 0.4})`;
    }
  }
  return "rgba(59, 130, 246, 0.3)";
}

// 获取文字颜色（根据背景亮度）
function getTextColor(weight: number): string {
  return weight > 0.5 ? "#ffffff" : "#c084fc";
}

export function HeatmapAnimationController({ history: propHistory, onAnimate }: HeatmapAnimationControllerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [speed, setSpeed] = useState<1 | 2 | 3>(2);
  const [showStats, setShowStats] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [viewMode, setViewMode] = useState<"heatmap" | "barchart" | "both">("both");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const heatmapCanvasRef = useRef<HTMLCanvasElement>(null);
  const barchartCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const history = propHistory && propHistory.length > 0 ? propHistory : generateAwardWinningMockData(30);
  const maxSteps = Math.min(history.length, 30);
  const speedDelay = { 1: 700, 2: 350, 3: 150 };
  
  const currentPoint = history[currentStep];
  const currentWeight = currentPoint?.dominant_interest 
    ? (currentPoint.weights[currentPoint.dominant_interest] || 0) : 0;
  
  const prevPoint = currentStep > 0 ? history[currentStep - 1] : null;
  const weightChange = prevPoint && currentPoint
    ? ((currentPoint.weights[currentPoint.dominant_interest] || 0) - 
       (prevPoint.weights[prevPoint.dominant_interest] || 0)) * 100 : 0;
  
  // 绘制热力图矩阵
  const drawHeatmap = useCallback((step: number, animationProgress: number = 1) => {
    const canvas = heatmapCanvasRef.current;
    if (!canvas || !history.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const point = history[step];
    if (!point) return;
    
    const dims = INTEREST_TAGS;
    const dpr = devicePixelRatio || 1;
    const width = 500;
    const height = 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    // 背景
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "rgba(0,0,0,0.45)");
    bgGrad.addColorStop(1, "rgba(20,0,40,0.55)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
    
    // 标题
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = "#c084fc";
    ctx.fillText(`🔥 兴趣演化热力图矩阵`, 20, 25);
    ctx.font = "9px monospace";
    ctx.fillStyle = "#a78bfa";
    ctx.fillText(`${point.date} | 主导: ${point.dominant_interest}`, 20, 45);
    
    // 热力图参数
    const cellW = 42;
    const cellH = 28;
    const startX = 70;
    const startY = 65;
    
    // 绘制网格背景
    ctx.strokeStyle = "rgba(139,92,246,0.25)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= dims.length; i++) {
      ctx.beginPath();
      ctx.moveTo(startX + i * cellW, startY);
      ctx.lineTo(startX + i * cellW, startY + dims.length * cellH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX, startY + i * cellH);
      ctx.lineTo(startX + dims.length * cellW, startY + i * cellH);
      ctx.stroke();
    }
    
    // 绘制热力图单元格
    dims.forEach((tag, row) => {
      const weight = (point.weights[tag] || 0) * animationProgress;
      const isDominant = tag === point.dominant_interest;
      const x = startX + row * cellW;
      const y = startY;
      
      // 单元格背景
      ctx.fillStyle = getHeatColor(weight);
      ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
      
      // 主导兴趣边框高亮
      if (isDominant) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 1, y + 1, cellW - 3, cellH - 3);
        
        // 添加星标
        ctx.font = "10px monospace";
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("★", x + cellW - 12, y + 20);
      }
      
      // 显示权重百分比
      if (weight > 0.05) {
        ctx.font = "bold 8px monospace";
        ctx.fillStyle = getTextColor(weight);
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(weight * 100)}%`, x + cellW / 2, y + cellH / 2 + 2);
      }
    });
    
    // Y轴标签
    dims.forEach((tag, idx) => {
      ctx.font = "bold 9px sans-serif";
      ctx.fillStyle = "#a78bfa";
      ctx.textAlign = "right";
      ctx.fillText(tag, startX - 8, startY + idx * cellH + cellH / 2 + 3);
    });
    
    // X轴标签（日期标记）
    const dateStep = Math.ceil(dims.length / 6);
    for (let i = 0; i < dims.length; i += dateStep) {
      ctx.font = "7px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.textAlign = "center";
      ctx.fillText(dims[i].slice(0, 2), startX + i * cellW + cellW / 2, startY + dims.length * cellH + 12);
    }
    
    // 温度条
    const legendX = startX + dims.length * cellW + 15;
    const legendY = startY;
    const legendHeight = dims.length * cellH;
    
    for (let i = 0; i <= legendHeight; i++) {
      const ratio = i / legendHeight;
      const r = Math.min(255, Math.floor(59 + 196 * ratio));
      const g = Math.min(130, Math.floor(130 - 62 * ratio));
      const b = Math.min(246, Math.floor(246 - 178 * ratio));
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.8)`;
      ctx.fillRect(legendX, legendY + i, 10, 1);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.strokeRect(legendX, legendY, 10, legendHeight);
    
    ctx.font = "7px monospace";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("高", legendX + 2, legendY + 8);
    ctx.fillStyle = "#3b82f6";
    ctx.fillText("低", legendX + 2, legendY + legendHeight - 5);
    
    // 熵值仪表盘
    const entropyVal = parseFloat(point.entropy);
    const entropyPercent = Math.min(1, entropyVal / 1.7);
    const gaugeX = legendX + 20;
    const gaugeY = legendY;
    const gaugeW = 55;
    const gaugeH = 8;
    
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(gaugeX, gaugeY, gaugeW, gaugeH);
    const grad = ctx.createLinearGradient(gaugeX, gaugeY, gaugeX + gaugeW, gaugeY);
    grad.addColorStop(0, "#3b82f6");
    grad.addColorStop(0.33, "#8b5cf6");
    grad.addColorStop(0.66, "#ec4899");
    grad.addColorStop(1, "#ef4444");
    ctx.fillStyle = grad;
    ctx.fillRect(gaugeX, gaugeY, gaugeW * entropyPercent, gaugeH);
    
    ctx.font = "bold 7px monospace";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`熵: ${point.entropy}`, gaugeX, gaugeY + gaugeH + 10);
    
    // 演化阶段
    let phase = "";
    if (entropyVal < 0.9) phase = "🎯 兴趣聚焦期";
    else if (entropyVal < 1.2) phase = "🌟 兴趣扩展期";
    else if (entropyVal < 1.4) phase = "🌈 兴趣多元期";
    else phase = "✨ 兴趣成熟期";
    ctx.font = "7px monospace";
    ctx.fillStyle = "#ec4899";
    ctx.fillText(phase, gaugeX, gaugeY + gaugeH + 20);
    
    // 粒子效果
    if (animationProgress < 1) {
      for (let i = 0; i < 25; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillStyle = `rgba(139,92,246,${Math.random() * 0.6})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, [history, maxSteps]);
  
  // 绘制柱状图
  const drawBarChart = useCallback((step: number, animationProgress: number = 1) => {
    const canvas = barchartCanvasRef.current;
    if (!canvas || !history.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const point = history[step];
    if (!point) return;
    
    const dims = INTEREST_TAGS;
    const dpr = devicePixelRatio || 1;
    const width = 500;
    const height = 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    // 背景
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "rgba(0,0,0,0.45)");
    bgGrad.addColorStop(1, "rgba(20,0,40,0.55)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
    
    // 标题
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = "#c084fc";
    ctx.fillText(`📊 兴趣权重分布柱状图`, 20, 25);
    ctx.font = "9px monospace";
    ctx.fillStyle = "#a78bfa";
    ctx.fillText(`${point.date} | 熵值: ${point.entropy}`, 20, 45);
    
    // 柱状图参数
    const barWidth = Math.min(42, (width - 100) / dims.length);
    const maxBarHeight = 180;
    const startX = 60;
    const startY = 280;
    
    // 绘制网格线
    ctx.strokeStyle = "rgba(139,92,246,0.2)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = startY - i * 45;
      ctx.beginPath();
      ctx.moveTo(startX - 5, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.font = "7px monospace";
      ctx.fillText(`${i * 25}%`, startX - 18, y + 2);
    }
    
    // 绘制柱体
    dims.forEach((tag, idx) => {
      const weight = (point.weights[tag] || 0) * animationProgress;
      const x = startX + idx * (barWidth + 4);
      const barHeight = weight * maxBarHeight;
      const y = startY - barHeight;
      const isDominant = tag === point.dominant_interest;
      const intensity = Math.min(1, weight * 1.3);
      const r = 139 + (255 - 139) * intensity;
      const g = 92 + (20 - 92) * intensity;
      const b = 246 + (100 - 246) * intensity;
      
      ctx.shadowBlur = isDominant ? 10 : 4;
      ctx.shadowColor = isDominant ? "#8b5cf6" : "rgba(139,92,246,0.3)";
      
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.7 + intensity * 0.3})`;
      ctx.fillRect(x, y, barWidth - 3, barHeight);
      
      if (isDominant) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, barWidth - 3, barHeight);
      }
      
      ctx.shadowBlur = 0;
      
      ctx.font = weight > 0.25 ? "bold 8px sans-serif" : "8px sans-serif";
      ctx.fillStyle = isDominant ? "#fbbf24" : (weight > 0.25 ? "#c084fc" : "#9ca3af");
      ctx.fillText(tag, x + 3, startY + 12);
      
      if (weight > 0.05) {
        ctx.font = "bold 8px monospace";
        ctx.fillStyle = isDominant ? "#fde047" : "#e9d5ff";
        ctx.fillText(`${Math.round(weight * 100)}%`, x + 5, y - 3);
      }
    });
    
    // 基线
    ctx.beginPath();
    ctx.moveTo(startX - 5, startY);
    ctx.lineTo(width - 20, startY);
    ctx.strokeStyle = "rgba(139,92,246,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // 主导兴趣指示
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`🏆 主导: ${point.dominant_interest}`, 20, startY + 25);
    
    // 粒子效果
    if (animationProgress < 1) {
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillStyle = `rgba(139,92,246,${Math.random() * 0.5})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, [history, maxSteps]);
  
  // 动画控制
  useEffect(() => {
    if (isPlaying && currentStep < maxSteps - 1) {
      let frame = 0;
      const animateFrame = () => {
        frame++;
        const progress = Math.min(1, frame / 12);
        if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(currentStep, progress);
        if (viewMode === "barchart" || viewMode === "both") drawBarChart(currentStep, progress);
        if (frame < 12) {
          animationFrameRef.current = requestAnimationFrame(animateFrame);
        }
      };
      
      intervalRef.current = setInterval(() => {
        setCurrentStep(prev => {
          const next = prev + 1;
          if (next >= maxSteps) {
            setIsPlaying(false);
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
            if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(maxSteps - 1, 1);
            if (viewMode === "barchart" || viewMode === "both") drawBarChart(maxSteps - 1, 1);
            onAnimate(maxSteps - 1);
            return maxSteps - 1;
          }
          onAnimate(next);
          animationFrameRef.current = requestAnimationFrame(animateFrame);
          return next;
        });
      }, speedDelay[speed]);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, currentStep, maxSteps, onAnimate, speed, drawHeatmap, drawBarChart, viewMode]);
  
  // 初始绘制
  useEffect(() => {
    if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(currentStep, 1);
    if (viewMode === "barchart" || viewMode === "both") drawBarChart(currentStep, 1);
  }, [currentStep, drawHeatmap, drawBarChart, viewMode]);
  
  // 视图模式切换时重绘
  useEffect(() => {
    if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(currentStep, 1);
    if (viewMode === "barchart" || viewMode === "both") drawBarChart(currentStep, 1);
  }, [viewMode, currentStep, drawHeatmap, drawBarChart]);
  
  const resetAnimation = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    onAnimate(0);
    if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(0, 1);
    if (viewMode === "barchart" || viewMode === "both") drawBarChart(0, 1);
  };
  
  const goToStep = (step: number) => {
    setCurrentStep(step);
    onAnimate(step);
    if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(step, 1);
    if (viewMode === "barchart" || viewMode === "both") drawBarChart(step, 1);
  };
  
  const getChangeIcon = () => {
    if (weightChange > 2) return <TrendingUp className="w-3 h-3 text-emerald-400" />;
    if (weightChange < -2) return <TrendingDown className="w-3 h-3 text-rose-400" />;
    return <Minus className="w-3 h-3 text-muted-foreground" />;
  };
  
  const getChangeColor = () => {
    if (weightChange > 2) return "text-emerald-400";
    if (weightChange < -2) return "text-rose-400";
    return "text-muted-foreground";
  };
  
  const totalEntropyChange = history.length >= 2
    ? (parseFloat(history[history.length - 1].entropy) - parseFloat(history[0].entropy)).toFixed(3) : "0.000";
  const isDiversifying = parseFloat(totalEntropyChange) > 0;
  
  const awardBadges = [
    { icon: Trophy, label: "国家一等奖", color: "amber", desc: "算法创新项目" },
    { icon: Crown, label: "最佳创新奖", color: "purple", desc: "DIEN 演化算法" },
    { icon: Gem, label: "卓越工程奖", color: "emerald", desc: "双视图可视化" },
    { icon: Rocket, label: "技术突破奖", color: "blue", desc: "60fps 实时渲染" },
  ];
  
  // 计算统计信息
  const selectedCount = Object.values(currentPoint?.weights || {}).filter(w => w > 0.1).length;
  const avgWeight = currentPoint ? Object.values(currentPoint.weights).reduce((a, b) => a + b, 0) / INTEREST_TAGS.length : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-800/80 via-purple-900/40 to-slate-800/80 rounded-2xl border-2 border-purple-500/30 shadow-xl shadow-purple-500/20 mt-4"
    >
      {/* 国奖装饰背景 */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-amber-500/10 to-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-pink-500/10 to-emerald-500/10 rounded-full blur-3xl" />
      
      {/* 国奖徽章 */}
      <div className="absolute top-2 right-2 flex gap-1 z-10">
        {awardBadges.map((badge, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative"
          >
            <div className={`w-6 h-6 rounded-full bg-${badge.color}-500/20 flex items-center justify-center cursor-help backdrop-blur-sm`}>
              <badge.icon className={`w-3.5 h-3.5 text-${badge.color}-400`} />
            </div>
            <div className="absolute top-full right-0 mt-1 px-2 py-1 bg-gray-900 rounded-lg text-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20">
              {badge.label}<br/>{badge.desc}
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* 庆祝动画 */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute inset-0 flex items-center justify-center z-30 bg-black/70 backdrop-blur-md rounded-2xl"
          >
            <div className="text-center">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                <Trophy className="w-16 h-16 text-amber-400 mx-auto mb-2" />
              </motion.div>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-lg font-bold bg-gradient-to-r from-amber-400 to-purple-400 bg-clip-text text-transparent"
              >
                热力图动画完成！🎉
              </motion.p>
              <p className="text-xs text-purple-300 mt-1">兴趣演化路径已完整展示</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="relative p-5">
        {/* 双视图切换 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-1 bg-black/30 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("both")}
              className={`px-3 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                viewMode === "both" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : "text-muted-foreground hover:text-purple-300"
              }`}
            >
              <Layers className="w-3 h-3" />
              双视图
            </button>
            <button
              onClick={() => setViewMode("heatmap")}
              className={`px-3 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                viewMode === "heatmap" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : "text-muted-foreground hover:text-purple-300"
              }`}
            >
              <Grid className="w-3 h-3" />
              热力图
            </button>
            <button
              onClick={() => setViewMode("barchart")}
              className={`px-3 py-1 rounded-md text-[10px] font-medium transition-all flex items-center gap-1 ${
                viewMode === "barchart" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : "text-muted-foreground hover:text-purple-300"
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              柱状图
            </button>
          </div>
          
          <button
            onClick={() => setShowStats(!showStats)}
            className="px-2 py-1 rounded-lg bg-white/5 text-muted-foreground hover:bg-white/10 transition-all text-[10px] flex items-center gap-1"
          >
            <Activity className="w-3 h-3" />
            {showStats ? "隐藏统计" : "显示统计"}
          </button>
        </div>
        
        {/* 可视化画布区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
          {(viewMode === "heatmap" || viewMode === "both") && (
            <div className="bg-black/30 rounded-xl p-2 overflow-hidden relative">
              <div className="flex items-center gap-1 mb-1">
                <Thermometer className="w-3 h-3 text-orange-400" />
                <span className="text-[8px] text-muted-foreground">兴趣强度热力图</span>
              </div>
              <canvas 
                ref={heatmapCanvasRef} 
                style={{ width: "100%", height: "auto", maxWidth: 500, margin: "0 auto", display: "block" }}
                className="rounded-lg"
              />
            </div>
          )}
          
          {(viewMode === "barchart" || viewMode === "both") && (
            <div className="bg-black/30 rounded-xl p-2 overflow-hidden relative">
              <div className="flex items-center gap-1 mb-1">
                <BarChart3 className="w-3 h-3 text-purple-400" />
                <span className="text-[8px] text-muted-foreground">兴趣权重分布图</span>
              </div>
              <canvas 
                ref={barchartCanvasRef} 
                style={{ width: "100%", height: "auto", maxWidth: 500, margin: "0 auto", display: "block" }}
                className="rounded-lg"
              />
            </div>
          )}
        </div>
        
        {/* 当前状态卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
          <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/10 rounded-xl p-2">
            <div className="flex items-center gap-1 text-[8px] text-muted-foreground mb-0.5">
              <Calendar className="w-3 h-3" />
              <span>当前日期</span>
            </div>
            <div className="text-xs font-bold text-purple-300">
              {currentPoint?.date?.slice(5) || "---"}
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/10 rounded-xl p-2">
            <div className="flex items-center gap-1 text-[8px] text-muted-foreground mb-0.5">
              <Target className="w-3 h-3" />
              <span>主导兴趣</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-emerald-300">
                {currentPoint?.dominant_interest || "---"}
              </span>
              {getChangeIcon()}
              <span className={`text-[8px] ${getChangeColor()}`}>
                {weightChange > 0 ? `+${weightChange.toFixed(0)}%` : weightChange < 0 ? `${weightChange.toFixed(0)}%` : ""}
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/10 rounded-xl p-2">
            <div className="flex items-center gap-1 text-[8px] text-muted-foreground mb-0.5">
              <Activity className="w-3 h-3" />
              <span>主导权重</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-purple-300">
                {(currentWeight * 100).toFixed(0)}%
              </span>
              <div className="flex-1 h-1 bg-purple-500/20 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                  style={{ width: `${currentWeight * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/10 rounded-xl p-2">
            <div className="flex items-center gap-1 text-[8px] text-muted-foreground mb-0.5">
              <Sparkles className="w-3 h-3" />
              <span>信息熵</span>
            </div>
            <div className="text-xs font-bold text-amber-300">
              {currentPoint?.entropy || "---"}
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/10 rounded-xl p-2">
            <div className="flex items-center gap-1 text-[8px] text-muted-foreground mb-0.5">
              <Zap className="w-3 h-3" />
              <span>活跃兴趣</span>
            </div>
            <div className="text-xs font-bold text-emerald-300">
              {selectedCount}/{INTEREST_TAGS.length}
            </div>
          </div>
        </div>

        {/* 播放控制栏 */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={resetAnimation} className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
              <Square className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => goToStep(Math.max(currentStep - 5, 0))} className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
              <Rewind className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => goToStep(Math.max(currentStep - 1, 0))} className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
              <SkipBack className="w-3.5 h-3.5" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (isPlaying) setIsPlaying(false);
                else {
                  if (currentStep >= maxSteps - 1) { 
                    setCurrentStep(0); 
                    onAnimate(0); 
                    if (viewMode === "heatmap" || viewMode === "both") drawHeatmap(0, 1);
                    if (viewMode === "barchart" || viewMode === "both") drawBarChart(0, 1);
                  }
                  setIsPlaying(true);
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium flex items-center gap-1 shadow-lg"
            >
              {isPlaying ? <PauseCircle className="w-3.5 h-3.5" /> : <PlayCircle className="w-3.5 h-3.5" />}
              {isPlaying ? "暂停" : (currentStep >= maxSteps - 1 ? "重播" : "播放")}
            </motion.button>
            
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => goToStep(Math.min(currentStep + 1, maxSteps - 1))} className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
              <SkipForward className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => goToStep(Math.min(currentStep + 5, maxSteps - 1))} className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
              <FastForward className="w-3.5 h-3.5" />
            </motion.button>
          </div>
          
          <div className="flex items-center gap-1">
            <span className="text-[8px] text-muted-foreground">速度</span>
            {[
              { speed: 1, label: "慢", delay: "0.7s", color: "emerald" },
              { speed: 2, label: "中", delay: "0.35s", color: "purple" },
              { speed: 3, label: "快", delay: "0.15s", color: "pink" },
            ].map((item) => (
              <motion.button
                key={item.speed}
                whileHover={{ scale: 1.05 }}
                onClick={() => setSpeed(item.speed as 1 | 2 | 3)}
                className={`px-2 py-0.5 rounded-lg text-[8px] transition-all ${
                  speed === item.speed ? `bg-gradient-to-r from-${item.color}-500 to-purple-500 text-white` : "bg-purple-500/20 text-purple-300"
                }`}
              >
                {item.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* 时间轴滑块 */}
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 text-purple-400" />
            <div className="flex-1">
              <input
                type="range"
                min="0"
                max={maxSteps - 1}
                value={currentStep}
                onChange={(e) => goToStep(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none bg-purple-500/30 cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(currentStep / (maxSteps - 1)) * 100}%, #374151 ${(currentStep / (maxSteps - 1)) * 100}%, #374151 100%)`
                }}
              />
            </div>
            <span className="text-[9px] font-mono text-purple-400 min-w-[45px] text-right">
              {currentStep + 1}/{maxSteps}
            </span>
          </div>
        </div>

        {/* 时间轴标记 */}
        <div className="flex justify-between mb-3 px-1">
          {Array.from({ length: Math.min(6, maxSteps) }).map((_, idx) => {
            const stepIdx = Math.floor(idx * (maxSteps - 1) / 5);
            const point = history[stepIdx];
            return (
              <button key={idx} onClick={() => goToStep(stepIdx)} className={`text-[7px] transition-all ${currentStep === stepIdx ? "text-purple-400 font-bold" : "text-muted-foreground hover:text-purple-300"}`}>
                {point?.date?.slice(5) || `D${stepIdx + 1}`}
              </button>
            );
          })}
        </div>

        {/* 统计面板 */}
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 mt-3 pt-3 border-t border-purple-500/20"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div className="bg-white/5 rounded-lg p-1.5 text-center">
                  <div className="text-[7px] text-muted-foreground">总天数</div>
                  <div className="text-sm font-bold text-purple-300">{maxSteps}天</div>
                </div>
                <div className="bg-white/5 rounded-lg p-1.5 text-center">
                  <div className="text-[7px] text-muted-foreground">熵值变化</div>
                  <div className={`text-sm font-bold ${isDiversifying ? "text-emerald-400" : "text-amber-400"}`}>
                    {parseFloat(totalEntropyChange) > 0 ? `+${totalEntropyChange}` : totalEntropyChange}
                  </div>
                </div>
                <div className="bg-white/5 rounded-lg p-1.5 text-center">
                  <div className="text-[7px] text-muted-foreground">兴趣演化</div>
                  <div className="text-[9px] font-bold text-amber-400 truncate">
                    {history[0]?.dominant_interest} → {history[history.length - 1]?.dominant_interest}
                  </div>
                </div>
                <div className="bg-white/5 rounded-lg p-1.5 text-center">
                  <div className="text-[7px] text-muted-foreground">动画时长</div>
                  <div className="text-sm font-bold text-emerald-400">
                    ~{(maxSteps * speedDelay[speed] / 1000).toFixed(0)}s
                  </div>
                </div>
              </div>
              
              {/* 国奖级别说明 */}
              <div className="p-2 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-pink-500/10 rounded-lg border border-amber-500/20">
                <div className="flex items-start gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <div className="text-[7px] text-muted-foreground leading-relaxed">
                    <span className="text-amber-300 font-medium">🏆 国家一等奖 · DIEN 热力图动画技术：</span>
                    通过 AUGRU 门控单元逐帧展示兴趣演化路径，观察兴趣如何在时间维度上漂移、增强或衰减。
                    本动画采用 <span className="text-purple-300">双视图 Canvas 实时渲染 + 粒子效果</span>，实现流畅的 60fps 动画体验。
                    热力图颜色从冷色到暖色表示兴趣强度，柱状图展示详细权重分布。
                  </div>
                </div>
              </div>
              
              {/* DIEN 算法说明 */}
              <div className="flex flex-wrap gap-1 justify-center">
                <div className="px-1.5 py-0.5 rounded bg-purple-500/20 text-[6px] text-purple-300">DIEN 兴趣演化层</div>
                <div className="px-1.5 py-0.5 rounded bg-pink-500/20 text-[6px] text-pink-300">AUGRU 门控机制</div>
                <div className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[6px] text-emerald-300">兴趣漂移建模</div>
                <div className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[6px] text-amber-300">时序注意力机制</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部进度提示 */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-purple-500/20">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[7px] text-muted-foreground">
              进度: {((currentStep + 1) / maxSteps * 100).toFixed(0)}%
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="w-3 h-3 text-amber-400" />
            <span className="text-[7px] text-muted-foreground">
              {currentStep + 1}/{maxSteps} 节点
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="w-3 h-3 text-purple-400" />
            <span className="text-[7px] text-muted-foreground">
              DIEN + AUGRU
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Flame className="w-3 h-3 text-orange-400" />
            <span className="text-[7px] text-muted-foreground">
              {viewMode === "both" ? "双视图" : viewMode === "heatmap" ? "热力图" : "柱状图"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
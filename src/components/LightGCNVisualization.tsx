// src/components/LightGCNVisualization.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, ArrowRight, Network, GitBranch, User, 
  Heart, Star, TrendingUp, Zap, Target, Eye,
  Award, Medal, Sparkles, Brain, Activity,
  UserPlus, Users as UsersIcon, Share2, Link,
  Play, Pause, RefreshCw, Maximize2, Minimize2,
  Volume2, VolumeX, Layers, Grid, Hash, BarChart3,
  LineChart, PieChart, Radar, Globe2, Plane, Train,
  Car, Bike as BikeIcon, Phone, Laptop, Watch, Headphones,
  Code, Database, Server, Cloud, Cpu, HardDrive,
  CheckCircle2, AlertCircle, Info, X, Settings,
  Clock, Calendar, Trophy, Crown, Gem, Rocket,
  Flame, Droplet, Wind, Sun, Moon, Compass, Navigation, Map,
  Thermometer, Lightbulb, BookOpen, Coffee, Home, Music, Palette,
  Loader2  // ✅ 修复：添加 Loader2 导入
} from "lucide-react";

interface PropagationPath {
  id: number;
  users: string[];
  content: string;
  product: string;
  strength: number;
  similarity: number;
  tags: string[];
  likes: number;
  gcnLayers: number[];
  embedding?: number[];
}

// ==================== 3D 粒子系统 ====================
function ParticleSystem3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    let particles: Array<{
      x: number; y: number; z: number;
      vx: number; vy: number; vz: number;
      color: string; size: number;
      pulse: number; pulseSpeed: number;
      trail: { x: number; y: number }[];
    }> = [];
    
    const colors = ["#8b5cf6", "#ec4899", "#06b6d4", "#10b981", "#f59e0b", "#a855f7", "#3b82f6"];
    
    for (let i = 0; i < 300; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 1000,
        y: (Math.random() - 0.5) * 800,
        z: Math.random() * 800,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        vz: (Math.random() - 0.5) * 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 3 + 1,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        trail: []
      });
    }
    
    let animationId: number;
    let time = 0;
    
    const handleMouseMove = (e: MouseEvent) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.016;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // 鼠标影响
      const mouseInfluenceX = (mouseX - centerX) / 500;
      const mouseInfluenceY = (mouseY - centerY) / 500;
      
      particles.forEach(p => {
        p.x += p.vx + mouseInfluenceX * 0.3;
        p.y += p.vy + mouseInfluenceY * 0.3;
        p.z += p.vz;
        p.pulse += p.pulseSpeed;
        
        // 边界反弹
        if (Math.abs(p.x) > 700) p.vx *= -1;
        if (Math.abs(p.y) > 600) p.vy *= -1;
        if (p.z > 800 || p.z < 0) p.vz *= -1;
        
        // 轨迹
        p.trail.unshift({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.pop();
        
        const perspective = 600 / (600 + p.z);
        const x = centerX + p.x * perspective;
        const y = centerY + p.y * perspective;
        const size = p.size * perspective * (0.7 + Math.sin(p.pulse) * 0.3);
        const alpha = Math.min(0.7, (1 - p.z / 800) * 0.6);
        
        if (x > 0 && x < canvas.width && y > 0 && y < canvas.height) {
          // 绘制轨迹
          for (let i = 0; i < p.trail.length; i++) {
            const trailX = centerX + p.trail[i].x * perspective;
            const trailY = centerY + p.trail[i].y * perspective;
            ctx.beginPath();
            ctx.arc(trailX, trailY, size * (1 - i / 5), 0, Math.PI * 2);
            ctx.fillStyle = `${p.color}${Math.floor(40 * (1 - i / 5)).toString(16)}`;
            ctx.fill();
          }
          
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.fill();
          
          // 内点高亮
          ctx.beginPath();
          ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.fill();
        }
      });
      
      ctx.shadowBlur = 0;
      animationId = requestAnimationFrame(animate);
    };
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    animate();
    
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}

// ==================== 光晕效果 ====================
function GlowEffect({ active, intensity = 0.5 }: { active: boolean; intensity?: number }) {
  if (!active) return null;
  
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none rounded-2xl overflow-hidden"
      animate={{
        boxShadow: [
          `0 0 0px rgba(139, 92, 246, 0)`,
          `0 0 ${30 * intensity}px rgba(139, 92, 246, ${0.3 * intensity})`,
          `0 0 ${60 * intensity}px rgba(139, 92, 246, ${0.2 * intensity})`,
          `0 0 ${30 * intensity}px rgba(139, 92, 246, ${0.3 * intensity})`,
          `0 0 0px rgba(139, 92, 246, 0)`
        ]
      }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  );
}

// ==================== 脉冲波纹组件 ====================
function PulseRipple({ x, y, active }: { x: number; y: number; active: boolean }) {
  const [ripples, setRipples] = useState<number[]>([]);
  
  useEffect(() => {
    if (active) {
      setRipples([0]);
      const interval = setInterval(() => {
        setRipples(prev => [...prev, 0].slice(-3));
      }, 400);
      return () => clearInterval(interval);
    }
  }, [active]);
  
  if (!active) return null;
  
  return (
    <div className="absolute pointer-events-none" style={{ left: x - 50, top: y - 50 }}>
      {ripples.map((r, i) => (
        <motion.div
          key={i}
          className="absolute w-24 h-24 rounded-full border-2 border-purple-400"
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 1.5 }}
        />
      ))}
    </div>
  );
}

// ===================== 主组件 =====================
export function LightGCNVisualization() {
  const [activePath, setActivePath] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showGraph, setShowGraph] = useState(true);
  const [animationStep, setAnimationStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentLayer, setCurrentLayer] = useState(0);
  const [completedLayers, setCompletedLayers] = useState<number[]>([]);
  const [fullscreen, setFullscreen] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [pulsePosition, setPulsePosition] = useState<{ x: number; y: number } | null>(null);
  const [embeddingProgress, setEmbeddingProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const embeddingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // 协同路径数据
  const paths: PropagationPath[] = [
    { 
      id: 1,
      users: ["你", "用户B"], 
      content: "iPhone 15 Pro 深度测评", 
      product: "iPhone 15 Pro", 
      strength: 0.92, 
      similarity: 92,
      tags: ["数码", "测评"],
      likes: 1234,
      gcnLayers: [0.45, 0.72, 0.92],
      embedding: [0.3, 0.5, 0.7, 0.9, 0.85, 0.75]
    },
    { 
      id: 2,
      users: ["你", "用户C"], 
      content: "秋冬美妆新品合集", 
      product: "雅诗兰黛小棕瓶", 
      strength: 0.87, 
      similarity: 87,
      tags: ["美妆", "护肤"],
      likes: 2345,
      gcnLayers: [0.38, 0.65, 0.87],
      embedding: [0.25, 0.45, 0.68, 0.85, 0.82, 0.72]
    },
    { 
      id: 3,
      users: ["你", "用户D", "用户E"], 
      content: "日系穿搭指南", 
      product: "Nike Air Max", 
      strength: 0.78, 
      similarity: 78,
      tags: ["穿搭", "时尚"],
      likes: 1543,
      gcnLayers: [0.32, 0.58, 0.78],
      embedding: [0.2, 0.38, 0.55, 0.72, 0.78, 0.68]
    },
    { 
      id: 4,
      users: ["你", "用户F"], 
      content: "青海湖自驾攻略", 
      product: "旅行箱包", 
      strength: 0.71, 
      similarity: 71,
      tags: ["旅行", "攻略"],
      likes: 2341,
      gcnLayers: [0.28, 0.52, 0.71],
      embedding: [0.18, 0.35, 0.52, 0.68, 0.71, 0.62]
    },
  ];
  
  // 绘制 LightGCN 图结构
  useEffect(() => {
    if (!showGraph) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = devicePixelRatio || 1;
    const width = 750;
    const height = 450;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    // 节点位置
    const nodes = [
      { x: 80, y: 220, name: "你", type: "current", color: "#8b5cf6", radius: 26 },
      { x: 210, y: 110, name: "内容A", type: "content", color: "#10b981", radius: 20 },
      { x: 210, y: 220, name: "内容B", type: "content", color: "#10b981", radius: 20 },
      { x: 210, y: 330, name: "内容C", type: "content", color: "#10b981", radius: 20 },
      { x: 350, y: 60, name: "商品A", type: "product", color: "#f59e0b", radius: 20 },
      { x: 350, y: 150, name: "商品B", type: "product", color: "#f59e0b", radius: 20 },
      { x: 350, y: 240, name: "商品C", type: "product", color: "#f59e0b", radius: 20 },
      { x: 350, y: 330, name: "商品D", type: "product", color: "#f59e0b", radius: 20 },
      { x: 500, y: 100, name: "用户B", type: "user", color: "#ec4899", radius: 20 },
      { x: 500, y: 210, name: "用户C", type: "user", color: "#ec4899", radius: 20 },
      { x: 500, y: 320, name: "用户D", type: "user", color: "#ec4899", radius: 20 },
      { x: 630, y: 210, name: "新内容", type: "new", color: "#a855f7", radius: 24 },
    ];
    
    // 边定义
    const edges = [
      { from: 0, to: 1, weight: 0.85 }, { from: 0, to: 2, weight: 0.72 }, { from: 0, to: 3, weight: 0.68 },
      { from: 1, to: 4, weight: 0.91 }, { from: 1, to: 5, weight: 0.78 },
      { from: 2, to: 5, weight: 0.82 }, { from: 2, to: 6, weight: 0.75 },
      { from: 3, to: 6, weight: 0.79 }, { from: 3, to: 7, weight: 0.71 },
      { from: 4, to: 8, weight: 0.88 }, { from: 5, to: 8, weight: 0.85 }, { from: 5, to: 9, weight: 0.76 },
      { from: 6, to: 9, weight: 0.81 }, { from: 6, to: 10, weight: 0.73 },
      { from: 7, to: 10, weight: 0.77 },
      { from: 8, to: 11, weight: 0.92 }, { from: 9, to: 11, weight: 0.87 }, { from: 10, to: 11, weight: 0.79 },
    ];
    
    // 绘制背景网格
    ctx.strokeStyle = "rgba(139, 92, 246, 0.08)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 40);
      ctx.lineTo(width, i * 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i * 70, 0);
      ctx.lineTo(i * 70, height);
      ctx.stroke();
    }
    
    // 绘制连接线
    edges.forEach((edge, idx) => {
      const from = nodes[edge.from];
      const to = nodes[edge.to];
      const isAnimating = idx === animationStep % edges.length;
      const alpha = isAnimating ? 0.9 : 0.3 + edge.weight * 0.3;
      
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      
      const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
      gradient.addColorStop(0, from.color);
      gradient.addColorStop(1, to.color);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = isAnimating ? 3.5 : 1.5;
      ctx.stroke();
      
      // 流动粒子
      if (isAnimating && isPlaying) {
        const flowProgress = (Date.now() % 1800) / 1800;
        const fx = from.x + (to.x - from.x) * flowProgress;
        const fy = from.y + (to.y - from.y) * flowProgress;
        
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#c084fc";
        ctx.fill();
        
        // 设置脉冲位置
        if (flowProgress > 0.95 && idx === animationStep % edges.length) {
          setPulsePosition({ x: fx, y: fy });
          setTimeout(() => setPulsePosition(null), 100);
        }
      }
    });
    
    // 绘制节点
    nodes.forEach((node, idx) => {
      const isActive = selectedNode === node.name;
      const isHighlighted = activePath !== null && (
        node.name === "你" || 
        (paths[activePath]?.users.includes(node.name)) ||
        node.name === paths[activePath]?.content ||
        node.name === paths[activePath]?.product
      );
      
      ctx.save();
      
      if (isActive || isHighlighted) {
        ctx.shadowBlur = 25;
        ctx.shadowColor = node.color;
      }
      
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      
      let fillColor = `${node.color}20`;
      if (isActive) fillColor = node.color;
      else if (isHighlighted) fillColor = `${node.color}50`;
      ctx.fillStyle = fillColor;
      ctx.fill();
      
      ctx.strokeStyle = node.color;
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.stroke();
      
      // 内圈光晕
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = `${node.color}40`;
      ctx.fill();
      
      ctx.font = `bold ${node.type === "current" ? 13 : 11}px Inter`;
      ctx.fillStyle = isActive ? "white" : node.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.name, node.x, node.y);
      
      ctx.restore();
    });
    
    // 区域标签
    const regions = [
      { x: 30, y: 50, label: "👤 用户层", color: "#8b5cf6" },
      { x: 180, y: 40, label: "📝 内容层", color: "#10b981" },
      { x: 320, y: 30, label: "🛍️ 商品层", color: "#f59e0b" },
      { x: 470, y: 50, label: "👥 相似用户层", color: "#ec4899" },
      { x: 610, y: 50, label: "✨ 推荐层", color: "#a855f7" },
    ];
    
    regions.forEach(region => {
      ctx.font = "bold 10px Inter";
      ctx.fillStyle = region.color;
      ctx.fillText(region.label, region.x, region.y);
    });
    
    // 标题
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.fillText("🔗 LightGCN 图卷积网络结构", width / 2 - 120, 28);
    
    // 图例
    const legendY = height - 20;
    const legendItems = [
      { color: "#8b5cf6", label: "当前用户" },
      { color: "#10b981", label: "内容节点" },
      { color: "#f59e0b", label: "商品节点" },
      { color: "#ec4899", label: "相似用户" },
      { color: "#a855f7", label: "推荐结果" },
    ];
    
    legendItems.forEach((item, idx) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(30 + idx * 110, legendY - 8, 8, 8);
      ctx.font = "8px sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillText(item.label, 42 + idx * 110, legendY - 1);
    });
    
  }, [showGraph, animationStep, selectedNode, activePath, isPlaying]);
  
  // 动画循环
  useEffect(() => {
    if (!isPlaying) return;
    
    animationRef.current = setInterval(() => {
      setAnimationStep(prev => (prev + 1) % 60);
    }, 400);
    
    return () => {
      if (animationRef.current) clearInterval(animationRef.current);
    };
  }, [isPlaying]);
  
  // Embedding 传播动画
  useEffect(() => {
    if (isPlaying && embeddingProgress < 1) {
      embeddingIntervalRef.current = setInterval(() => {
        setEmbeddingProgress(prev => Math.min(1, prev + 0.02));
      }, 100);
      return () => {
        if (embeddingIntervalRef.current) clearInterval(embeddingIntervalRef.current);
      };
    }
  }, [isPlaying, embeddingProgress]);
  
  // GCN 传播层动画
  useEffect(() => {
    if (currentLayer < 3 && completedLayers.includes(currentLayer)) {
      const timer = setTimeout(() => {
        setCurrentLayer(prev => prev + 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [completedLayers, currentLayer]);
  
  // 层完成动画
  useEffect(() => {
    if (isPlaying && currentLayer === 0 && completedLayers.length === 0) {
      const timer = setTimeout(() => {
        setCompletedLayers([0]);
      }, 2500);
      return () => clearTimeout(timer);
    }
    if (isPlaying && currentLayer === 1 && completedLayers.length === 1) {
      const timer = setTimeout(() => {
        setCompletedLayers([0, 1]);
      }, 2500);
      return () => clearTimeout(timer);
    }
    if (isPlaying && currentLayer === 2 && completedLayers.length === 2) {
      const timer = setTimeout(() => {
        setCompletedLayers([0, 1, 2]);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentLayer, completedLayers]);
  
  // 重置动画
  const handleReset = () => {
    setIsPlaying(false);
    setCurrentLayer(0);
    setCompletedLayers([]);
    setEmbeddingProgress(0);
    setAnimationStep(0);
    setTimeout(() => {
      setIsPlaying(true);
    }, 500);
  };
  
  // GCN 传播公式
  const gcnFormulas = [
    {
      formula: "e_u^{(1)} = Σ_{i∈N(u)} e_i^{(0)} / √|N(u)||N(i)|",
      description: "第1层: 从相邻内容节点聚合特征",
      color: "#10b981"
    },
    {
      formula: "e_u^{(2)} = Σ_{v∈N(u)} e_v^{(1)} / √|N(u)||N(v)|",
      description: "第2层: 从相邻商品节点传播特征",
      color: "#f59e0b"
    },
    {
      formula: "e_u^{(3)} = Σ_{w∈N(u)} e_w^{(2)} / √|N(u)||N(w)|",
      description: "第3层: 从相似用户节点增强特征",
      color: "#ec4899"
    },
  ];
  
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950/50 to-purple-950/80 rounded-2xl border-2 border-purple-500/40 shadow-2xl shadow-purple-500/30"
    >
      {/* 3D 粒子背景 */}
      <ParticleSystem3D />
      
      {/* 装饰背景 */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      
      {/* 光晕效果 */}
      <GlowEffect active={true} intensity={0.6} />
      
      {/* 脉冲波纹 */}
      {pulsePosition && <PulseRipple x={pulsePosition.x} y={pulsePosition.y} active={true} />}
      
      <div className="relative p-5 z-10">
        {/* 标题区 */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50"
              animate={{ rotate: [0, 360], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Network className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h4 className="text-lg font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                LightGCN 高阶协同关系挖掘
              </h4>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  <span className="text-[9px] text-purple-300">图神经网络</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: "0.3s" }} />
                  <span className="text-[9px] text-emerald-300">二部图传播</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: "0.6s" }} />
                  <span className="text-[9px] text-amber-300">协同过滤</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" style={{ animationDelay: "0.9s" }} />
                  <span className="text-[9px] text-pink-300">3层传播</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={isPlaying ? "暂停动画" : "播放动画"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </motion.button>
            
            <motion.button
              onClick={handleReset}
              className="p-2 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="重置动画"
            >
              <RefreshCw className="w-4 h-4" />
            </motion.button>
            
            <motion.button
              onClick={() => setShowStats(!showStats)}
              className="p-2 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="显示/隐藏统计"
            >
              <BarChart3 className="w-4 h-4" />
            </motion.button>
            
            <motion.button
              onClick={() => setFullscreen(!fullscreen)}
              className="p-2 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="全屏模式"
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </motion.button>
            
            <motion.button
              onClick={() => setShowGraph(!showGraph)}
              className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 text-[10px] hover:bg-purple-500/30 transition-all flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <GitBranch className="w-3 h-3" />
              {showGraph ? "隐藏图结构" : "查看图结构"}
            </motion.button>
          </div>
        </div>

        {/* 图结构可视化 */}
        <AnimatePresence>
          {showGraph && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-5"
            >
              <div className="bg-black/40 rounded-xl p-4 relative overflow-hidden">
                <div className="absolute top-2 left-2 z-10">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-300 font-mono flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      实时传播中
                    </span>
                    <span className="text-[8px] px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-300 font-mono">
                      {animationStep % 60}/60 帧
                    </span>
                  </div>
                </div>
                <canvas 
                  ref={canvasRef} 
                  style={{ width: "100%", height: "auto", maxHeight: 450 }}
                  className="rounded-lg shadow-inner"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* GCN 传播层可视化 - 增强版 */}
        <div className="mb-5 p-4 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-xl border border-purple-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-purple-400 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              LightGCN 多层传播 (3层 GCN)
            </span>
            <div className="flex gap-2">
              {[0, 1, 2].map(layer => (
                <motion.div
                  key={layer}
                  className={`w-8 h-1.5 rounded-full transition-all duration-500 ${
                    completedLayers.includes(layer) 
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-lg shadow-emerald-500/50" 
                      : layer === currentLayer 
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse shadow-lg" 
                        : "bg-purple-500/30"
                  }`}
                  animate={layer === currentLayer && isPlaying ? { scaleX: [1, 1.2, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              ))}
            </div>
          </div>
          
          <div className="space-y-3">
            {[0, 1, 2].map((layer) => (
              <div key={layer} className="relative">
                <div className="h-10 bg-black/40 rounded-lg overflow-hidden">
                  <motion.div 
                    className={`h-full rounded-lg ${
                      completedLayers.includes(layer) 
                        ? "bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500" 
                        : layer === currentLayer && isPlaying
                          ? "bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500"
                          : "bg-gradient-to-r from-purple-500/30 to-pink-500/30"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: completedLayers.includes(layer) ? "100%" : layer === currentLayer && isPlaying ? `${embeddingProgress * 100}%` : "0%" }}
                    transition={{ duration: completedLayers.includes(layer) ? 1 : 0.5 }}
                  />
                </div>
                <div className="absolute inset-0 flex items-center justify-between px-4">
                  <span className="text-[9px] font-bold text-white/80">Layer {layer + 1}</span>
                  <span className="text-[8px] font-mono text-purple-300 hidden lg:block">{gcnFormulas[layer].formula.substring(0, 35)}...</span>
                  {completedLayers.includes(layer) && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </motion.div>
                  )}
                  {layer === currentLayer && !completedLayers.includes(layer) && isPlaying && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    >
                      <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                    </motion.div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* 当前公式展示 */}
          <motion.div 
            className="mt-3 p-3 bg-black/50 rounded-lg border border-purple-500/30"
            animate={{ scale: [1, 1.01, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="flex items-start gap-2">
              <div className="p-1 rounded-lg bg-purple-500/20">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div className="flex-1">
                <div className="text-[9px] font-medium text-purple-300 mb-1">当前传播公式</div>
                <code className="text-[10px] font-mono text-purple-300 break-all">
                  {gcnFormulas[currentLayer]?.formula || gcnFormulas[2].formula}
                </code>
                <div className="text-[8px] text-muted-foreground mt-1">
                  {gcnFormulas[currentLayer]?.description || "完成多层传播后生成最终用户表征"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 协同路径列表 - 带动画效果 */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <UsersIcon className="w-4 h-4 text-purple-400" />
            </motion.div>
            <span className="text-xs font-bold text-purple-300">协同传播路径</span>
            <span className="text-[9px] text-muted-foreground">LightGCN 二跳传播 · 实时追踪</span>
          </div>
          
          <div className="space-y-2.5">
            {paths.map((path, idx) => (
              <motion.div 
                key={path.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1, type: "spring", stiffness: 300 }}
                className={`relative overflow-hidden rounded-xl transition-all duration-300 cursor-pointer ${
                  activePath === idx 
                    ? "bg-gradient-to-r from-purple-500/30 to-pink-500/30 border-2 border-purple-500/60 shadow-xl shadow-purple-500/30" 
                    : "bg-white/5 hover:bg-white/10 border border-purple-500/30 hover:border-purple-500/60"
                }`}
                onMouseEnter={() => setActivePath(idx)}
                onMouseLeave={() => setActivePath(null)}
                onClick={() => setSelectedNode(path.content)}
                whileHover={{ x: 5 }}
              >
                <div className="p-3.5">
                  <div className="flex items-center flex-wrap gap-1 text-xs mb-2">
                    {path.users.map((user, i) => (
                      <React.Fragment key={i}>
                        <motion.span 
                          className={`${user === "你" ? "text-purple-400 font-bold" : "text-muted-foreground"}`}
                          animate={activePath === idx && user === "你" ? { scale: [1, 1.1, 1] } : {}}
                          transition={{ duration: 0.5, repeat: Infinity }}
                        >
                          {user}
                        </motion.span>
                        {i < path.users.length - 1 && <ArrowRight className="w-3 h-3 inline text-muted-foreground" />}
                      </React.Fragment>
                    ))}
                    <motion.div
                      animate={activePath === idx ? { x: [0, 3, 0] } : {}}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    >
                      <ArrowRight className="w-3 h-3 inline text-emerald-400" />
                    </motion.div>
                    <span className="text-emerald-300 font-medium">{path.content}</span>
                    <ArrowRight className="w-3 h-3 inline text-amber-400" />
                    <span className="text-amber-300 font-medium">{path.product}</span>
                  </div>
                  
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex gap-1">
                      {path.tags.map(tag => (
                        <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-pink-400 animate-pulse" />
                        {path.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-blue-400" />
                        {path.similarity}% 相似
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-2.5">
                    <div className="flex justify-between text-[8px] text-muted-foreground mb-0.5">
                      <span>GCN 传播强度</span>
                      <span className="text-emerald-400 font-mono">{path.strength * 100}%</span>
                    </div>
                    <div className="h-1.5 bg-purple-500/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${path.strength * 100}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.1, type: "spring" }}
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                      />
                    </div>
                    <div className="flex justify-between mt-1 text-[6px] text-muted-foreground">
                      <span>Layer1: {path.gcnLayers[0] * 100}%</span>
                      <span>Layer2: {path.gcnLayers[1] * 100}%</span>
                      <span>Layer3: {path.gcnLayers[2] * 100}%</span>
                    </div>
                  </div>
                  
                  {activePath === idx && (
                    <motion.div 
                      className="absolute top-2 right-2"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", damping: 12 }}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 图传播示意 - 带动画 */}
        <div className="p-3 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-xl border border-purple-500/30">
          <div className="flex justify-center items-center gap-1 text-[9px] flex-wrap">
            {[
              { icon: User, label: "你", color: "purple" },
              { icon: Eye, label: "内容", color: "emerald" },
              { icon: Star, label: "商品", color: "amber" },
              { icon: UsersIcon, label: "相似用户", color: "pink" },
              { icon: Sparkles, label: "跨域推荐", color: "purple" }
            ].map((item, idx) => (
              <React.Fragment key={idx}>
                <motion.span 
                  className={`px-2 py-1 rounded-lg bg-${item.color}-500/20 text-${item.color}-300 flex items-center gap-1`}
                  animate={isPlaying ? { y: [0, -2, 0] } : {}}
                  transition={{ delay: idx * 0.3, duration: 1, repeat: Infinity }}
                >
                  <item.icon className="w-3 h-3" /> {item.label}
                </motion.span>
                {idx < 4 && (
                  <motion.div
                    animate={{ x: [0, 3, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: idx * 0.2 }}
                  >
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  </motion.div>
                )}
              </React.Fragment>
            ))}
          </div>
          <motion.div 
            className="text-center text-[9px] text-purple-300/70 mt-2"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🔗 LightGCN 二部图传播：用户 → 内容 → 商品 → 相似用户 → 新内容推荐
          </motion.div>
        </div>

        {/* 统计信息 */}
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 pt-3 border-t border-purple-500/30"
            >
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center">
                <motion.div className="bg-white/5 rounded-xl p-2" whileHover={{ scale: 1.02, y: -2 }}>
                  <div className="text-[9px] text-muted-foreground">协同用户</div>
                  <div className="text-xl font-bold text-purple-300">5+</div>
                  <div className="text-[7px] text-emerald-400">+28% 覆盖</div>
                </motion.div>
                <motion.div className="bg-white/5 rounded-xl p-2" whileHover={{ scale: 1.02, y: -2 }}>
                  <div className="text-[9px] text-muted-foreground">传播路径</div>
                  <div className="text-xl font-bold text-emerald-300">8条</div>
                  <div className="text-[7px] text-muted-foreground">实时追踪</div>
                </motion.div>
                <motion.div className="bg-white/5 rounded-xl p-2" whileHover={{ scale: 1.02, y: -2 }}>
                  <div className="text-[9px] text-muted-foreground">相似度范围</div>
                  <div className="text-xl font-bold text-amber-300">65-92%</div>
                  <div className="text-[7px] text-muted-foreground">高置信度</div>
                </motion.div>
                <motion.div className="bg-white/5 rounded-xl p-2" whileHover={{ scale: 1.02, y: -2 }}>
                  <div className="text-[9px] text-muted-foreground">召回提升</div>
                  <motion.div 
                    className="text-xl font-bold text-pink-300"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    +28%
                  </motion.div>
                  <div className="text-[7px] text-muted-foreground">vs 传统方法</div>
                </motion.div>
                <motion.div className="bg-white/5 rounded-xl p-2" whileHover={{ scale: 1.02, y: -2 }}>
                  <div className="text-[9px] text-muted-foreground">GCN 层数</div>
                  <div className="text-xl font-bold text-blue-300">3层</div>
                  <div className="text-[7px] text-muted-foreground">高阶传播</div>
                </motion.div>
              </div>
              
              <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-3.5 h-3.5 text-purple-400" />
                  <span>LightGCN 图卷积网络</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>高阶协同关系挖掘 · 跨域推荐增强</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                  <span> 算法创新</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部状态 */}
        <div className="flex items-center justify-between mt-4 pt-2 border-t border-purple-500/20">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[7px] text-muted-foreground">
              GCN 传播进度: {Math.floor(embeddingProgress * 100)}%
            </span>
            <div className="w-20 h-0.5 bg-purple-500/30 rounded-full overflow-hidden">
              <motion.div 
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                animate={{ width: `${embeddingProgress * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-purple-400" />
              <span className="text-[7px] text-muted-foreground">LightGCN</span>
            </div>
            <div className="flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-400" />
              <span className="text-[7px] text-muted-foreground">图嵌入 64维</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
  
  if (fullscreen) {
    return (
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl p-6 overflow-auto"
      >
        <div className="max-w-6xl mx-auto">
          {content}
        </div>
      </motion.div>
    );
  }
  
  return content;
}
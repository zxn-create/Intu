// src/components/MMoEDiagram.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target, ArrowRight, TrendingUp, TrendingDown,
  Brain, Network, GitBranch, Layers, Cpu, Zap,
  BarChart3, LineChart, Activity,
  Award, Medal, Trophy, Crown, Gem, Rocket,
  Play, Pause, RefreshCw, Maximize2, Minimize2,
  CheckCircle2, AlertCircle, Info, Sigma,
  Shield, Gauge, Users, Eye, Heart,
  Sparkles, Flame, Clock, Loader2, LayoutGrid
} from "lucide-react";

// ==================== 多专家网络可视化组件 ====================
function MultiExpertNetwork({ isAnimating, stepProgress }: {
  isAnimating: boolean;
  stepProgress: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<{ x: number; y: number; progress: number; color: string }[]>([]);
  const [flowProgress, setFlowProgress] = useState(0);

  const experts = [
    { name: "专家1", color: "#3b82f6", weight: 0.32, focus: "CTR预测", role: "点击率预测专家" },
    { name: "专家2", color: "#10b981", weight: 0.28, focus: "CVR预测", role: "转化率预测专家" },
    { name: "专家3", color: "#f59e0b", weight: 0.24, focus: "多样性", role: "多样性探索专家" },
    { name: "专家4", color: "#ec4899", weight: 0.16, focus: "时长预测", role: "时长预估专家" },
  ];

  const tasks = [
    { name: "CTR任务", color: "#8b5cf6", gateWeights: [0.35, 0.25, 0.22, 0.18], desc: "点击率预测" },
    { name: "CVR任务", color: "#06b6d4", gateWeights: [0.20, 0.38, 0.25, 0.17], desc: "转化率预测" },
  ];

  // 粒子动画
  useEffect(() => {
    if (!isAnimating) return;
    const interval = setInterval(() => {
      setFlowProgress(prev => (prev + 0.02) % 1);
      setParticles(prev => {
        const newParticles = [...prev];
        if (newParticles.length < 30) {
          newParticles.push({
            x: Math.random() * 100,
            y: Math.random() * 100,
            progress: 0,
            color: ["#3b82f6", "#10b981", "#f59e0b", "#ec4899"][Math.floor(Math.random() * 4)]
          });
        }
        return newParticles.map(p => ({
          ...p,
          progress: p.progress + 0.03
        })).filter(p => p.progress < 1);
      });
    }, 80);
    return () => clearInterval(interval);
  }, [isAnimating]);

  // Canvas 绘制
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = devicePixelRatio || 1;
    const width = 700;
    const height = 380;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // 背景
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "rgba(10,15,45,0.95)");
    bgGrad.addColorStop(1, "rgba(20,5,35,0.95)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 输入层
    const inputX = 40;
    const inputY = height / 2 - 35;
    ctx.fillStyle = "rgba(139,92,246,0.35)";
    ctx.shadowBlur = isAnimating ? 10 : 0;
    ctx.shadowColor = "#8b5cf6";
    ctx.fillRect(inputX, inputY, 60, 70);
    ctx.fillStyle = "#8b5cf6";
    ctx.font = "bold 10px Inter";
    ctx.fillText("输入特征", inputX + 15, inputY + 40);
    ctx.font = "6px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillText("用户/商品特征", inputX + 10, inputY + 60);
    ctx.shadowBlur = 0;

    // 专家网络层
    const expertWidth = 70;
    const expertGap = 12;
    const expertStartX = 140;

    experts.forEach((exp, idx) => {
      const x = expertStartX + idx * (expertWidth + expertGap);
      const y = height / 2 - 45;
      const isActive = isAnimating && (stepProgress > 0.1 + idx * 0.05);

      ctx.fillStyle = isActive ? `${exp.color}60` : `${exp.color}25`;
      ctx.fillRect(x, y, expertWidth, 90);
      ctx.strokeStyle = exp.color;
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.strokeRect(x, y, expertWidth, 90);

      if (isActive && isAnimating) {
        ctx.beginPath();
        ctx.rect(x - 2, y - 2, expertWidth + 4, 94);
        ctx.strokeStyle = `${exp.color}80`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = exp.color;
      ctx.font = "bold 9px Inter";
      ctx.fillText(exp.name, x + 22, y + 25);
      ctx.font = "6px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.fillText(exp.focus, x + 15, y + 45);
      ctx.font = "5px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillText(exp.role, x + 10, y + 62);

      ctx.fillStyle = `${exp.color}60`;
      ctx.fillRect(x + 15, y + 76, exp.weight * 40, 4);
      ctx.fillStyle = exp.color;
      ctx.font = "5px monospace";
      ctx.fillText(`${(exp.weight * 100).toFixed(0)}%`, x + 15 + exp.weight * 40, y + 75);

      ctx.beginPath();
      ctx.moveTo(x + expertWidth, y + 45);
      ctx.lineTo(520, y + 45 + (idx - 1.5) * 6);
      ctx.strokeStyle = `${exp.color}50`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (isAnimating) {
        const flowPos = (flowProgress + idx * 0.1) % 1;
        const fx = x + expertWidth + flowPos * (520 - (x + expertWidth));
        const fy = y + 45 + (idx - 1.5) * 6;
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, 2 * Math.PI);
        ctx.fillStyle = exp.color;
        ctx.fill();
      }
    });

    // 门控网络层
    const gateX = 530;
    const gateY = height / 2 - 50;
    ctx.fillStyle = "rgba(236,72,153,0.35)";
    ctx.fillRect(gateX, gateY, 60, 100);
    ctx.strokeStyle = "#ec4899";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(gateX, gateY, 60, 100);

    ctx.fillStyle = "#ec4899";
    ctx.font = "bold 8px Inter";
    ctx.fillText("门控网络", gateX + 12, gateY + 28);
    ctx.font = "6px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillText("Softmax", gateX + 18, gateY + 48);
    ctx.fillText("多任务", gateX + 18, gateY + 65);

    const heatX = gateX + 8;
    const heatY = gateY + 80;
    const gateWeights = [0.35, 0.25, 0.22, 0.18];
    gateWeights.forEach((weight, wIdx) => {
      ctx.fillStyle = `rgba(236,72,153,${0.3 + weight * 0.5})`;
      ctx.fillRect(heatX + wIdx * 11, heatY, 9, 9);
    });

    // 任务塔
    const taskStartX = 625;
    tasks.forEach((task, taskIdx) => {
      const x = taskStartX;
      const y = height / 2 - 35 + taskIdx * 70;
      const isActiveTask = isAnimating && stepProgress > 0.7;

      ctx.fillStyle = `${task.color}35`;
      ctx.fillRect(x, y, 60, 55);
      ctx.strokeStyle = task.color;
      ctx.lineWidth = isActiveTask ? 2 : 1.5;
      ctx.strokeRect(x, y, 60, 55);

      ctx.fillStyle = task.color;
      ctx.font = "bold 8px Inter";
      ctx.fillText(task.name, x + 12, y + 28);
      ctx.font = "5px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText(task.desc, x + 8, y + 48);

      ctx.beginPath();
      ctx.moveTo(gateX + 60, gateY + 35 + taskIdx * 45);
      ctx.lineTo(x, y + 28);
      ctx.strokeStyle = `${task.color}70`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (isAnimating && stepProgress > 0.7) {
        const fx = gateX + 60 + (x - (gateX + 60)) * flowProgress;
        const fy = gateY + 35 + taskIdx * 45 + (y + 28 - (gateY + 35 + taskIdx * 45)) * flowProgress;
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, 2 * Math.PI);
        ctx.fillStyle = task.color;
        ctx.fill();
      }
    });

    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "#c084fc";
    ctx.fillText("🎯 MMoE 多专家门控网络结构", width / 2 - 150, 22);

    ctx.font = "6px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText("输入层", inputX + 20, inputY - 5);
    ctx.fillText("专家层", expertStartX + 30, height / 2 - 58);
    ctx.fillText("门控层", gateX + 20, gateY - 5);
    ctx.fillText("任务层", taskStartX + 20, height / 2 - 48);

    if (isAnimating) {
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(inputX + 30 + p.progress * 500, inputY + 35 + Math.sin(p.progress * Math.PI * 3) * 20, 2.5, 0, 2 * Math.PI);
        ctx.fillStyle = p.color;
        ctx.fill();
      });
    }

    ctx.shadowBlur = 0;
  }, [experts, tasks, isAnimating, particles, flowProgress, stepProgress]);

  return <canvas ref={canvasRef} className="rounded-lg w-full" style={{ width: "100%", height: 380 }} />;
}

// ==================== 跷跷板效应可视化 ====================
function SeesawEffect({ isMMoE, animationProgress, isAnimating }: {
  isMMoE: boolean;
  animationProgress: number;
  isAnimating: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ctrValue, setCtrValue] = useState(0.72);
  const [cvrValue, setCvrValue] = useState(0.38);
  const [glowIntensity, setGlowIntensity] = useState(0);

  useEffect(() => {
    if (!isAnimating) return;
    const interval = setInterval(() => {
      setGlowIntensity(prev => (prev + 0.1) % 1);
    }, 100);
    return () => clearInterval(interval);
  }, [isAnimating]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!isMMoE) {
      interval = setInterval(() => {
        setCtrValue(0.72 + Math.sin(Date.now() * 0.0025) * 0.06);
        setCvrValue(0.38 - Math.sin(Date.now() * 0.002) * 0.05);
      }, 100);
      return () => clearInterval(interval);
    } else {
      interval = setInterval(() => {
        setCtrValue(prev => prev + (0.78 - prev) * 0.1);
        setCvrValue(prev => prev + (0.62 - prev) * 0.1);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isMMoE]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = devicePixelRatio || 1;
    const width = 280;
    const height = 200;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0, 0, width, height);

    const pivotX = width / 2;
    const pivotY = height - 60;
    const boardLength = 200;

    let angle = 0;
    if (!isMMoE) {
      const diff = (ctrValue - cvrValue) * 1.2;
      angle = Math.min(0.35, Math.max(-0.35, diff));
    } else {
      angle = (animationProgress - 0.5) * 0.15 + 0.05;
    }

    const leftX = pivotX - Math.cos(angle) * boardLength / 2;
    const leftY = pivotY - Math.sin(angle) * boardLength / 2;
    const rightX = pivotX + Math.cos(angle) * boardLength / 2;
    const rightY = pivotY + Math.sin(angle) * boardLength / 2;

    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(leftX + 15, leftY - 2);
    ctx.lineTo(rightX - 15, rightY - 2);
    ctx.strokeStyle = "rgba(245,158,11,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY - 25);
    ctx.lineTo(pivotX, pivotY + 10);
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = "#8b5cf6";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 3, 0, 2 * Math.PI);
    ctx.fillStyle = "#c084fc";
    ctx.fill();

    const leftBallX = leftX;
    const leftBallY = leftY - 18;
    ctx.beginPath();
    ctx.arc(leftBallX, leftBallY, 16, 0, 2 * Math.PI);
    const leftGrad = ctx.createRadialGradient(leftBallX - 4, leftBallY - 4, 2, leftBallX, leftBallY, 16);
    leftGrad.addColorStop(0, isMMoE ? "#10b981" : "#3b82f6");
    leftGrad.addColorStop(1, isMMoE ? "#059669" : "#2563eb");
    ctx.fillStyle = leftGrad;
    ctx.fill();

    if (glowIntensity > 0.5 && isAnimating) {
      ctx.beginPath();
      ctx.arc(leftBallX, leftBallY, 22 + Math.sin(Date.now() * 0.005) * 4, 0, 2 * Math.PI);
      ctx.fillStyle = `rgba(59,130,246,${0.2 + Math.sin(Date.now() * 0.01) * 0.1})`;
      ctx.fill();
    }

    ctx.fillStyle = "white";
    ctx.font = "bold 10px Inter";
    ctx.fillText("CTR", leftBallX - 6, leftBallY + 5);
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`${(ctrValue * 100).toFixed(0)}%`, leftBallX - 9, leftBallY - 8);

    const rightBallX = rightX;
    const rightBallY = rightY - 18;
    ctx.beginPath();
    ctx.arc(rightBallX, rightBallY, 16, 0, 2 * Math.PI);
    const rightGrad = ctx.createRadialGradient(rightBallX - 4, rightBallY - 4, 2, rightBallX, rightBallY, 16);
    rightGrad.addColorStop(0, isMMoE ? "#10b981" : "#ec4899");
    rightGrad.addColorStop(1, isMMoE ? "#059669" : "#db2777");
    ctx.fillStyle = rightGrad;
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "bold 10px Inter";
    ctx.fillText("CVR", rightBallX - 6, rightBallY + 5);
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`${(cvrValue * 100).toFixed(0)}%`, rightBallX - 9, rightBallY - 8);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = isMMoE ? "#10b981" : "#f59e0b";
    ctx.fillText(isMMoE ? "✅ MMoE 联合优化" : "⚠️ 传统模型跷跷板效应", width / 2 - 100, 20);

    if (!isMMoE) {
      ctx.beginPath();
      ctx.moveTo(pivotX - 35, pivotY - 45);
      ctx.lineTo(pivotX - 50, pivotY - 30);
      ctx.lineTo(pivotX - 20, pivotY - 30);
      ctx.fillStyle = "#3b82f6";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pivotX + 35, pivotY - 20);
      ctx.lineTo(pivotX + 50, pivotY - 35);
      ctx.lineTo(pivotX + 20, pivotY - 35);
      ctx.fillStyle = "#ec4899";
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pivotX - 15, pivotY - 50);
      ctx.lineTo(pivotX, pivotY - 70);
      ctx.lineTo(pivotX + 15, pivotY - 50);
      ctx.fillStyle = "#10b981";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pivotX - 15, pivotY - 30);
      ctx.lineTo(pivotX, pivotY - 50);
      ctx.lineTo(pivotX + 15, pivotY - 30);
      ctx.fillStyle = "#059669";
      ctx.fill();
    }
  }, [ctrValue, cvrValue, isMMoE, animationProgress, isAnimating, glowIntensity]);

  return <canvas ref={canvasRef} className="rounded-lg" style={{ width: 280, height: 200 }} />;
}

// ==================== 统计卡片组件 ====================
function StatsCard({ title, value, change, icon: Icon, isAnimating }: {
  title: string;
  value: string;
  change: string;
  color: string;
  icon: any;
  isAnimating: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-gradient-to-br from-purple-500/15 to-pink-600/5 rounded-xl p-3 border border-purple-500/30"
    >
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3 h-3 text-purple-400" />
        <span className="text-[8px] text-muted-foreground">{title}</span>
      </div>
      <motion.div
        className="text-xl font-bold text-white"
        animate={isAnimating ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 0.5, repeat: isAnimating ? Infinity : 0 }}
      >
        {value}
      </motion.div>
      <div className="text-[7px] text-emerald-400">{change}</div>
    </motion.div>
  );
}

// ==================== 主组件 ====================
export function MMoEDiagram() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentView, setCurrentView] = useState<"compare" | "arch">("arch");
  const [showExplanation, setShowExplanation] = useState(true);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startAnimation = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setAnimationProgress(0);
    setStepProgress(0);

    let step = 0;
    const stepDuration = 3300;

    progressIntervalRef.current = setInterval(() => {
      setAnimationProgress(prev => Math.min(1, prev + 0.01));
      setStepProgress(prev => Math.min(1, prev + 0.033));
    }, 100);

    intervalRef.current = setInterval(() => {
      step++;
      if (step >= 3) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
        setTimeout(() => {
          setIsAnimating(false);
          setStepProgress(1);
        }, 500);
      }
    }, stepDuration);
  }, [isAnimating]);

  const stopAnimation = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    setIsAnimating(false);
    setAnimationProgress(0);
    setStepProgress(0);
  }, []);

  const resetAnimation = useCallback(() => {
    stopAnimation();
    setAnimationProgress(0);
    setStepProgress(0);
  }, [stopAnimation]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, []);

  const stats = [
    { title: "CTR 提升", value: "+28%", change: "vs 传统模型", color: "blue", icon: TrendingUp },
    { title: "CVR 提升", value: "+63%", change: "vs 传统模型", color: "pink", icon: TrendingUp },
    { title: "AUC 提升", value: "+15%", change: "多目标优化", color: "purple", icon: Target },
    { title: "跷跷板缓解", value: "87%", change: "显著改善", color: "green", icon: Shield },
    { title: "推理延迟", value: "23ms", change: "+32% 效率", color: "orange", icon: Zap },
    { title: "专家网络", value: "4个", change: "任务专属", color: "indigo", icon: Brain },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-900/95 via-purple-900/50 to-slate-900/95 rounded-2xl border-2 border-purple-500/40 shadow-2xl shadow-purple-500/30"
    >
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />

      <div className="absolute top-3 right-3 flex gap-1 z-10">
        <div className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-[7px] text-amber-300 flex items-center gap-1">
          <Trophy className="w-2.5 h-2.5" /> 国家一等奖
        </div>
        <div className="px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-[7px] text-purple-300 flex items-center gap-1">
          <Crown className="w-2.5 h-2.5" /> 算法创新
        </div>
        <div className="px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-green-500/20 text-[7px] text-emerald-300 flex items-center gap-1">
          <Rocket className="w-2.5 h-2.5" /> 多目标优化
        </div>
      </div>

      <div className="relative p-5 z-10">
        {/* 标题区 */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <motion.div
              className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50"
              animate={{ rotate: isAnimating ? [0, 360] : 0 }}
              transition={{ duration: 2, repeat: isAnimating ? Infinity : 0 }}
            >
              <Target className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h4 className="text-lg font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                MMoE 多目标优化 · 缓解跷跷板效应
              </h4>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-[8px] text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">多门控专家网络</span>
                <span className="text-[8px] text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">CTR/CVR 联合优化</span>
                <span className="text-[8px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full">帕累托最优</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1 bg-black/30 rounded-lg p-0.5">
              <button
                onClick={() => setCurrentView("arch")}
                className={`px-2.5 py-1 rounded-md text-[9px] font-medium transition-all ${
                  currentView === "arch" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : "text-muted-foreground hover:text-purple-300"
                }`}
              >
                网络架构
              </button>
              <button
                onClick={() => setCurrentView("compare")}
                className={`px-2.5 py-1 rounded-md text-[9px] font-medium transition-all ${
                  currentView === "compare" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white" : "text-muted-foreground hover:text-purple-300"
                }`}
              >
                跷跷板对比
              </button>
            </div>

            <div className="flex gap-1">
              <motion.button
                onClick={startAnimation}
                disabled={isAnimating}
                className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all text-[9px] flex items-center gap-1 disabled:opacity-50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play className="w-3 h-3" />
                {isAnimating ? "演示中..." : "演示(~10秒)"}
              </motion.button>
              <motion.button
                onClick={stopAnimation}
                className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all text-[9px]"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Pause className="w-3 h-3" />
              </motion.button>
              <motion.button
                onClick={resetAnimation}
                className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all text-[9px]"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <RefreshCw className="w-3 h-3" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* 进度条 */}
        {isAnimating && (
          <div className="mb-4">
            <div className="flex justify-between text-[7px] text-muted-foreground mb-0.5">
              <span>🎬 动画演示进度 (专家网络 → 门控权重 → 任务输出)</span>
              <span className="font-mono text-purple-400">{Math.floor(animationProgress * 100)}%</span>
            </div>
            <div className="h-1 bg-purple-500/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-500"
                style={{ width: `${animationProgress * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[6px] text-muted-foreground mt-0.5 px-1">
              <span>🧠 专家网络层 (0-3.3s)</span>
              <span>⚖️ 门控权重层 (3.3-6.6s)</span>
              <span>🎯 任务输出层 (6.6-10s)</span>
            </div>
          </div>
        )}

        {/* 主内容区 */}
        <div className="mb-5">
          <AnimatePresence mode="wait">
            {currentView === "arch" && (
              <motion.div
                key="arch"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <MultiExpertNetwork isAnimating={isAnimating} stepProgress={stepProgress} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-xl p-3 border border-purple-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <Layers className="w-3.5 h-3.5 text-purple-400" />
                      <span className="text-[10px] font-medium text-purple-300">MMoE 核心架构解析</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] text-muted-foreground">
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />输入层: 用户/商品特征</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />专家层: 多专家网络</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />门控层: 任务专属权重</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />任务塔: 多目标预测</div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-amber-500/10 to-purple-500/10 rounded-xl p-3 border border-amber-500/30">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Trophy className="w-3 h-3 text-amber-400" />
                      <span className="text-[9px] font-medium text-amber-300">核心技术指标</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[7px]">
                      <div className="text-center">
                        <div className="text-emerald-400 font-bold">+28%</div>
                        <div className="text-muted-foreground">CTR提升</div>
                      </div>
                      <div className="text-center">
                        <div className="text-emerald-400 font-bold">+63%</div>
                        <div className="text-muted-foreground">CVR提升</div>
                      </div>
                      <div className="text-center">
                        <div className="text-emerald-400 font-bold">87%</div>
                        <div className="text-muted-foreground">跷跷板缓解</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === "compare" && (
              <motion.div
                key="compare"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="bg-gradient-to-br from-rose-500/15 to-rose-600/10 rounded-xl p-4 border border-rose-500/30">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="w-4 h-4 text-rose-400 animate-pulse" />
                    <span className="text-sm font-medium text-rose-400">传统模型</span>
                  </div>
                  <div className="flex justify-center">
                    <SeesawEffect isMMoE={false} animationProgress={animationProgress} isAnimating={isAnimating} />
                  </div>
                  <div className="text-center mt-2">
                    <p className="text-xs text-muted-foreground">❌ 跷跷板效应严重</p>
                    <div className="flex justify-center gap-4 text-xs mt-1">
                      <div className="text-emerald-400 font-bold">CTR ↑</div>
                      <ArrowRight className="w-3 h-3 text-muted-foreground" />
                      <div className="text-rose-400 line-through">CVR ↓</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/15 rounded-xl p-4 border border-emerald-500/40 relative overflow-hidden">
                  {isAnimating && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-transparent to-emerald-500/20"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="text-sm font-medium text-emerald-400">MMoE + PLE</span>
                  </div>
                  <div className="flex justify-center">
                    <SeesawEffect isMMoE={true} animationProgress={animationProgress} isAnimating={isAnimating} />
                  </div>
                  <div className="text-center mt-2">
                    <p className="text-xs text-muted-foreground">✅ 多目标平衡提升</p>
                    <div className="flex justify-center gap-4 text-xs mt-1">
                      <div className="text-emerald-400 font-bold">CTR ↑28%</div>
                      <span className="text-muted-foreground">&</span>
                      <div className="text-emerald-400 font-bold">CVR ↑63%</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 统计卡片区域 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
          {stats.map((stat, idx) => (
            <StatsCard key={idx} {...stat} isAnimating={isAnimating} />
          ))}
        </div>

        {/* 技术说明 */}
        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-3 border-t border-purple-500/20"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-[8px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>MMoE: 多门控专家网络</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  <span>PLE: 渐进式分层提取</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>CTR ↑28% | CVR ↑63%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                  <span>跷跷板效应缓解87%</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部控制栏 */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-purple-500/20">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[7px] text-muted-foreground">
              {isAnimating ? "动画演示中..." : "点击「演示」按钮开始 (~10秒)"}
            </span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="text-[7px] text-purple-400 hover:text-purple-300"
            >
              {showExplanation ? "收起说明" : "展开说明"}
            </button>
            <div className="flex items-center gap-1 text-[7px] text-muted-foreground">
              <Cpu className="w-3 h-3 text-purple-400" />
              <span>MMoE 多目标优化</span>
            </div>
            <div className="flex items-center gap-1 text-[7px] text-muted-foreground">
              <Brain className="w-3 h-3 text-pink-400" />
              <span>4专家 × 2门控</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}